const { createPost, listPosts } = require("../services/postService");
const { normalizePostInput } = require("../utils/validation");

async function index(req, res, next) {
  try {
    const posts = await listPosts();
    res.json({ posts });
  } catch (error) {
    next(error);
  }
}

async function store(req, res, next) {
  try {
    const input = normalizePostInput(req.body);
    if (input.errors.length) return res.status(400).json({ errors: input.errors });

    const post = await createPost(req.user, input);
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
}

module.exports = { index, store };
