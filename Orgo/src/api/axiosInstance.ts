// services/axiosInstance.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {jwtDecode, JwtPayload} from 'jwt-decode';

let BASE_URL = 'http://10.102.25.22:50013';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const isTokenValid = (token: string): boolean => {
  try { 
    const decoded = jwtDecode<JwtPayload>(token);
    const currentTime = Date.now() / 1000; // in seconds
    return decoded.exp ? decoded.exp > currentTime : false;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return false;
  }
};

axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      // Attach token only if it exists and is not expired
      if (token && isTokenValid(token)) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn('Failed to get token from AsyncStorage', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      const token = await AsyncStorage.getItem('token');
      if (token && !isTokenValid(token)) {
        console.warn('Token is expired or invalid. User should be logged out.');
      }
    }
    return Promise.reject(error);
  }
);
export const setBaseUrlForEnv = (url: string) => {
  axiosInstance.defaults.baseURL = url;
  BASE_URL = url;
};

export default axiosInstance;
export { BASE_URL };
