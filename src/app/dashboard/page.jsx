"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Smile,
  FileText,
  MessageCircle,
  LogOut,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import Header from "../components/Header";
import AppointmentsPage from "../appointments/page";

const overviewCards = [
  {
    title: "Upcoming Visits",
    value: "3",
    change: "+1 this week",
    icon: CalendarCheck,
    accent: "from-cyan-500/15 to-cyan-500/5",
  },
  {
    title: "Treatment Plans",
    value: "2 active",
    change: "Updated yesterday",
    icon: ClipboardList,
    accent: "from-violet-500/15 to-violet-500/5",
  },
  {
    title: "Balance",
    value: "₹2,450",
    change: "Due in 5 days",
    icon: CreditCard,
    accent: "from-amber-500/15 to-amber-500/5",
  },
];

const quickActions = [
  {
    title: "Book Appointment",
    description: "Reserve your next visit in seconds.",
    icon: CalendarCheck,
    href: "/appointments",
  },
  {
    title: "View Treatment Notes",
    description: "Track procedures, prescriptions, and outcomes.",
    icon: FileText,
    href: "/records",
  },
  {
    title: "Message Care Team",
    description: "Chat with your dentist or support staff.",
    icon: MessageCircle,
    href: "/support",
  },
];

export default function DashboardPage() {
  const { user, clearUser } = useAuthStore((state) => ({
    user: state.user,
    clearUser: state.clearUser,
  }));
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  const displayName = user?.fullName?.trim() || "Valued Member";
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Patient";


  return (
    <div>
        <Header />
        <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-400 shadow-sm">
              <Smile className="h-4 w-4" /> Concierge Dashboard
            </span>
            <h1 className="mt-6 text-3xl font-semibold text-slate-900">Welcome back, {displayName}</h1>
            <p className="mt-2 text-sm text-slate-500">
              You&apos;re signed in as <span className="font-medium text-slate-700">{roleLabel}</span>. Here&apos;s a quick overview of your dental care journey today.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {overviewCards.map((card) => (
            <div
              key={card.title}
              className={`relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br ${card.accent} p-6 shadow-lg shadow-slate-900/5 backdrop-blur`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-400">{card.title}</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-900">{card.value}</p>
                  <p className="mt-2 text-xs font-medium text-slate-500">{card.change}</p>
                </div>
                <div className="rounded-2xl bg-white/70 p-3 text-slate-700 shadow-sm">
                  <card.icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <AppointmentsPage />
      </div>
    </div>
    </div>
  );
}
