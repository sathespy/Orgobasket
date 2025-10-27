import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8181/api/auth',
  headers: { 'Content-Type': 'application/json' }
}); 

export default api;
