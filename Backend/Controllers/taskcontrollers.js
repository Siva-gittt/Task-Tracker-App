const mongoose = require("mongoose");
const Task = require("../models/Task");

const addTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    if (status && !["pending", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    if (priority && !["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    if (dueDate && isNaN(Date.parse(dueDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }
    console.log("Received dueDate:", dueDate);
    const newtask = await Task.create({
      title: title.trim(),
      description: description || "",
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate || null,
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Task added successfully",
      task: newtask,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Unable to add task",
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const {
      search = "",
      status,
      priority,
      sort = "newest",
      page = 1,
      limit = 5,
    } = req.query;

    const currentpage = Math.max(1, Number(page) || 1);
    const tasklimit = Math.min(100, Math.max(1, Number(limit) || 5));

    const filter = {
      user: req.user.id,
    };

    if (search) {
      filter.title = {
        $regex: search,
        $options: "i",
      };
    }

    if (status && status !== "all") {
      if (!["pending", "in-progress", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter",
        });
      }

      filter.status = status;
    }

    if (priority && priority !== "all") {
      if (!["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority filter",
        });
      }

      filter.priority = priority;
    }

    let sortoption = { createdAt: -1 };

    if (sort === "oldest") {
      sortoption = { createdAt: 1 };
    } else if (sort === "dueDate") {
      sortoption = { dueDate: 1 };
    } else if (sort !== "newest") {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
      });
    }

    const totalTasks = await Task.countDocuments(filter);

    const tasks = await Task.find(filter)
      .sort(sortoption)
      .skip((currentpage - 1) * tasklimit)
      .limit(tasklimit);

    res.status(200).json({
      success: true,
      totalTasks,
      totalPages: Math.ceil(totalTasks / tasklimit),
      currentPage: currentpage,
      tasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Unable to get tasks",
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot be empty",
      });
    }

    if (
      status !== undefined &&
      !["pending", "in-progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    if (
      priority !== undefined &&
      !["low", "medium", "high"].includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    if (
      dueDate !== undefined &&
      dueDate !== null &&
      (typeof dueDate !== "string" || isNaN(Date.parse(dueDate)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate || null;

    const updatedtask = await Task.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedtask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedtask,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Unable to update task",
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const deletedtask = await Task.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!deletedtask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Unable to delete task",
    });
  }
};

const taskSummary = async (req, res) => {
  try {
    const summary = await Task.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Unable to get task summary",
    });
  }
};

module.exports = {
  addTask,
  getTasks,
  updateTask,
  deleteTask,
  taskSummary,
};
