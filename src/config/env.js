const path = require("path");

const ROOT_DIR = path.join(__dirname, "..", "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const TEMPLATE_DIR = path.join(PUBLIC_DIR, "templates");

module.exports = {
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/blogspace",
  SESSION_TTL_MS: 1000 * 60 * 60 * 24 * 7,
  EMAIL_CODE_TTL_MS: 1000 * 60 * 10,
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  MAIL_FROM: process.env.MAIL_FROM || "BlogSpace <no-reply@blogspace.local>",
  ROOT_DIR,
  PUBLIC_DIR,
  TEMPLATE_DIR
};
