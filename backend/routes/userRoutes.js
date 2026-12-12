const express = require('express')
const router = express.Router();

const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');


router.get("/users",  userController.getUsers);

router.post("/users", userController.createUser);

router.get("/users/:id", userController.getUserById );

router.put("/users/:id",userController.updateUser);
router.delete("/users/:id", userController.deleteUser);

router.post("/login",userController.loginUser);
router.post("/logout",userController.logoutUser);
router.get("/my-profile",authMiddleware,userController.getProfile);
router.put("/my-profile", authMiddleware, userController.updateMyProfile);
module.exports = router;