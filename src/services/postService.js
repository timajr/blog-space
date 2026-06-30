const { pool } = require("../config/db");
const { normalizePost } = require("../utils/post");

async function listPosts() {
  const { rows } = await pool.query("SELECT * FROM posts ORDER BY created_at DESC");
  return rows.map(normalizePost);
}

async function createPost(user, input) {
  const { rows } = await pool.query(
    `
      INSERT INTO posts (author_id, author_name, title, excerpt, content, tags)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    [user.id, user.name, input.title, input.excerpt, input.content, input.tags]
  );

  return normalizePost(rows[0]);
}

module.exports = { createPost, listPosts };
