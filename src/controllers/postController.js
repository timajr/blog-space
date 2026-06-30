const { createPost, listPosts, updatePost } = require("../services/postService");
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

async function update(req, res, next) {
  try {
    const input = normalizePostInput(req.body);
    if (input.errors.length) return res.status(400).json({ errors: input.errors });

    const post = await updatePost(req.user, req.params.id, input);
    if (!post) return res.status(404).json({ errors: ["Post not found or you do not have permission to edit it."] });

    res.json({ post });
  } catch (error) {
    next(error);
  }
}

module.exports = { index, store, update };
