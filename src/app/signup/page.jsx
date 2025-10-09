"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck, Sparkles, Users } from "lucide-react";
import Header from "../components/Header";
import { useRouter } from "next/navigation";

const SignupPage = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/user/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            password: formData.password,
          }),
        });

        if (!response.ok) {
          const { message } = await response.json();
          throw new Error(message || "Failed to create account");
        }

        setSuccess("Account created successfully! You can now log in.");
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: "",
        });
        router.push('/login')
      } catch (err) {
        setError(err.message || "Something went wrong during signup");
      }
    });
  };

  return (
    <div>
      <Header />
      <div className="relative min-h-screen overflow-hidden bg-white-50">
        <div className="pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-white" />
        <div className="pointer-events-none absolute inset-0 bg-white/5" />

        <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-16">
          <div className="w-full max-w-5xl grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_40px_80px_rgba(15,23,42,0.6)] lg:grid-cols-2">
            <div className="hidden flex-col justify-between bg-gradient-to-br from-cyan-500/20 via-slate-900/60 to-indigo-500/30 p-12 text-white lg:flex">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm uppercase tracking-[0.35em] text-cyan-100">
                  <Sparkles className="h-4 w-4" /> Premium Care
                </span>
                <h2 className="mt-8 text-4xl font-semibold leading-tight">
                  Experience elite dental care tailored for you.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-100/90">
                  Sign up to access exclusive patient services, manage your
                  visits effortlessly, and receive personalised wellness
                  insights from our specialists.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">Trusted Expertise</h3>
                    <p className="text-sm text-slate-100/80">
                      Board-certified specialists with advanced clinical
                      experience.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">Concierge Support</h3>
                    <p className="text-sm text-slate-100/80">
                      Dedicated coordinators to personalise every step of your
                      visit.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden bg-white/95 px-8 py-10 lg:px-12 lg:py-14">
              <div className="absolute inset-0 -z-10 bg-white" />
              <div className="mx-auto max-w-md">
                <div className="text-center">
                  <h1 className="text-3xl font-semibold text-slate-900">
                    Create your account
                  </h1>
                  <p className="mt-3 text-sm text-slate-500">
                    Join the Gobi Dental premium experience tailored to your
                    lifestyle.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div className="flex flex-col gap-4 md:flex-row">
                    <div className="flex-1">
                      <label
                        className="mb-1 block text-sm font-medium text-black"
                        htmlFor="firstName"
                      >
                        First Name
                      </label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                        placeholder="First Name"
                      />
                    </div>
                    <div className="flex-1">
                      <label
                        className="mb-1 block text-sm font-medium text-black"
                        htmlFor="lastName"
                      >
                        Last Name
                      </label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                        placeholder="Last Name"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className="mb-1 block text-sm font-medium text-black"
                      htmlFor="email"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label
                      className="mb-1 block text-sm font-medium text-black"
                      htmlFor="phone"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      pattern="^[0-9]{10,15}$"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                      placeholder="Enter your mobile number"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Include country code if outside India.
                    </p>
                  </div>

                  <div className="flex flex-col gap-4 md:flex-row">
                    <div className="flex-1">
                      <label
                        className="mb-1 block text-sm font-medium text-black"
                        htmlFor="password"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={handleChange}
                          required
                          minLength={8}
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                          placeholder="Create a strong password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Use at least 8 characters with a mix of letters and
                        numbers.
                      </p>
                    </div>
                    <div className="flex-1">
                      <label
                        className="mb-1 block text-sm font-medium text-black"
                        htmlFor="confirmPassword"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          minLength={8}
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                          placeholder="Re-enter password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-600">
                      {error}
                    </p>
                  )}
                  {success && (
                    <p className="rounded-lg border border-green-100 bg-green-50 px-4 py-2 text-sm text-green-600">
                      {success}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 py-3 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:from-cyan-400 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isPending ? "Creating account..." : "Join the experience"}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Log in here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
