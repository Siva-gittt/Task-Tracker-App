require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectdb = require("./Config/db");

const authRoutes = require("./Routes/authroutes");
const taskRoutes = require("./Routes/taskroutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Task Tracker Backend is Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

const startserver = async () => {
  await connectdb();

  const port = process.env.PORT || 5000;

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startserver();
