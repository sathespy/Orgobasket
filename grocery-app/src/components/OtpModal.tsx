import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axiosInstance from "@/Service/axiosInstance";

type Props = {
  visible: boolean;
  serverOtp: string | null;
  emailOrPhone?: string;
  onClose: () => void;
};

export default function OtpModal({ visible, serverOtp, emailOrPhone, onClose }: Props) {
  const [entered, setEntered] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    // optional: show server OTP as toast (demo only)
    if (serverOtp) {
      setMsg(`Demo OTP: ${serverOtp}`);
    }
  }, [serverOtp]);

  const verify = async () => {
    if (!entered.trim()) {
      setMsg("Enter the 6-digit OTP");
      return;
    }
    setVerifying(true);
    try {
      const res = await axiosInstance.post("/api/auth/verify-otp", { emailOrPhone, otp: entered });
      if (res.data.success) {
        setMsg("Verified ✅");
        setTimeout(() => onClose(), 900);
      } else {
        setMsg(res.data.message || "Invalid OTP");
      }
    } catch (err: any) {
      setMsg("Verification failed: " + (err.response?.data?.message || err.message));
    } finally {
      setVerifying(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <motion.div
        initial={{ y: 20, opacity: 0, rotateX: 6 }}
        animate={{ y: 0, opacity: 1, rotateX: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl border"
      >
        <h3 className="text-lg font-semibold mb-2">OTP Verification</h3>
        <p className="text-sm text-muted-foreground mb-4">Enter the 6-digit code sent to {emailOrPhone || "your contact"}</p>

        <div className="flex gap-2 mb-3">
          <input
            value={entered}
            onChange={(e) => setEntered(e.target.value)}
            placeholder="Enter OTP"
            className="flex-1 border px-3 py-2 rounded-lg"
            maxLength={6}
            inputMode="numeric"
          />
          <button onClick={verify} disabled={verifying} className="px-4 py-2 rounded-lg bg-emerald-600 text-white">
            {verifying ? "Checking..." : "Verify"}
          </button>
        </div>

        {msg && <div className="text-sm text-center text-gray-700 mb-2">{msg}</div>}

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="text-sm text-gray-500 px-3 py-1">Close</button>
        </div>
      </motion.div>
    </div>
  );
}
