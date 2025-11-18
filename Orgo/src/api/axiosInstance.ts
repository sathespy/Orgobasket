import axios from "axios";
import { Platform } from "react-native";

// ⚠ Android emulator: 10.0.2.2
// ⚠ Real device: replace with your laptop IP (192.168.X.X)

const BASE_URL = "http://192.168.1.3:50013/backend";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
 // timeout: 10000,
});


export default axiosInstance;
export { BASE_URL };