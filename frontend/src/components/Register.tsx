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
     altPhone: "",
    password: "",
    confirmPassword: "",
  });
  const [otpFromServer, setOtpFromServer] = useState<string | null>(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  // ✅ Updated wallet API call (send amount as query param)
  const addWalletBonus = async (id: string) => {
    try {
      await axiosInstance.put(`/api/user/${id}/wallet?amount=100`);
      setShowWelcomeModal(true);
    } catch (err) {
      console.error("Error adding wallet bonus:", err);
    }
  };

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
      console.log("🔹 Registration API Response:", res.data);

      if (res.data.success) {
        const data = res.data.data;

        // ✅ Extract OTP and userId safely
        const otpValue = typeof data === "object" ? data.otp : data;
        const userIdValue = typeof data === "object" ? data.userId : null;

        setOtpFromServer(otpValue?.toString() || null);
        if (userIdValue) setUserId(userIdValue.toString());

        if (otpValue) {
          setShowOtpModal(true);
          setMessage("OTP sent successfully!");
        } else {
          setMessage("OTP not found in response.");
        }
      } else {
        setMessage(res.data.message || "Registration failed");
      }
    } catch (err: any) {
      setMessage(
        "Registration failed: " +
          (err.response?.data?.message || err.message)
      );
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
          <h2 className="text-2xl font-semibold">
            Create your Orgo Basket account
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Signup & verify with OTP to get the freshest produce
          </p>
        </div>

        <form onSubmit={submit} className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          <input name="name" onChange={handleChange} placeholder="Full name" className="px-3 py-2 border rounded-lg" required />
          <input name="dob" onChange={handleChange} placeholder="DOB (YYYY-MM-DD)" className="px-3 py-2 border rounded-lg" />
          <input name="email" onChange={handleChange} placeholder="Email" className="px-3 py-2 border rounded-lg" />
          <input name="phone" onChange={handleChange} placeholder="Phone" className="px-3 py-2 border rounded-lg" />
          <input
          name="altPhone"
          onChange={handleChange}
          placeholder="Alternate phone (optional)"
          className="px-3 py-2 border rounded-lg"
          />
          <input name="password" type="password" onChange={handleChange} placeholder="Password" className="px-3 py-2 border rounded-lg" required />
          <input name="confirmPassword" type="password" onChange={handleChange} placeholder="Confirm password" className="px-3 py-2 border rounded-lg" required />
          <div className="sm:col-span-2 mt-2">
            <button disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">
              {loading ? "Creating..." : "Register & Get OTP"}
            </button>
          </div>
        </form>

        {message && <div className="mt-4 text-center text-sm text-red-600">{message}</div>}

{/* ✅ OTP Modal */}
{showOtpModal && otpFromServer && (
  <OtpModal
    visible={showOtpModal}
    serverOtp={otpFromServer}
    emailOrPhone={form.email || form.phone}
    onClose={() => {
      setShowOtpModal(false);
      navigate("/login");
    }}
  onVerified={async () => {
  if (userId) {
    try {
      // 1️⃣ Add ₹100 wallet bonus
      await axiosInstance.put(`/api/user/${userId}/wallet?amount=100`);
      console.log("💰 Wallet bonus added successfully");

      // 2️⃣ Close OTP modal FIRST
      setShowOtpModal(false);

      // 3️⃣ Wait a short moment before showing welcome modal
      setTimeout(() => {
        setShowWelcomeModal(true);

        // 4️⃣ Keep it visible for 4 seconds, then redirect
        setTimeout(() => {
          setShowWelcomeModal(false);
          navigate("/login");
        }, 4000);
      }, 400); // short delay to allow OTP modal unmount

    } catch (err) {
      console.error("Error adding wallet bonus:", err);
    }
  }
}}
  />
)}
      </motion.div>

{/* ✅ Welcome Bonus Modal */}
{showWelcomeModal && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6 text-center"
    >
      <h3 className="text-xl font-semibold text-emerald-700">
        🎉 Welcome! You've got a surprise in your wallet!
      </h3>
      <p className="mt-3 text-gray-700">
        Hi <span className="font-medium">{form.name}</span>,
      </p>
      <p className="text-gray-700 mt-2">
        Welcome to your OrgoBasket account! We're excited to have you join our community.
      </p>
      <p className="text-gray-700 mt-2">
        To help you get started, we've added <b>₹100 Coins</b> to your in-app wallet — just for you!
      </p>
      <p className="text-gray-700 mt-2">
        Happy exploring!<br />— The OrgoBasket Team
      </p>
      <button
        onClick={() => {
          setShowWelcomeModal(false);
          navigate("/login");
        }}
        className="mt-5 w-full py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold"
      >
        Awesome, Thanks!
      </button>
    </motion.div>
  </div>
)}
    </div>
  );
}
