
"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { 
  UserPlus, 
  User, 
  Mail, 
  Phone, 
  Shield, 
  CheckCircle,
  Loader2 
} from "lucide-react";

export default function PatientsPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "patient",
    doctor_id: "",
    is_active: true,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add user");

      toast.success("User added successfully!");
      setForm({
        full_name: "",
        email: "",
        phone: "",
        role: "patient",
        doctor_id: "",
        is_active: true,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleColors = {
    admin: "bg-purple-100 text-purple-800 border-purple-200",
    receptionist: "bg-blue-100 text-blue-800 border-blue-200",
    doctor: "bg-green-100 text-green-800 border-green-200",
    patient: "bg-orange-100 text-orange-800 border-orange-200",
  };

  const roleIcons = {
    admin: <Shield className="h-4 w-4" />,
    receptionist: <User className="h-4 w-4" />,
    doctor: <User className="h-4 w-4" />,
    patient: <User className="h-4 w-4" />,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg mb-4">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Add New User
          </h1>
          <p className="text-slate-600 max-w-md mx-auto">
            Create new user accounts with different roles and permissions in the system
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/50 shadow-xl shadow-blue-100/50 overflow-hidden">
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  <User className="h-4 w-4 text-blue-500" />
                  Full Name
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-slate-400"
                  placeholder="Enter full name"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  <Mail className="h-4 w-4 text-blue-500" />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-slate-400"
                  placeholder="Enter email address"
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  <Phone className="h-4 w-4 text-blue-500" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-slate-400"
                  placeholder="Enter phone number"
                  required
                />
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  <Shield className="h-4 w-4 text-blue-500" />
                  User Role
                </label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {Object.entries(roleColors).map(([roleKey, colorClass]) => (
                    <label
                      key={roleKey}
                      className={`relative flex flex-col items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        form.role === roleKey
                          ? `${colorClass} border-current scale-105 shadow-md`
                          : "border-slate-200 text-black hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={roleKey}
                        checked={form.role === roleKey}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-2">
                        {roleIcons[roleKey]}
                        <span className="text-sm font-medium capitalize">
                          {roleKey}
                        </span>
                      </div>
                      {form.role === roleKey && (
                        <CheckCircle className="h-4 w-4 absolute -top-1 -right-1 text-current" />
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Account Status</p>
                    <p className="text-sm text-slate-600">
                      {form.is_active ? "Active user account" : "Inactive user account"}
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Adding User...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" />
                    Add New User
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer */}
      
        </div>

        {/* Quick Stats */}
      
      </div>
    </div>
  );
}
