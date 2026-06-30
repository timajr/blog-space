function validateAuthInput({ name, email, password }, isRegister) {
  const errors = [];

  if (isRegister && (!name || name.trim().length < 2)) errors.push("Name must be at least 2 characters.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email.");
  if (!password || password.length < 8) errors.push("Password must be at least 8 characters.");

  return errors;
}

function normalizePostInput(body) {
  const title = String(body.title || "").trim();
  const excerpt = String(body.excerpt || "").trim();
  const content = String(body.content || "").trim();
  const tags = String(body.tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);

  const errors = [];
  if (title.length < 4) errors.push("Title must be at least 4 characters.");
  if (excerpt.length < 12) errors.push("Excerpt must be at least 12 characters.");
  if (content.length < 30) errors.push("Content must be at least 30 characters.");

  return { title, excerpt, content, tags, errors };
}

function validateVerificationInput({ email, code }) {
  const errors = [];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email.");
  if (!code || !/^\d{6}$/.test(String(code).trim())) errors.push("Enter the 6-digit verification code.");

  return errors;
}

module.exports = { normalizePostInput, validateAuthInput, validateVerificationInput };
