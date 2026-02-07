/**
 * API Service
 * Centralized axios configuration and API calls
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// ============== AUTH ==============
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updatePreferences: (data) => api.put('/auth/preferences', data),
};

// ============== SUBJECTS ==============
export const subjectsAPI = {
  getAll: () => api.get('/subjects'),
  create: (data) => api.post('/subjects', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
  getTopics: (subjectId) => api.get(`/subjects/${subjectId}/topics`),
  createTopic: (subjectId, data) => api.post(`/subjects/${subjectId}/topics`, data),
};

// ============== TOPICS ==============
export const topicsAPI = {
  update: (id, data) => api.put(`/topics/${id}`, data),
  delete: (id) => api.delete(`/topics/${id}`),
};

// ============== NOTES ==============
export const notesAPI = {
  getAll: (params) => api.get('/notes', { params }),
  getById: (id) => api.get(`/notes/${id}`),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  markAsRevised: (id) => api.post(`/notes/${id}/revise`),
};

// ============== QUIZZES ==============
export const quizzesAPI = {
  getAll: (params) => api.get('/quizzes', { params }),
  getById: (id) => api.get(`/quizzes/${id}`),
  create: (data) => api.post('/quizzes', data),
  submit: (id, data) => api.post(`/quizzes/${id}/submit`, data),
  getAttempts: (id) => api.get(`/quizzes/${id}/attempts`),
  getStats: () => api.get('/quizzes/stats'),
};

// ============== FLASHCARDS ==============
export const flashcardsAPI = {
  getAll: (params) => api.get('/flashcards', { params }),
  getDueToday: () => api.get('/flashcards/due-today'),
  create: (data) => api.post('/flashcards', data),
  update: (id, data) => api.put(`/flashcards/${id}`, data),
  review: (id, data) => api.post(`/flashcards/${id}/review`, data),
  delete: (id) => api.delete(`/flashcards/${id}`),
  getStats: () => api.get('/flashcards/stats'),
};

// ============== PLANNER ==============
export const plannerAPI = {
  getDashboard: () => api.get('/planner/dashboard'),
  
  // Sessions
  getSessions: (params) => api.get('/planner/sessions', { params }),
  createSession: (data) => api.post('/planner/sessions', data),
  updateSession: (id, data) => api.put(`/planner/sessions/${id}`, data),
  deleteSession: (id) => api.delete(`/planner/sessions/${id}`),
  
  // Goals
  getGoals: (params) => api.get('/planner/goals', { params }),
  createGoal: (data) => api.post('/planner/goals', data),
  
  // Important Dates
  getDates: (params) => api.get('/planner/dates', { params }),
  createDate: (data) => api.post('/planner/dates', data),
  deleteDate: (id) => api.delete(`/planner/dates/${id}`),
};

export default api;
