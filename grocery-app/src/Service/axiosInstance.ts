import axios from "axios";
// import { jwtDecode } from "jwt-decode";
// import { createBrowserHistory } from "history";

const axiosInstance = axios.create({

    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8181/backend",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

// const history = createBrowserHistory();

// // Check if the token is valid
// const isTokenValid = (token) => {
//     try {
//         const decodedToken = jwtDecode(token);  // ✅ fixed usage
//         const currentTime = Date.now() / 1000; // Convert to seconds
//         return decodedToken.exp && decodedToken.exp > currentTime;
//     } catch (error) {
//         console.error("Invalid token:", error.message);
//         return false;
//     }
// };

// // Get organizationId from token
// export const getOrganizationId = () => {
//     const token = localStorage.getItem("token");
//     if (token && isTokenValid(token)) {
//         const decoded = jwtDecode(token);
//         return decoded.organizationId;  // ✅ dynamic orgId
//     }
//     return null;
// };

// // Intercept request to add Authorization header if token exists
// axiosInstance.interceptors.request.use(
//     (config) => {
//         const token = localStorage.getItem("token");

//         // console.log("Token from localStorage:", token);

//         if (token && isTokenValid(token)) {
//             config.headers["Authorization"] = `Bearer ${token}`;
//         }

//         return config;
//     },
//     (error) => Promise.reject(error)
// );

// // Intercept response to handle authentication issues
// axiosInstance.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         if (error.response && error.response.status === 401) {
//             const token = localStorage.getItem("token");

//             // If the token exists but is invalid/expired, remove it and redirect to login
//             if (token && !isTokenValid(token)) {
//                 localStorage.removeItem("token");
//                 localStorage.removeItem("userRole");
//                 localStorage.removeItem("email");
//                 history.push("/login"); 
//                 window.location.reload(); 
//             }
//         }

//         return Promise.reject(error);
//     }
// );

export default axiosInstance;
