const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const fanRoutes = require("./routes/fanRoutes");
const messageRoutes = require("./routes/messageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");


const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/api/fans", fanRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);



module.exports = app;
