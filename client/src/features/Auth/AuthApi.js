import axios from "axios";

const API_URI = import.meta.env.VITE_API_BASE_URL;

export const login = async (credentials) => {
  return await axios.post(`${API_URI}/api/user/login`, credentials);
};

export const register = async (userData) => {
  return await axios.post(`${API_URI}/api/user/register`, userData);
};

export const getProfile = async () => {
  return await axios.get(`${API_URI}/api/user/profile`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const getMessages = async () => {
  return await axios.get(`${API_URI}/api/message/my`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const getAllMessages = async () => {
  return await axios.get(`${API_URI}/api/message`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const sendReply = async (id, reply) => {
  return await axios.put(
    `${API_URI}/api/message/${id}/reply`,
    { reply },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

export const logout = () => {
  localStorage.removeItem("token");
};

export const updateRole = async (userId, newRole) => {
  return await axios.put(
    `${API_URI}/api/user/role/${userId}`,
    { newRole },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
    }
  );
};

export const getAllUsers = async () => {
  return axios.get(`${API_URI}/api/user/all`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};
