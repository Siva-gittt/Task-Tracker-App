const mongoose = require("mongoose");
const User = require("./User");

const taskschema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Enter Task"],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
  status: {
    type: String,
    enum: ["pending", "in-progress", "completed"],
    default: "pending",
  },
  priority: {
    type: String,
    required: [true, "please select priority"],
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  dueDate: {
    type: Date,
    default: null,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});
const Task = mongoose.model("Task", taskschema);
module.exports = Task;
