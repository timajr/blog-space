const { registerUser, verifyRegistration, loginUser, getUserByToken, logoutUser } = require("../services/authService");
const { validateAuthInput, validateVerificationInput } = require("../utils/validation");

async function register(req, res, next) {
  try {
    const errors = validateAuthInput(req.body, true);
    if (errors.length) return res.status(400).json({ errors });

    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.code === "EMAIL_TAKEN") return res.status(409).json({ errors: [error.message] });
    if (error.code === "SMTP_NOT_CONFIGURED") return res.status(503).json({ errors: [error.message] });
    next(error);
  }
}

async function verify(req, res, next) {
  try {
    const errors = validateVerificationInput(req.body);
    if (errors.length) return res.status(400).json({ errors });

    const result = await verifyRegistration(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.code === "INVALID_CODE") return res.status(400).json({ errors: [error.message] });
    if (error.code === "EMAIL_TAKEN") return res.status(409).json({ errors: [error.message] });
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const errors = validateAuthInput(req.body, false);
    if (errors.length) return res.status(400).json({ errors });

    const result = await loginUser(req.body);
    res.json(result);
  } catch (error) {
    if (error.code === "INVALID_LOGIN") return res.status(401).json({ errors: [error.message] });
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await getUserByToken(req);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    await logoutUser(req);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, verify, login, me, logout };
