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

  const handleSignOut = () => {
    clearUser();
    router.push("/login");
  };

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
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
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

        <div className="mt-12 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-3xl border border-slate-100 bg-white/70 p-8 shadow-xl shadow-indigo-100/30 backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">Next Steps</h2>
            <p className="mt-2 text-sm text-slate-500">
              Stay ahead with these personalized recommendations curated by your dental care team.
            </p>
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-5 py-4">
                <p className="text-sm font-medium text-slate-700">Whitening touch-up recommended</p>
                <p className="mt-1 text-xs text-slate-500">Based on your last visit, schedule a follow-up within 30 days.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-5 py-4">
                <p className="text-sm font-medium text-slate-700">Insurance claim in review</p>
                <p className="mt-1 text-xs text-slate-500">We&apos;ll notify you once the insurer confirms the reimbursement.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-5 py-4">
                <p className="text-sm font-medium text-slate-700">Preventive care tips</p>
                <p className="mt-1 text-xs text-slate-500">Read our curated guide to maintain gum health between visits.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white/80 p-8 shadow-lg shadow-indigo-100/30 backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
            <p className="mt-2 text-sm text-slate-500">Access essential tools tailored for {roleLabel.toLowerCase()}s.</p>
            <div className="mt-6 space-y-4">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4 text-left text-sm text-slate-600 transition-all hover:border-indigo-200 hover:bg-indigo-50/80 hover:text-indigo-700"
                >
                  <div className="mt-1 rounded-xl bg-indigo-500/10 p-3 text-indigo-600">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{action.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{action.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
