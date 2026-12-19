
const mongoose = require("mongoose");
const Task = require("../models/Task");

// Allow only approved fields from the client
const getTaskData = (body) => {
  const data = {};

  ["title", "description", "status", "priority", "dueDate"].forEach(
    (field) => {
      if (body[field] !== undefined) {
        data[field] = body[field];
      }
    }
  );

  return data;
};

// Common error handler
const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data format",
    });
  }

  console.error("Task error:", error.message);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const taskData = getTaskData(req.body);

    const task = await Task.create({
      ...taskData,
      user: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET LOGGED-IN USER'S TASKS
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// UPDATE OWN TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const taskData = getTaskData(req.body);

    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      taskData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE OWN TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};
