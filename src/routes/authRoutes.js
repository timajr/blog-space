const express = require("express");
const { login, logout, me, register, verify } = require("../controllers/authController");

const authRoutes = express.Router();

authRoutes.post("/register", register);
authRoutes.post("/verify-registration", verify);
authRoutes.post("/login", login);
authRoutes.get("/me", me);
authRoutes.post("/logout", logout);

module.exports = { authRoutes };
