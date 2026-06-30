const express = require("express");
const { index, store } = require("../controllers/postController");
const { requireUser } = require("../middleware/authMiddleware");

const postRoutes = express.Router();

postRoutes.get("/posts", index);
postRoutes.post("/posts", requireUser, store);

module.exports = { postRoutes };
