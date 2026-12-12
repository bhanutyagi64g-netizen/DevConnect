
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const { check, validationResult } = require("express-validator");

// Register User
exports.createUser = [
  check("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name should contain only alphabets"),

  check("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email"),

  check("password")
    .isLength({ min: 6 })
    .withMessage("Password should be at least 6 characters long"),

  check("bio")
    .optional()
    .isString()
    .withMessage("Bio should be a string"),

  check("skills")
    .optional()
    .isArray()
    .withMessage("Skills should be an array"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array()
        });
      }

      const { name, email, password, bio, skills } = req.body;

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await User.create({
        name: name,
        email: email,
        password: hashedPassword,
        bio: bio,
        skills: skills,
      });

      res.status(201).json({
        message: "User registered successfully",
        user: newUser,
      });

    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
];


// Get All Users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      message: "Users fetched successfully",
      users: users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Get User By ID
exports.getUserById = async (req, res) => {
  const id = req.params.id;

  try {
    const user = await User.findById(id).select("-password");

    res.status(200).json({
      message: "User fetched successfully",
      user: user
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


// Update User
exports.updateUser = [
  check("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name should contain only alphabets"),

  check("bio")
    .optional()
    .isString()
    .withMessage("Bio should be a string"),

  check("skills")
    .optional()
    .isArray()
    .withMessage("Skills should be an array"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array()
        });
      }

      const id = req.params.id;

      const { name, bio, skills } = req.body;

      const updatedUser = await User.findByIdAndUpdate(
        id,
        {
          name: name,
          bio: bio,
          skills: skills
        },
        { new: true }
      );

      res.status(200).json({
        message: "User updated successfully",
        user: updatedUser
      });

    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message
      });
    }
  }
];


// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const id = req.params.id;

    const deletedUser = await User.findByIdAndDelete(id);

    res.status(200).json({
      message: "User deleted successfully",
      user: deletedUser
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


// Login User
exports.loginUser = [
  check("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email"),

  check("password")
    .notEmpty()
    .withMessage("Password is required"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email: email });

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid email or password"
        });
      }

      req.session.user = {
        id: user._id,
        name: user.name,
        email: user.email
      };

      res.status(200).json({
        message: "Login successful"
      });

    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message
      });
    }
  }
];


// Logout User
exports.logoutUser = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Logout failed"
      });
    }

    res.clearCookie("connect.sid");

    res.status(200).json({
      message: "Logout successful"
    });
  });
};


// Get My Profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const user = await User.findById(userId).select("-password");

    res.status(200).json({
      message: "Profile fetched successfully",
      user: user
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


// Update My Profile
exports.updateMyProfile = [
  check("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name should contain only alphabets"),

  check("bio")
    .optional()
    .isString()
    .withMessage("Bio should be a string"),

  check("skills")
    .optional()
    .isArray()
    .withMessage("Skills should be an array"),

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(422).json({
          errors: errors.array()
        });
      }

      const userId = req.session.user.id;

      const { name, bio, skills } = req.body;

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          name: name,
          bio: bio,
          skills: skills
        },
        { new: true }
      ).select("-password");

      res.status(200).json({
        message: "Profile updated successfully",
        user: updatedUser
      });

    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message
      });
    }
  }
];
