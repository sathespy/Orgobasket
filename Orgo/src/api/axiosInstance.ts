import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ⚠ Android emulator: http://10.0.2.2:PORT
// ⚠ Real device on hotspot: Use your PC's IPv4 address from the hotspot network.

const BASE_URL = "http://10.203.184.93:50013/backend";  // replace only if backend path differs

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  // timeout: 10000,
});

// 🔥 Attach Token Automatically on Every Request
axiosInstance.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}, error => {
  return Promise.reject(error);
});

export default axiosInstance;
export { BASE_URL };
