import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Login from "./Components/Login";
import Register from "./Components/Register";
import Navbar from "./Components/Navbar";
import TaskForm from "./Components/TaskForm";
import TaskList from "./Components/TaskList";

const API_URL = "https://task-tracker-app-tau-nine.vercel.app/";

function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null,
  );

  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [tasks, setTasks] = useState([]);
  const [editTask, setEditTask] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [summary, setSummary] = useState({
    pending: 0,
    "in-progress": 0,
    completed: 0,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(API_URL + url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (response.status === 401) {
      handleLogout();
      throw new Error("Session expired. Please login again");
    }

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const handleRegister = async (formdata) => {
    try {
      setMessage("");

      const response = await fetch(API_URL + "/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formdata),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage("Registration successful. Please login.");
      navigate("/login");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogin = async (formdata) => {
    try {
      setMessage("");

      const response = await fetch(API_URL + "/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formdata),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      navigate("/");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setTasks([]);

    navigate("/login");
  };

  const getTasks = async () => {
    try {
      setLoading(true);

      const query = new URLSearchParams({
        search,
        status,
        priority,
        sort,
        page,
        limit: 5,
      });

      const data = await apiRequest(`/api/tasks?${query.toString()}`);

      setTasks(data.tasks);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getSummary = async () => {
    try {
      const data = await apiRequest("/api/tasks/summary");

      const counts = {
        pending: 0,
        "in-progress": 0,
        completed: 0,
      };

      data.summary.forEach((item) => {
        counts[item._id] = item.count;
      });

      setSummary(counts);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveTask = async (taskdata) => {
    try {
      setMessage("");
      setLoading(true);

      if (editTask) {
        await apiRequest(`/api/tasks/${editTask._id}`, {
          method: "PUT",
          body: JSON.stringify(taskdata),
        });

        setMessage("Task updated successfully");
        setEditTask(null);
      } else {
        await apiRequest("/api/tasks", {
          method: "POST",
          body: JSON.stringify(taskdata),
        });

        setMessage("Task added successfully");
        setPage(1);
      }

      await getTasks();
      await getSummary();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    const confirmdelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmdelete) return;

    try {
      setMessage("");
      setLoading(true);

      await apiRequest(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      setMessage("Task deleted successfully");

      await getTasks();
      await getSummary();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      getTasks();
    }
  }, [token, search, status, priority, sort, page]);

  useEffect(() => {
    if (token) {
      getSummary();
    }
  }, [token]);

  const dashboard = (
    <>
      <Navbar user={user} onLogout={handleLogout} />

      <main className="dashboard">
        <div className="dashboard-heading">
          <div>
            <h1>My Tasks</h1>
          </div>
        </div>

        {message && <p className="message">{message}</p>}

        <div className="summary-container">
          <div className="summary-card">
            <h3>Pending</h3>
            <h2>{summary.pending}</h2>
          </div>

          <div className="summary-card">
            <h3>In Progress</h3>
            <h2>{summary["in-progress"]}</h2>
          </div>

          <div className="summary-card">
            <h3>Completed</h3>
            <h2>{summary.completed}</h2>
          </div>

          <div className="summary-card">
            <h3>Total Tasks</h3>
            <h2>
              {summary.pending + summary["in-progress"] + summary.completed}
            </h2>
          </div>
        </div>

        <TaskForm
          onSave={saveTask}
          editTask={editTask}
          onCancel={() => setEditTask(null)}
        />

        <section className="tasks-section">
          <h2>Task List</h2>

          <div className="filter-container">
            <input
              type="text"
              placeholder="Search task title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="dueDate">Due Date</option>
            </select>
          </div>

          {loading ? (
            <p>Loading tasks...</p>
          ) : (
            <TaskList
              tasks={tasks}
              onEdit={setEditTask}
              onDelete={deleteTask}
            />
          )}
        </section>
      </main>
    </>
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/" />
          ) : (
            <>
              {message && <p className="message">{message}</p>}
              <Login onLogin={handleLogin} />
            </>
          )
        }
      />

      <Route
        path="/register"
        element={
          token ? (
            <Navigate to="/" />
          ) : (
            <>
              {message && <p className="message">{message}</p>}
              <Register onRegister={handleRegister} />
            </>
          )
        }
      />

      <Route
        path="/"
        element={token && user ? dashboard : <Navigate to="/login" />}
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
