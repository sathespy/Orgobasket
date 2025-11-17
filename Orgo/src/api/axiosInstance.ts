import axios from "axios";
import { Platform } from "react-native";

// ⚠ Android emulator: 10.0.2.2
// ⚠ Real device: replace with your laptop IP (192.168.X.X)

const BASE_URL = `http://10.217.148.22:50013`;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
 // timeout: 10000,
});


export default axiosInstance;
export { BASE_URL };