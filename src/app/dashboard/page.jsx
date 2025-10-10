"use client";

import { useEffect, useMemo, useState } from "react";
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

function parseDate(val) {
  if (!val) return null;
  const normalized = typeof val === "string" ? val.replace(" ", "T") : val;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}


export default function DashboardPage() {
  const { user, clearUser, isHydrated } = useAuthStore((state) => ({
    user: state.user,
    clearUser: state.clearUser,
    isHydrated: state.isHydrated,
  }));
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const loggedIn = Boolean(user);
  const role = user?.role ?? null;
  const doctorId = user?.doctorId ?? null;

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!loggedIn) {
      router.replace("/login");
    }
  }, [isHydrated, loggedIn, router]);

  // Load appointments for stats (for doctor: try to scope by doctorId if available)
  useEffect(() => {
    let canceled = false;
    async function load() {
      if (!isHydrated || !loggedIn) {
        setAppointments([]);
        setStatsError("");
        setStatsLoading(false);
        return;
      }
      try {
        setStatsLoading(true);
        setStatsError("");
        const params = new URLSearchParams();
        if (role === "doctor" && doctorId) {
          params.set("doctorId", String(doctorId));
        }
        const qs = params.toString();
        const res = await fetch(`/api/appointments${qs ? `?${qs}` : ""}`);
        if (!res.ok) throw new Error(`Failed to load stats: ${res.status}`);
        const data = await res.json();
        if (canceled) return;
        setAppointments(Array.isArray(data?.appointments) ? data.appointments : []);
      } catch (e) {
        if (canceled) return;
        setStatsError(e.message || "Failed to load stats");
        setAppointments([]);
      } finally {
        if (canceled) return;
        setStatsLoading(false);
      }
    }
    if (isHydrated) {
      load();
    }
    return () => {
      canceled = true;
    };
  }, [isHydrated, loggedIn, role, doctorId]);

  const { totalCount, todayCount, upcomingCount } = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    let total = 0;
    let today = 0;
    let upcoming = 0;

    for (const a of appointments) {
      total += 1;
      const d = parseDate(a.appointmentStart);
      if (!d) continue;
      if (d >= startOfToday && d < startOfTomorrow) {
        today += 1;
      }
      if (String(a.status).toLowerCase() === "scheduled" && d >= startOfToday) {
        upcoming += 1;
      }
    }

    return { totalCount: total, todayCount: today, upcomingCount: upcoming };
  }, [appointments]);

  const overviewCards = useMemo(
    () => [
      {
        title: "Total Bookings",
        value: String(totalCount),
        change: "All time",
        icon: ClipboardList,
        accent: "from-cyan-500/15 to-cyan-500/5",
      },
      {
        title: "Today Bookings",
        value: String(todayCount),
        change: "Today",
        icon: CalendarCheck,
        accent: "from-violet-500/15 to-violet-500/5",
      },
      {
        title: "Upcoming Bookings",
        value: String(upcomingCount),
        change: "Scheduled",
        icon: Smile,
        accent: "from-amber-500/15 to-amber-500/5",
      },
    ],
    [totalCount, todayCount, upcomingCount]
  );

  const displayName = user?.fullName?.trim() || "Valued Member";
  const roleLabel = role ? role.charAt(0).toUpperCase() + role.slice(1) : "Patient";

  if (!isHydrated) {
    return null;
  }

  if (!loggedIn) {
    return null;
  }


  return (
    <div>
        <Header />
        <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="mt-6 text-3xl font-semibold text-slate-900">{displayName}</h1>
            <p className="mt-2 text-sm text-slate-500">
              You&apos;re signed in as <span className="font-medium text-slate-700">{roleLabel}</span>. Here&apos;s a quick overview of your dental care journey today.
            </p>
          </div>
        </div>

        {(role === "admin" || role === "doctor") && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {overviewCards.map((card) => (
              <div
                key={card.title}
                className={`relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br ${card.accent} p-6 shadow-lg shadow-slate-900/5 backdrop-blur`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-slate-400">{card.title}</p>
                    <p className="mt-4 text-3xl font-semibold text-slate-900">{statsLoading ? "—" : card.value}</p>
                    <p className="mt-2 text-xs font-medium text-slate-500">{card.change}</p>
                  </div>
                  <div className="rounded-2xl bg-white/70 p-3 text-slate-700 shadow-sm">
                    <card.icon className="h-6 w-6" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <AppointmentsPage />
      </div>
    </div>
    </div>
  );
}
