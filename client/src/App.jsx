
import { useEffect, useMemo, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/api";

import TaskReminders from "./components/TaskReminders";
import AdvancedAnalytics from "./components/AdvancedAnalytics";

import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

import "./App.css";

const initialFormData = {
  title: "",
  description: "",
  status: "Pending",
  priority: "Medium",
  dueDate: "",
};

const statuses = ["Pending", "In Progress", "Completed"];

// Date helper
const getDateOnly = (value) => {
  if (!value) return null;

  const [year, month, day] = String(value)
    .slice(0, 10)
    .split("-")
    .map(Number);

  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

// Format date
const formatDate = (value) => {
  const date = getDateOnly(value);

  if (!date) return "No due date";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Deadline status
const getDeadlineStatus = (task) => {
  if (!task.dueDate) {
    return {
      label: "No due date",
      className: "no-due-date",
    };
  }

  if (task.status === "Completed") {
    return {
      label: "Completed",
      className: "deadline-completed",
    };
  }

  const dueDate = getDateOnly(task.dueDate);

  if (!dueDate) {
    return {
      label: "Invalid due date",
      className: "no-due-date",
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const difference = Math.round(
    (dueDate.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24)
  );

  if (difference < 0) {
    return {
      label: "Overdue",
      className: "deadline-overdue",
    };
  }

  if (difference === 0) {
    return {
      label: "Due Today",
      className: "deadline-today",
    };
  }

  if (difference <= 7) {
    return {
      label: "Due Soon",
      className: "deadline-soon",
    };
  }

  return {
    label: "Upcoming",
    className: "deadline-upcoming",
  };
};

// ================= DASHBOARD =================

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list");

  // Dashboard statistics
  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const overdueTasks = tasks.filter(
    (task) =>
      getDeadlineStatus(task).className === "deadline-overdue"
  ).length;

  // Existing analytics
  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "High"
  ).length;

  const mediumPriorityTasks = tasks.filter(
    (task) => task.priority === "Medium"
  ).length;

  const lowPriorityTasks = tasks.filter(
    (task) => task.priority === "Low"
  ).length;

  const dueTodayTasks = tasks.filter(
    (task) =>
      getDeadlineStatus(task).className === "deadline-today"
  ).length;

  const upcomingTasks = tasks.filter(
    (task) =>
      getDeadlineStatus(task).className === "deadline-soon" ||
      getDeadlineStatus(task).className === "deadline-upcoming"
  ).length;

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTasks();

      // Supports different backend response formats
      const taskList = Array.isArray(response)
        ? response
        : Array.isArray(response?.tasks)
        ? response.tasks
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.tasks)
        ? response.data.tasks
        : [];

      setTasks(taskList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load tasks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setSubmitting(true);

      const taskData = {
        ...formData,
        title: formData.title.trim(),
        dueDate: formData.dueDate || null,
      };

      if (editId) {
        await updateTask(editId, taskData);
        setSuccess("Task updated successfully!");
      } else {
        await createTask(taskData);
        setSuccess("Task created successfully!");
      }

      setFormData(initialFormData);
      setEditId(null);

      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Edit task
  const handleEdit = (task) => {
    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      priority: task.priority || "Medium",
      dueDate: task.dueDate
        ? String(task.dueDate).slice(0, 10)
        : "",
    });

    setEditId(task._id);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setFormData(initialFormData);
    setEditId(null);
    setError("");
    setSuccess("");
  };

  // Delete task
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteTask(id);

      setSuccess("Task deleted successfully!");

      if (editId === id) {
        handleCancelEdit();
      }

      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete task."
      );
    }
  };

  // Change task status
  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;

    try {
      setError("");
      setSuccess("");

      await updateTask(task._id, {
        status: newStatus,
      });

      setSuccess(`Task moved to ${newStatus}!`);

      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update task status."
      );
    }
  };

  // Search and filter
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "All" || task.status === filter;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        (task.title || "").toLowerCase().includes(searchText) ||
        (task.description || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  // Task card
  const renderTaskCard = (task) => {
    const deadline = getDeadlineStatus(task);

    return (
      <article className="task-card" key={task._id}>
        <div className="task-card-heading">
          <h3>{task.title}</h3>

          <span className={`priority ${task.priority?.toLowerCase()}`}>
            {task.priority || "Medium"} Priority
          </span>
        </div>

        <p className="task-description">
          {task.description || "No description provided."}
        </p>

        <div className="task-details">
          <span>
            Due Date: <strong>{formatDate(task.dueDate)}</strong>
          </span>
        </div>

        <div className={`deadline-badge ${deadline.className}`}>
          {deadline.label}
        </div>

        <div className="kanban-status-control">
          <label htmlFor={`status-${task._id}`}>
            Change Status
          </label>

          <select
            id={`status-${task._id}`}
            value={task.status}
            onChange={(e) =>
              handleStatusChange(task, e.target.value)
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="actions">
          <button
            type="button"
            onClick={() => handleEdit(task)}
          >
            Edit
          </button>

          <button
            type="button"
            className="delete-btn"
            onClick={() => handleDelete(task._id)}
          >
            Delete
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-info">
            <h1>TaskFlow</h1>
            <p>Manage your tasks efficiently and stay productive.</p>
            <p>Welcome, {user?.name || "User"}!</p>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        {/* Dashboard Statistics */}
        <section className="dashboard">
          <div className="stat-card">
            <h3>Total Tasks</h3>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <h2>{inProgressTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <h2>{completedTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Overdue</h3>
            <h2>{overdueTasks}</h2>
          </div>
        </section>

        {/* Existing Analytics */}
        <section className="analytics-section">
          <h2>Task Analytics</h2>

          <div className="analytics-grid">
            <div className="analytics-card">
              <h3>Completion Rate</h3>
              <h2>{completionPercentage}%</h2>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>

              <p>
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>

            <div className="analytics-card">
              <h3>Priority Distribution</h3>

              <p>
                High: <strong>{highPriorityTasks}</strong>
              </p>

              <div className="progress-track">
                <div
                  className="priority-high-fill"
                  style={{
                    width: `${
                      totalTasks
                        ? (highPriorityTasks / totalTasks) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p>
                Medium: <strong>{mediumPriorityTasks}</strong>
              </p>

              <div className="progress-track">
                <div
                  className="priority-medium-fill"
                  style={{
                    width: `${
                      totalTasks
                        ? (mediumPriorityTasks / totalTasks) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p>
                Low: <strong>{lowPriorityTasks}</strong>
              </p>

              <div className="progress-track">
                <div
                  className="priority-low-fill"
                  style={{
                    width: `${
                      totalTasks
                        ? (lowPriorityTasks / totalTasks) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="analytics-card">
              <h3>Deadline Overview</h3>

              <p>
                Overdue: <strong>{overdueTasks}</strong>
              </p>

              <p>
                Due Today: <strong>{dueTodayTasks}</strong>
              </p>

              <p>
                Upcoming: <strong>{upcomingTasks}</strong>
              </p>
            </div>
          </div>
        </section>

        {/* Task Reminders */}
        <TaskReminders tasks={tasks} />

        {/* Advanced Analytics */}
        <AdvancedAnalytics tasks={tasks} />

        {/* Messages */}
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="success" role="status">
            {success}
          </div>
        )}

        {/* Task Form */}
        <section className="form-section">
          <h2>{editId ? "Update Task" : "Create New Task"}</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Task Title *</label>

            <input
              id="title"
              type="text"
              name="title"
              placeholder="Enter task title"
              value={formData.title}
              onChange={handleChange}
              maxLength={100}
              required
            />

            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              name="description"
              placeholder="Enter task description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
            />

            <label htmlFor="status">Status</label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <label htmlFor="priority">Priority</label>

            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <label htmlFor="dueDate">Due Date</label>

            <input
              id="dueDate"
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />

            <div className="form-actions">
              <button type="submit" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editId
                  ? "Update Task"
                  : "Add Task"}
              </button>

              {editId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancelEdit}
                  disabled={submitting}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Tasks */}
        <section className="tasks-section">
          <div className="tasks-heading">
            <h2>My Tasks ({filteredTasks.length})</h2>
          </div>

          {/* View Toggle */}
          <div className="view-toggle">
            <button
              type="button"
              className={view === "list" ? "active-filter" : ""}
              onClick={() => setView("list")}
            >
              List View
            </button>

            <button
              type="button"
              className={view === "board" ? "active-filter" : ""}
              onClick={() => setView("board")}
            >
              Kanban Board
            </button>
          </div>

          {/* Search */}
          <input
            type="search"
            className="search-input"
            placeholder="Search tasks by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Filters */}
          <div className="filters">
            {["All", ...statuses].map((status) => (
              <button
                type="button"
                key={status}
                className={filter === status ? "active-filter" : ""}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Task Results */}
          {loading ? (
            <p className="loading">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Try changing your search or create a new task.</p>
            </div>
          ) : view === "list" ? (
            <div className="task-list">
              {filteredTasks.map((task) => renderTaskCard(task))}
            </div>
          ) : (
            <div className="kanban-board">
              {statuses.map((status) => {
                const columnTasks = filteredTasks.filter(
                  (task) => task.status === status
                );

                return (
                  <div className="kanban-column" key={status}>
                    <div className="kanban-column-heading">
                      <h3>{status}</h3>
                      <span>{columnTasks.length}</span>
                    </div>

                    <div className="kanban-column-content">
                      {columnTasks.length === 0 ? (
                        <p className="kanban-empty">
                          No tasks here
                        </p>
                      ) : (
                        columnTasks.map((task) =>
                          renderTaskCard(task)
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>
          © {new Date().getFullYear()} TaskFlow. Built with MERN Stack.
        </p>
      </footer>
    </div>
  );
}

// ================= MAIN APP =================

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
