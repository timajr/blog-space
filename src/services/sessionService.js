const { pool } = require("../config/db");
const { getBearerToken } = require("../utils/auth");

async function findUserByRequestToken(req) {
  const token = getBearerToken(req);
  if (!token) return null;

  const { rows } = await pool.query(
    `
      SELECT users.*
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token = $1 AND sessions.expires_at > NOW()
    `,
    [token]
  );

  return rows[0] || null;
}

module.exports = { findUserByRequestToken };
