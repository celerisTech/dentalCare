"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import useAuthStore from "../store/authStore";
import Header from "../components/Header";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [otpInputs, setOtpInputs] = useState(["", "", "", ""]);
  const otpRefs = useRef([]);
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  // Initialize OTP refs
  useEffect(() => {
    otpRefs.current = otpRefs.current.slice(0, 4); // only 4 input refs
  }, []);

  // OTP Auto-fill handling
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtpInputs = [...otpInputs];
    newOtpInputs[index] = value;
    setOtpInputs(newOtpInputs);

    // Auto-focus next input for 4 digits
    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }

    // Update otp state
    const otpValue = newOtpInputs.join("");
    setOtp(otpValue);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpInputs[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4); // max 4 digits
    if (/^\d+$/.test(pastedData)) {
      const pastedArray = pastedData.split("");
      const newOtpInputs = [...otpInputs];
      pastedArray.forEach((digit, index) => {
        if (index < 4) newOtpInputs[index] = digit; // fill only 4 inputs
      });
      setOtpInputs(newOtpInputs);
      setOtp(newOtpInputs.join(""));

      // Focus the next empty input or last input
      const nextIndex = Math.min(pastedData.length, 3);
      otpRefs.current[nextIndex]?.focus();

      toast.success("OTP pasted!");
    }
  };

  // Step 1️⃣: Check phone in DB, then send OTP via MSG91
  const handleSendOtp = async () => {
    if (!phone.trim()) return toast.error("Please enter your phone number");
    if (phone.trim().length !== 10)
      return toast.error("Phone number must be 10 digits");

    try {
      setLoading(true);
      // 1. Check if phone exists
      const checkRes = await axios.post("/api/users/login", {
        phone: phone.trim(),
      });

      if (checkRes.data.status === "notfound") {
        toast.error("Phone number not found. Please sign up first!");
        setTimeout(() => router.push("/signup"), 1500);
        return;
      }

      // 2. Send OTP via MSG91
      const otpRes = await axios.post("/api/users/send-otp", {
        mobile: phone.trim(),
      });

      if (otpRes.data.success) {
        toast.success("OTP sent successfully!");
        setStep(2);
      } else {
        toast.error(otpRes.data.error || "Failed to send OTP");
      }
    } catch (err) {
      console.error("OTP send error:", err);
      toast.error("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 2️⃣: Verify OTP using MSG91

  const handleVerifyOtp = async () => {
    if (otp.length !== 4) return toast.error("Please enter 4-digit OTP");

    try {
      setLoading(true);
      const res = await axios.post("/api/users/verify-otp", {
        mobile: phone.trim(),
        otp: otp.trim(),
      });

      if (res.data.success && res.data.otpVerified) {
        const user = res.data.user;
        if (!user) return toast.error("Login success but user missing");
        toast.success("Login successful");
        setUser(user);
        // navigate to dashboard
        router.push("/dashboard");
      } else {
        toast.error(res.data.error || "Invalid OTP");
      }
    } catch (err) {
      console.error("verify-otp error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      toast.error(err.response?.data?.error || "Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-[url('/bg1.JPG')] p-4">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#363636",
              color: "#fff",
            },
          }}
        />

        <div className="bg-white shadow-2xl rounded-3xl p-6 md:p-8 w-full max-w-md border border-blue-100">
          {/* Medical Branding */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z"
                />
              </svg>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              {step === 1 ? "Welcome Back" : "Verify Identity"}
            </h1>
            <p className="text-gray-600 mt-2 text-sm md:text-base">
              {step === 1
                ? "Access your medical dashboard"
                : "Enter verification code"}
            </p>
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-lg text-black placeholder-gray-400"
                />
              </div>

              <button
                onClick={handleSendOtp}
                disabled={loading || !phone.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-blue-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Sending OTP...
                  </span>
                ) : (
                  "Send OTP"
                )}
              </button>

              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-gray-600 text-sm">
                  First time here?{" "}
                  <button
                    onClick={() => router.push("/signup")}
                    className="text-blue-600 font-semibold hover:text-blue-700 underline transition-colors duration-200"
                  >
                    Create an account
                  </button>
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-gray-600 mb-2">Verification code sent to</p>
                <p className="font-semibold text-gray-800 text-lg">{phone}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                  Enter 4-digit OTP
                </label>
                <div
                  className="flex justify-center space-x-2 md:space-x-3"
                  onPaste={handlePaste}
                >
                  {otpInputs.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-12 md:w-14 md:h-14 text-center text-xl font-bold text-black border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200"
                      autoComplete="one-time-code"
                    />
                  ))}
                </div>
                <p className="text-center text-xs text-gray-500 mt-3">
                  Paste OTP or use WebOTP for auto-fill
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length !== 4}
                  className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-green-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Verifying...
                    </span>
                  ) : (
                    "Verify & Login"
                  )}
                </button>

                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-xl font-semibold hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Resend OTP
                </button>

                <button
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                    setOtpInputs(["", "", "", "", "", ""]);
                  }}
                  className="w-full text-gray-600 p-3 rounded-xl font-semibold hover:text-gray-800 transition-all duration-200 hover:bg-gray-50"
                >
                  ← Change Phone Number
                </button>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700 text-center">
              🔒 Your medical data is protected with enterprise-grade security
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
