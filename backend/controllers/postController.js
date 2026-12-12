
const Post = require("../models/Post");
const { check, validationResult } = require("express-validator");

exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate("user", "-password");

    res.status(200).json({
      message: "Posts fetched successfully",
      posts: posts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Create Post
exports.createPost = [
  check("content")
    .trim()
    .notEmpty()
    .withMessage("Post content is required"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array(),
        });
      }

      const { content } = req.body;
      const user = req.session.user.id;

      const newPost = await Post.create({
        content: content,
        user: user,
      });

      res.status(201).json({
        message: "Post created successfully",
        post: newPost,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
];


// Update Post
exports.updatePost = [
  check("content")
    .trim()
    .notEmpty()
    .withMessage("Post content is required"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array(),
        });
      }

      const id = req.params.id;

      const post = await Post.findById(id);

      if (!post) {
        return res.status(404).json({
          message: "Post not found",
        });
      }

      if (post.user.toString() !== req.session.user.id) {
        return res.status(403).json({
          message: "You are not allowed to update this post",
        });
      }

      const { content } = req.body;

      const updatedPost = await Post.findByIdAndUpdate(
        id,
        { content: content },
        { new: true },
      );

      res.status(200).json({
        message: "Post updated successfully",
        post: updatedPost,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
];


// Delete Post
exports.deletePost = async (req, res) => {
  try {
    const id = req.params.id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.user.toString() !== req.session.user.id) {
      return res.status(403).json({
        message: "You are not allowed to delete this post",
      });
    }

    const deletedPost = await Post.findByIdAndDelete(id);

    res.status(200).json({
      message: "Post deleted successfully",
      post: deletedPost,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Get Post By ID
exports.getPostById = async (req, res) => {
  try {
    const id = req.params.id;

    const post = await Post.findById(id).populate("user", "-password");

    res.status(200).json({
      message: "Post fetched successfully",
      post: post,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Like Post
exports.likePost = async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.session.user.id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (
      post.likes.some((likedUser) => likedUser.toString() === user.toString())
    ) {
      return res.status(400).json({
        message: "You have already liked this post",
      });
    }

    post.likes.push(user);

    await post.save();

    res.status(200).json({
      message: "Post liked successfully",
      post: post,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Unlike Post
exports.unlikePost = async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.session.user.id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not Found",
      });
    }

    if (
      !post.likes.some((likedUser) => likedUser.toString() === user.toString())
    ) {
      return res.status(400).json({
        message: "You have not liked this post",
      });
    }

    post.likes = post.likes.filter(
      (likedUser) => likedUser.toString() !== user.toString(),
    );

    await post.save();

    res.status(200).json({
      message: "Post unliked successfully",
      post: post,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Add Comment
exports.addComment = [
  check("text")
    .trim()
    .notEmpty()
    .withMessage("Comment cannot be empty"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array(),
        });
      }

      const id = req.params.id;

      const { text } = req.body;

      const user = req.session.user.id;

      const post = await Post.findById(id);

      if (!post) {
        return res.status(404).json({
          message: "Post not found",
        });
      }

      post.comments.push({
        text: text,
        user: user,
      });

      await post.save();

      res.status(201).json({
        message: "Comment added successfully",
        post: post,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
];


// Get Comments
exports.getComments = async (req, res) => {
  try {
    const id = req.params.id;

    const post = await Post.findById(id).populate("comments.user", "-password");

    if (!post) {
      return res.status(404).json({
        message: "Post not Found",
      });
    }

    const comments = post.comments;

    res.status(200).json({
      message: "Comments fetched successfully",
      comments: comments,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Get User Posts
exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.params.id;

    const posts = await Post.find({ user: userId })
      .populate("user", "-password");

    res.status(200).json({
      message: "User posts fetched successfully",
      posts: posts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Delete Comment
exports.deleteComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const commentId = req.body.commentId;
    const user = req.session.user.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    if (comment.user.toString() !== user) {
      return res.status(403).json({
        message: "You are not allowed to delete this comment",
      });
    }

    comment.deleteOne();
    await post.save();

    res.status(200).json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
