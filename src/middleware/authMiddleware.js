const { findUserByRequestToken } = require("../services/sessionService");

async function requireUser(req, res, next) {
  try {
    const user = await findUserByRequestToken(req);
    if (!user) return res.status(401).json({ errors: ["Please log in."] });

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireUser };
