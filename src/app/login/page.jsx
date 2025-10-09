"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import Header from "../components/Header";
import useAuthStore from "../store/authStore";
import { useRouter } from "next/navigation";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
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

    startTransition(async () => {
      try {
        const response = await fetch("/api/user/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            identifier: formData.identifier.trim(),
            password: formData.password,
          }),
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Failed to sign in");
        }

        setUser(data?.user ?? null);
        setSuccess(data?.message || "Login successful! Redirecting...");
        setFormData({ identifier: "", password: "" });
        router.push("/dashboard");

      } catch (err) {
        setError(err.message || "Something went wrong during login");
      }
    });
  };
  return (
    <div>
      <Header />
      <div className="relative min-h-screen overflow-hidden bg-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(56,189,248,0.25), transparent 45%), " +
              "radial-gradient(circle at 80% 0%, rgba(99,102,241,0.3), transparent 40%), " +
              "radial-gradient(circle at 50% 80%, rgba(236,72,153,0.2), transparent 45%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[url('https://images.pexels.com/photos/305566/pexels-photo-305566.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')] bg-cover bg-center opacity-10" />
        <div className="pointer-events-none absolute inset-0 bg-white" />

        <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-16">
          <div className="w-full max-w-5xl grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_40px_80px_rgba(15,23,42,0.65)] lg:grid-cols-2">
            <div className="hidden flex-col justify-between bg-gradient-to-br from-slate-900/70 via-blue-900/60 to-cyan-500/30 p-12 text-white lg:flex">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm uppercase tracking-[0.35em] text-cyan-100">
                  <Sparkles className="h-4 w-4" /> Elite Access
                </span>
                <h2 className="mt-8 text-4xl font-semibold leading-tight">
                  Welcome back to concierge dental care.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-100/90">
                  Sign in to manage your appointments, track tailored treatment plans, and stay in sync with our specialists.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">Premium Assurance</h3>
                    <p className="text-sm text-slate-100/80">
                      Secure records with end-to-end protection and verified practitioners.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">Tailored Experience</h3>
                    <p className="text-sm text-slate-100/80">
                      Personalized reminders, concierge scheduling, and curated care insights.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden bg-white/95 px-8 py-10 lg:px-12 lg:py-14">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-white/70 to-white/30" />
              <div className="mx-auto max-w-md">
                <div className="text-center">
                  <h1 className="text-3xl font-semibold text-slate-900">Sign in to continue</h1>
                  <p className="mt-3 text-sm text-slate-500">
                    Access your premium dental concierge dashboard.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-black" htmlFor="identifier">
                      Email Address or Mobile Number
                    </label>
                    <input
                      id="identifier"
                      name="identifier"
                      type="text"
                      value={formData.identifier}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-black"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-black" htmlFor="password">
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
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Use the secure password created during signup.
                    </p>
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
                    className="w-full rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 py-3 font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isPending ? "Signing in..." : "Log In"}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                  Don&apos;t have an account?{" "}
                  <Link href="/signup" className="font-semibold text-blue-600 hover:text-blue-700">
                    Create one now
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

export default LoginPage;
