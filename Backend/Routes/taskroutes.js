const express = require("express");
const router = express.Router();

const authMiddleware = require("../Middlewares/authmiddleware");

const {
  addTask,
  getTasks,
  updateTask,
  deleteTask,
  taskSummary,
} = require("../Controllers/taskcontrollers");

router.post("/", authMiddleware, addTask);
router.get("/", authMiddleware, getTasks);
router.get("/summary", authMiddleware, taskSummary);
router.put("/:id", authMiddleware, updateTask);
router.delete("/:id", authMiddleware, deleteTask);

module.exports = router;
