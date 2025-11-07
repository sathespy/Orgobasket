import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import axiosInstance from "@/Service/axiosInstance";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ emailOrPhone: "", password: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await axiosInstance.post("/api/auth/login", form);
      setMsg(res.data.message);
      console.log("Login Rsponse ", res.data);
      if (res.data.success) {
        const userData = {
          id: res.data.data,
          name: res.data.name || res.data.userName || "",
          emailOrPhone: form.emailOrPhone,

        };
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("userId", String(userData.id.userId));
        login(userData);
        navigate("/");
      }
    } catch (err: any) {
      setMsg("Login error: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white p-6">
      <motion.div
        initial={{ opacity: 0, y: 12, rotateX: 6 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xl">AB</div>
          <div>
            <h1 className="text-2xl font-semibold">OrgoBasket</h1>
            <p className="text-sm text-muted-foreground">Fresh produce, fast delivery</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="relative">
            <input
              name="emailOrPhone"
              value={form.emailOrPhone}
              onChange={handleChange}
              placeholder="Email or Phone"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
          </div>

          <div>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold shadow"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
          <Link to="/register" className="text-emerald-600 hover:underline">Create account</Link>
          <button
            type="button"
            onClick={() => setMsg("Demo accounts: use any email/phone and password")}
            className="text-xs text-gray-500"
          >
            Need help?
          </button>
        </div>

        {msg && <div className="mt-4 text-center text-sm text-red-600">{msg}</div>}
      </motion.div>
    </div>
  );
}
