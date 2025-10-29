import React, { useState } from "react";
import { motion } from "framer-motion";
import OtpModal from "./OtpModal";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/Service/axiosInstance";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    dob: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [otpFromServer, setOtpFromServer] = useState<string | null>(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosInstance.post("/api/auth/register", form);
      if (res.data.success) {
        // For demo backend returns OTP in data. Show modal.
        setOtpFromServer(res.data.data || null);
        setShowOtpModal(true);
        setMessage(res.data.message);
      } else {
        setMessage(res.data.message || "Registration failed");
      }
    } catch (err: any) {
      setMessage("Registration failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-yellow-50 to-white p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-lg bg-white/95 rounded-2xl p-8 shadow-lg border border-gray-100"
      >
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-semibold">Create your Orgo Basket account</h2>
          <p className="text-sm text-muted-foreground mt-1">Signup & verify with OTP to get freshest produce</p>
        </div>

        <form onSubmit={submit} className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          <input name="name" onChange={handleChange} placeholder="Full name" className="px-3 py-2 border rounded-lg" required />
          <input name="dob" onChange={handleChange} placeholder="DOB (YYYY-MM-DD)" className="px-3 py-2 border rounded-lg" />
          <input name="email" onChange={handleChange} placeholder="Email" className="px-3 py-2 border rounded-lg" />
          <input name="phone" onChange={handleChange} placeholder="Phone" className="px-3 py-2 border rounded-lg" />
          <input name="password" type="password" onChange={handleChange} placeholder="Password" className="px-3 py-2 border rounded-lg" required />
          <input name="confirmPassword" type="password" onChange={handleChange} placeholder="Confirm password" className="px-3 py-2 border rounded-lg" required />
          <div className="sm:col-span-2 mt-2">
            <button disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">
              {loading ? "Creating..." : "Register & Get OTP"}
            </button>
          </div>
        </form>

        {message && <div className="mt-4 text-center text-sm text-red-600">{message}</div>}

        {showOtpModal && (
          <OtpModal
            visible={showOtpModal}
            serverOtp={otpFromServer}
            emailOrPhone={form.email || form.phone}
            onClose={() => {
              setShowOtpModal(false);
              // After verification, route to login page (or auto-login if you prefer)
              navigate("/login");
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
