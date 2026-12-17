require("dotenv").config();
const cors = require("cors");

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const connectDB = require("./config/db");

const userRouter = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

const PORT = process.env.PORT || 5000;

// Connect MongoDB
connectDB();

// Middleware to read JSON data
app.use(express.json());

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,

  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: "sessions"
  })
}));

// Custom middleware
app.use((req, res, next) => {
  console.log("Request received");
  next();
});

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to DevConnect");
});

// User routes
app.use("/api", userRouter);

// Post routes
app.use("/api", postRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});