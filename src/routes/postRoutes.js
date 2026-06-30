const express = require("express");
const { index, store, update } = require("../controllers/postController");
const { requireUser } = require("../middleware/authMiddleware");

const postRoutes = express.Router();

postRoutes.get("/posts", index);
postRoutes.post("/posts", requireUser, store);
postRoutes.put("/posts/:id", requireUser, update);

module.exports = { postRoutes };
