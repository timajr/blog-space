const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const { EMAIL_CODE_TTL_MS, SESSION_TTL_MS } = require("../config/env");
const { sanitizeUser } = require("../utils/auth");
const { findUserByRequestToken } = require("./sessionService");
const { sendVerificationCode } = require("./mailService");

async function registerUser({ name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const code = crypto.randomInt(100000, 999999).toString();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + EMAIL_CODE_TTL_MS);

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
  if (existing.rows[0]) {
    const error = new Error("This email is already registered.");
    error.code = "EMAIL_TAKEN";
    throw error;
  }

  await pool.query(
    `
      INSERT INTO email_verifications (email, name, password_hash, code_hash, attempts, expires_at)
      VALUES ($1, $2, $3, $4, 0, $5)
      ON CONFLICT (email)
      DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        code_hash = EXCLUDED.code_hash,
        attempts = 0,
        created_at = NOW(),
        expires_at = EXCLUDED.expires_at
    `,
    [normalizedEmail, normalizedName, passwordHash, codeHash, expiresAt]
  );

  await sendVerificationCode(normalizedEmail, code);
  return {
    pendingVerification: true,
    email: normalizedEmail,
    message: "Verification code sent to your email. Enter the code to finish registration."
  };
}

async function verifyRegistration({ email, code }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedCode = String(code || "").trim();
  const { rows } = await pool.query("SELECT * FROM email_verifications WHERE email = $1", [normalizedEmail]);
  const verification = rows[0];

  if (!verification || new Date(verification.expires_at).getTime() < Date.now()) {
    const error = new Error("Verification code expired. Please register again.");
    error.code = "INVALID_CODE";
    throw error;
  }

  if (verification.attempts >= 5 || !(await bcrypt.compare(normalizedCode, verification.code_hash))) {
    await pool.query("UPDATE email_verifications SET attempts = attempts + 1 WHERE email = $1", [normalizedEmail]);
    const error = new Error("Verification code is incorrect.");
    error.code = "INVALID_CODE";
    throw error;
  }

  const token = crypto.randomBytes(32).toString("hex");
  const sessionExpiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows[0]) {
      const error = new Error("This email is already registered.");
      error.code = "EMAIL_TAKEN";
      throw error;
    }

    const { rows: userRows } = await client.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING *",
      [verification.name, normalizedEmail, verification.password_hash]
    );
    await client.query("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [
      token,
      userRows[0].id,
      sessionExpiresAt
    ]);
    await client.query("DELETE FROM email_verifications WHERE email = $1", [normalizedEmail]);
    await client.query("COMMIT");

    return { user: sanitizeUser(userRows[0]), token };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [normalizedEmail]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    const error = new Error("Email or password is incorrect.");
    error.code = "INVALID_LOGIN";
    throw error;
  }

  const token = crypto.randomBytes(32).toString("hex");
  await pool.query("DELETE FROM sessions WHERE expires_at <= NOW()");
  await pool.query("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [
    token,
    user.id,
    new Date(Date.now() + SESSION_TTL_MS)
  ]);

  return { user: sanitizeUser(user), token };
}

async function getUserByToken(req) {
  return sanitizeUser(await findUserByRequestToken(req));
}

async function logoutUser(req) {
  const { getBearerToken } = require("../utils/auth");
  await pool.query("DELETE FROM sessions WHERE token = $1", [getBearerToken(req)]);
}

module.exports = { registerUser, verifyRegistration, loginUser, getUserByToken, logoutUser };
