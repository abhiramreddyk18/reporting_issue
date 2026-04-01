import { query } from "../config/db.js";
import { calculatePriorityScore, mapIssueRow } from "../services/issueService.js";

export const listAdminIssues = async (req, res, next) => {
  try {
    const values = [];
    const conditions = [];

    if (req.query.status) {
      values.push(req.query.status);
      conditions.push(`status = $${values.length}`);
    }

    if (req.query.category) {
      values.push(req.query.category);
      conditions.push(`category = $${values.length}`);
    }

    values.push(Number(req.query.limit) || 200);
    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await query(
      `
        SELECT
          *,
          ST_Y(location::geometry) AS latitude,
          ST_X(location::geometry) AS longitude
        FROM issues
        ${whereClause}
        ORDER BY priority_score DESC, vote_count DESC, created_at DESC
        LIMIT $${values.length}
      `,
      values
    );

    res.json({ issues: result.rows.map(mapIssueRow) });
  } catch (error) {
    next(error);
  }
};

export const updateIssueStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["pending", "in_progress", "resolved"].includes(status)) {
      const error = new Error("Status must be pending, in_progress, or resolved");
      error.statusCode = 400;
      throw error;
    }

    const existingIssue = await query(
      `
        SELECT *
        FROM issues
        WHERE id = $1
      `,
      [req.params.issueId]
    );
    const issue = existingIssue.rows[0];

    if (!issue) {
      const error = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }

    const priorityScore = calculatePriorityScore({
      voteCount: issue.vote_count,
      reportCount: issue.report_count,
      lastActivityAt: new Date()
    });

    const result = await query(
      `
        UPDATE issues
        SET status = $2,
            last_activity_at = NOW(),
            updated_at = NOW(),
            priority_score = $3
        WHERE id = $1
        RETURNING *, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude
      `,
      [req.params.issueId, status, priorityScore]
    );

    res.json({ issue: mapIssueRow(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};
