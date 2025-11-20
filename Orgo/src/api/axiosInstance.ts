import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ⚠ Android emulator: http://10.0.2.2:PORT
// ⚠ Real device on hotspot: Use your PC's IPv4 address from the hotspot network.

<<<<<<< HEAD
const BASE_URL = "http://172.23.112.93:50013/backend";  // replace only if backend path differs
=======
const BASE_URL = "http://192.168.1.3:50013/backend";  // replace only if backend path differs
>>>>>>> ad6a50cc40135c92c210dbad6f96a36684c2582d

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
