import { query } from "../config/db.js";

const duplicateRadiusInMeters = 100;

export const nearbyRadiusInMeters = duplicateRadiusInMeters;

export const mapIssueRow = (row) => ({
  id: row.id,
  title: row.title,
  category: row.category,
  description: row.description,
  status: row.status,
  createdBy: row.created_by,
  address: row.address,
  voteCount: row.vote_count,
  reportCount: row.report_count,
  priorityScore: Number(row.priority_score),
  lastActivityAt: row.last_activity_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  coordinates: {
    lat: Number(row.latitude),
    lng: Number(row.longitude)
  }
});

export const calculatePriorityScore = ({ voteCount, reportCount, lastActivityAt }) => {
  const ageInDays = Math.max(
    1,
    Math.floor((Date.now() - new Date(lastActivityAt).getTime()) / (1000 * 60 * 60 * 24))
  );

  const recencyBoost = 30 / ageInDays;
  return voteCount * 10 + reportCount * 4 + recencyBoost;
};

export const fetchIssueById = async (issueId) => {
  const result = await query(
    `
      SELECT
        i.*,
        ST_Y(i.location::geometry) AS latitude,
        ST_X(i.location::geometry) AS longitude
      FROM issues i
      WHERE i.id = $1
    `,
    [issueId]
  );

  return result.rows[0] || null;
};

export const fetchNearbyIssue = async ({ lat, lng, client = null }) => {
  const executor = client ?? { query };
  const result = await executor.query(
    `
      SELECT
        i.*,
        ST_Y(i.location::geometry) AS latitude,
        ST_X(i.location::geometry) AS longitude
      FROM issues i
      WHERE ST_DWithin(
        i.location,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3
      )
      ORDER BY i.priority_score DESC, i.last_activity_at DESC
      LIMIT 1
    `,
    [lng, lat, duplicateRadiusInMeters]
  );

  return result.rows[0] || null;
};

export const fetchIssuesInBounds = async ({ north, south, east, west, status, category, limit = 100 }) => {
  const conditions = [];
  const values = [];

  if ([north, south, east, west].every((value) => value !== undefined)) {
    values.push(west, south, east, north);
    conditions.push(
      `ST_Intersects(i.location::geometry, ST_MakeEnvelope($${values.length - 3}, $${values.length - 2}, $${values.length - 1}, $${values.length}, 4326))`
    );
  }

  if (status) {
    values.push(status);
    conditions.push(`i.status = $${values.length}`);
  }

  if (category) {
    values.push(category);
    conditions.push(`i.category = $${values.length}`);
  }

  values.push(limit);

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query(
    `
      SELECT
        i.*,
        ST_Y(i.location::geometry) AS latitude,
        ST_X(i.location::geometry) AS longitude
      FROM issues i
      ${whereClause}
      ORDER BY i.priority_score DESC, i.last_activity_at DESC
      LIMIT $${values.length}
    `,
    values
  );

  return result.rows;
};
