const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware")

const postController = require("../controllers/postController");

router.get("/posts", postController.getPosts);
router.post("/posts",authMiddleware,postController.createPost);
router.put("/posts/:id",authMiddleware,postController.updatePost);

router.delete("/posts/:id", authMiddleware,postController.deletePost);

router.get("/posts/:id",postController.getPostById);
router.post("/posts/:id/like",authMiddleware,postController.likePost)
router.delete("/posts/:id/like", authMiddleware, postController.unlikePost);

router.post("/posts/:id/comments",authMiddleware,postController.addComment);
router.get("/posts/:id/comments", postController.getComments);
router.get("/users/:id/posts", postController.getUserPosts);

router.delete("/posts/:id/comments", authMiddleware, postController.deleteComment);


module.exports = router;