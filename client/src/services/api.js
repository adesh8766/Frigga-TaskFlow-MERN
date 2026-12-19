
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid JWT sessions
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestURL = error.config?.url || "";

    // Do not log out for incorrect login credentials
    const isAuthRequest =
      requestURL.includes("/auth/login") ||
      requestURL.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      window.dispatchEvent(
        new Event("auth:session-expired")
      );
    }

    return Promise.reject(error);
  }
);

// REGISTER
export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

// LOGIN
export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);
  return response.data;
};

// GET TASKS
export const getTasks = async () => {
  const response = await API.get("/tasks");
  return response.data;
};

// CREATE TASK
export const createTask = async (taskData) => {
  const response = await API.post("/tasks", taskData);
  return response.data;
};

// UPDATE TASK
export const updateTask = async (id, taskData) => {
  const response = await API.put(`/tasks/${id}`, taskData);
  return response.data;
};

// DELETE TASK
export const deleteTask = async (id) => {
  const response = await API.delete(`/tasks/${id}`);
  return response.data;
};

// LOGOUT
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export default API;
