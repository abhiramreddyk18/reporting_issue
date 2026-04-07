import { pool, query } from "../config/db.js";
import {
  calculatePriorityScore,
  fetchIssueById,
  fetchIssuesInBounds,
  fetchNearbyIssue,
  mapIssueRow,
  nearbyRadiusInMeters
} from "../services/issueService.js";

export const listIssues = async (req, res, next) => {
  try {
    const north = req.query.north ? Number(req.query.north) : undefined;
    const south = req.query.south ? Number(req.query.south) : undefined;
    const east = req.query.east ? Number(req.query.east) : undefined;
    const west = req.query.west ? Number(req.query.west) : undefined;

    const issues = await fetchIssuesInBounds({
      north: Number.isNaN(north) ? undefined : north,
      south: Number.isNaN(south) ? undefined : south,
      east: Number.isNaN(east) ? undefined : east,
      west: Number.isNaN(west) ? undefined : west,
      status: req.query.status,
      category: req.query.category,
      limit: Number(req.query.limit) || 100
    });

    res.json({ issues: issues.map(mapIssueRow) });
  } catch (error) {
    next(error);
  }
};

export const getIssueById = async (req, res, next) => {
  try {
    const issue = await fetchIssueById(req.params.issueId);

    if (!issue) {
      const error = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }

    const reportsResult = await query(
      `
        SELECT
          r.id,
          r.issue_id,
          r.user_id,
          r.description,
          r.image_url,
          r.created_at,
          r.updated_at,
          u.name AS user_name
        FROM reports r
        JOIN users u ON u.id = r.user_id
        WHERE r.issue_id = $1
        ORDER BY r.created_at DESC
      `,
      [req.params.issueId]
    );

    const commentsResult = await query(
      `
        SELECT
          c.id,
          c.issue_id,
          c.user_id,
          c.body,
          c.created_at,
          c.updated_at,
          u.name AS user_name
        FROM comments c
        JOIN users u ON u.id = c.user_id
        WHERE c.issue_id = $1
        ORDER BY c.created_at DESC
      `,
      [req.params.issueId]
    );

    res.json({
      issue: mapIssueRow(issue),
      reports: reportsResult.rows.map((row) => ({
        id: row.id,
        issueId: row.issue_id,
        userId: row.user_id,
        description: row.description,
        imageUrl: row.image_url,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        user: {
          id: row.user_id,
          name: row.user_name
        }
      })),
      comments: commentsResult.rows.map((row) => ({
        id: row.id,
        issueId: row.issue_id,
        userId: row.user_id,
        body: row.body,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        user: {
          id: row.user_id,
          name: row.user_name
        }
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const listMyIssues = async (req, res, next) => {
  try {
    const result = await query(
      `
        SELECT
          i.*,
          ST_Y(i.location::geometry) AS latitude,
          ST_X(i.location::geometry) AS longitude
        FROM issues i
        WHERE i.created_by = $1
        ORDER BY i.created_at DESC
      `,
      [req.user.id]
    );

    res.json({ issues: result.rows.map(mapIssueRow) });
  } catch (error) {
    next(error);
  }
};

export const findNearbyIssue = async (req, res, next) => {
  try {
    const latitude = Number(req.query.lat);
    const longitude = Number(req.query.lng);

    if ([latitude, longitude].some(Number.isNaN)) {
      const error = new Error("Latitude and longitude are required");
      error.statusCode = 400;
      throw error;
    }

    const issue = await fetchNearbyIssue({
      lat: latitude,
      lng: longitude
    });

    res.json({
      issue: issue ? mapIssueRow(issue) : null,
      radiusMeters: nearbyRadiusInMeters
    });
  } catch (error) {
    next(error);
  }
};

export const createIssue = async (req, res, next) => {
  try {
    const { title, description, category, lat, lng, address, imageUrl } = req.body;
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (!title || !description || !category || Number.isNaN(latitude) || Number.isNaN(longitude)) {
      const error = new Error("Title, description, category, lat, and lng are required");
      error.statusCode = 400;
      throw error;
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const existingIssue = await fetchNearbyIssue({
        lat: latitude,
        lng: longitude,
        client
      });

      if (existingIssue) {
        await client.query("ROLLBACK");
        return res.status(409).json({
          message: "Nearby issue already exists",
          existingIssue: mapIssueRow(existingIssue)
        });
      }

      const initialPriorityScore = calculatePriorityScore({
        voteCount: 0,
        reportCount: 1,
        lastActivityAt: new Date()
      });

      const issueResult = await client.query(
        `
          INSERT INTO issues (
            title,
            category,
            description,
            created_by,
            address,
            location,
            vote_count,
            report_count,
            priority_score,
            last_activity_at
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography,
            0,
            1,
            $8,
            NOW()
          )
          RETURNING
            *,
            ST_Y(location::geometry) AS latitude,
            ST_X(location::geometry) AS longitude
        `,
        [title, category, description, req.user.id, address || "", longitude, latitude, initialPriorityScore]
      );
      const issue = issueResult.rows[0];

      await client.query(
        `
          INSERT INTO reports (issue_id, user_id, description, image_url)
          VALUES ($1, $2, $3, $4)
        `,
        [issue.id, req.user.id, description, imageUrl || ""]
      );

      await client.query("COMMIT");

      res.status(201).json({
        issue: mapIssueRow(issue)
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
};

export const addReportToIssue = async (req, res, next) => {
  try {
    const { description, imageUrl } = req.body;
    if (!description) {
      const error = new Error("Report description is required");
      error.statusCode = 400;
      throw error;
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const issueResult = await client.query(
        `
          SELECT *, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude
          FROM issues
          WHERE id = $1
          FOR UPDATE
        `,
        [req.params.issueId]
      );
      const issue = issueResult.rows[0];
      if (!issue) {
        const error = new Error("Issue not found");
        error.statusCode = 404;
        throw error;
      }

      const reportResult = await client.query(
        `
          INSERT INTO reports (issue_id, user_id, description, image_url)
          VALUES ($1, $2, $3, $4)
          RETURNING id, issue_id, user_id, description, image_url, created_at, updated_at
        `,
        [req.params.issueId, req.user.id, description, imageUrl || ""]
      );

      const nextReportCount = issue.report_count + 1;
      const nextPriorityScore = calculatePriorityScore({
        voteCount: issue.vote_count,
        reportCount: nextReportCount,
        lastActivityAt: new Date()
      });

      const updatedIssueResult = await client.query(
        `
          UPDATE issues
          SET report_count = $2,
              priority_score = $3,
              last_activity_at = NOW(),
              updated_at = NOW()
          WHERE id = $1
          RETURNING *, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude
        `,
        [req.params.issueId, nextReportCount, nextPriorityScore]
      );

      await client.query("COMMIT");

      const report = reportResult.rows[0];
      res.status(201).json({
        report: {
          id: report.id,
          issueId: report.issue_id,
          userId: report.user_id,
          description: report.description,
          imageUrl: report.image_url,
          createdAt: report.created_at,
          updatedAt: report.updated_at
        },
        issue: mapIssueRow(updatedIssueResult.rows[0])
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
};

export const upvoteIssue = async (req, res, next) => {
  try {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const issueResult = await client.query(
        `
          SELECT *, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude
          FROM issues
          WHERE id = $1
          FOR UPDATE
        `,
        [req.params.issueId]
      );
      const issue = issueResult.rows[0];
      if (!issue) {
        const error = new Error("Issue not found");
        error.statusCode = 404;
        throw error;
      }

      const existingVote = await client.query(
        `
          SELECT id
          FROM votes
          WHERE issue_id = $1 AND user_id = $2
        `,
        [req.params.issueId, req.user.id]
      );

      if (existingVote.rows[0]) {
        const error = new Error("You have already upvoted this issue");
        error.statusCode = 409;
        throw error;
      }

      await client.query(
        `
          INSERT INTO votes (issue_id, user_id)
          VALUES ($1, $2)
        `,
        [req.params.issueId, req.user.id]
      );

      const nextVoteCount = issue.vote_count + 1;
      const nextPriorityScore = calculatePriorityScore({
        voteCount: nextVoteCount,
        reportCount: issue.report_count,
        lastActivityAt: new Date()
      });

      const updatedIssueResult = await client.query(
        `
          UPDATE issues
          SET vote_count = $2,
              priority_score = $3,
              last_activity_at = NOW(),
              updated_at = NOW()
          WHERE id = $1
          RETURNING *, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude
        `,
        [req.params.issueId, nextVoteCount, nextPriorityScore]
      );

      await client.query("COMMIT");

      res.status(201).json({
        issue: mapIssueRow(updatedIssueResult.rows[0])
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
};

export const addCommentToIssue = async (req, res, next) => {
  try {
    const { body } = req.body;

    if (!body || !body.trim()) {
      const error = new Error("Comment text is required");
      error.statusCode = 400;
      throw error;
    }

    const issue = await fetchIssueById(req.params.issueId);

    if (!issue) {
      const error = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }

    const result = await query(
      `
        INSERT INTO comments (issue_id, user_id, body)
        VALUES ($1, $2, $3)
        RETURNING id, issue_id, user_id, body, created_at, updated_at
      `,
      [req.params.issueId, req.user.id, body.trim()]
    );

    const comment = result.rows[0];

    res.status(201).json({
      comment: {
        id: comment.id,
        issueId: comment.issue_id,
        userId: comment.user_id,
        body: comment.body,
        createdAt: comment.created_at,
        updatedAt: comment.updated_at,
        user: {
          id: req.user.id,
          name: req.user.name
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
