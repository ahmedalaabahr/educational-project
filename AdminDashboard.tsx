// src/pages/admin/AdminDashboard.tsx
// Academic Hub – Admin Dashboard Overview
// Stack: React + TypeScript + Tailwind CSS + Recharts

import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid
} from "recharts";

// ── Types ──────────────────────────────────────────────────────────────────────
interface AnalyticsData {
  totalStudents: number;
  totalContribs: number;
  totalCourses: number;
  pendingReviews: number;
  totalResources: number;
  topDownloaded: { id: string; title: string; totalDownloads: number; courseName: string }[];
  topContributors: { userId: string; userName: string; uploadsCount: number }[];
}

interface PendingResource {
  id: string;
  title: string;
  type: string;
  courseName: string;
  courseCode: string;
  uploadedBy: string;
  createdAt: string;
}

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isBanned: boolean;
  createdAt: string;
  uploadCount: number;
}

// ── Mock data (replace with real API calls) ───────────────────────────────────
const MOCK_ANALYTICS: AnalyticsData = {
  totalStudents: 1284,
  totalContribs: 37,
  totalCourses: 24,
  pendingReviews: 8,
  totalResources: 342,
  topDownloaded: [
    { id: "1", title: "DSA Complete Notes", totalDownloads: 891, courseName: "Data Structures" },
    { id: "2", title: "OS Process Scheduling", totalDownloads: 754, courseName: "Operating Systems" },
    { id: "3", title: "Crypto Cheat Sheet", totalDownloads: 612, courseName: "Cyber Security" },
    { id: "4", title: "Digital Logic Summary", totalDownloads: 501, courseName: "Digital Logic" },
    { id: "5", title: "DB Normalization Guide", totalDownloads: 433, courseName: "Database Systems" },
  ],
  topContributors: [
    { userId: "1", userName: "Ahmed Khalil", uploadsCount: 23 },
    { userId: "2", userName: "Sara Nour", uploadsCount: 18 },
    { userId: "3", userName: "Omar Tarek", uploadsCount: 15 },
    { userId: "4", userName: "Rania Fathi", uploadsCount: 11 },
    { userId: "5", userName: "Karim Saad", uploadsCount: 9 },
  ],
};

const MOCK_PENDING: PendingResource[] = [
  { id: "1", title: "Networks Lecture 5 Summary", type: "PDF", courseName: "Computer Networks", courseCode: "CS305", uploadedBy: "Ahmed Khalil", createdAt: "2025-06-10T08:30:00Z" },
  { id: "2", title: "Sorting Algorithms Playlist", type: "VideoLink", courseName: "Data Structures", courseCode: "CS201", uploadedBy: "Sara Nour", createdAt: "2025-06-09T14:15:00Z" },
  { id: "3", title: "Cyber Security Lab Manual", type: "PDF", courseName: "Cyber Security", courseCode: "CS401", uploadedBy: "Omar Tarek", createdAt: "2025-06-08T20:00:00Z" },
];

const MOCK_USERS: UserRow[] = [
  { id: "1", fullName: "Ahmed Khalil", email: "ahmed@uni.edu", role: "Contributor", isBanned: false, createdAt: "2024-09-01", uploadCount: 23 },
  { id: "2", fullName: "Sara Nour", email: "sara@uni.edu", role: "Contributor", isBanned: false, createdAt: "2024-09-03", uploadCount: 18 },
  { id: "3", fullName: "Youssef Ali", email: "youssef@uni.edu", role: "Student", isBanned: false, createdAt: "2024-09-15", uploadCount: 0 },
  { id: "4", fullName: "Mona Hassan", email: "mona@uni.edu", role: "Student", isBanned: true, createdAt: "2024-10-01", uploadCount: 0 },
  { id: "5", fullName: "Karim Saad", email: "karim@uni.edu", role: "Contributor", isBanned: false, createdAt: "2024-11-12", uploadCount: 9 },
];

const ENROLLMENT_TREND = [
  { month: "Jan", students: 820 },
  { month: "Feb", students: 934 },
  { month: "Mar", students: 1001 },
  { month: "Apr", students: 1087 },
  { month: "May", students: 1203 },
  { month: "Jun", students: 1284 },
];

// ── Utility ───────────────────────────────────────────────────────────────────
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  label, value, icon, accent, delta,
}: {
  label: string; value: string | number; icon: string; accent: string; delta?: string;
}) {
  return (
    <div className={`stat-card border border-zinc-800 bg-zinc-900 rounded-xl p-5 flex flex-col gap-3 hover:border-${accent}-500/60 transition-colors`}>
      <div className="flex items-center justify-between">
        <span className="text-zinc-400 text-sm font-medium tracking-wide uppercase">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className={`text-3xl font-bold text-${accent}-400 font-mono`}>{value}</div>
      {delta && <div className="text-xs text-emerald-400">{delta}</div>}
    </div>
  );
}

function Badge({ role }: { role: string }) {
  const map: Record<string, string> = {
    Admin: "bg-purple-900 text-purple-300 border-purple-700",
    Contributor: "bg-cyan-900 text-cyan-300 border-cyan-700",
    Student: "bg-zinc-800 text-zinc-300 border-zinc-600",
  };
  return (
    <span className={`px-2 py-0.5 rounded-md text-xs font-semibold border ${map[role] ?? map.Student}`}>
      {role}
    </span>
  );
}

type Tab = "overview" | "pending" | "users" | "comments";

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [analytics] = useState<AnalyticsData>(MOCK_ANALYTICS);
  const [pending, setPending] = useState<PendingResource[]>(MOCK_PENDING);
  const [users, setUsers] = useState<UserRow[]>(MOCK_USERS);
  const [searchUser, setSearchUser] = useState("");
  const [loading, setLoading] = useState(false);

  // Simulate loading
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, [tab]);

  const handleApprove = (id: string) => {
    setPending(p => p.filter(r => r.id !== id));
  };
  const handleReject = (id: string) => {
    setPending(p => p.filter(r => r.id !== id));
  };
  const handleToggleBan = (id: string) => {
    setUsers(us => us.map(u => u.id === id ? { ...u, isBanned: !u.isBanned } : u));
  };
  const handleRoleChange = (id: string, newRole: string) => {
    setUsers(us => us.map(u => u.id === id ? { ...u, role: newRole } : u));
  };

  const filteredUsers = users.filter(u =>
    u.fullName.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUser.toLowerCase())
  );

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "pending", label: `Pending Review ${pending.length > 0 ? `(${pending.length})` : ""}`, icon: "📋" },
    { id: "users", label: "Users", icon: "👥" },
    { id: "comments", label: "Comments", icon: "💬" },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans">
      {/* ── Top Header ── */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-black">
              AH
            </div>
            <div>
              <h1 className="text-base font-bold text-zinc-100">Academic Hub</h1>
              <p className="text-xs text-zinc-500">Admin Control Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pending.length > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1.5 rounded-lg text-xs font-medium">
                <span>⚠</span>
                <span>{pending.length} items need review</span>
              </div>
            )}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-xs font-bold">
              AD
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* ── Page Title ── */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-zinc-100">Dashboard</h2>
          <p className="text-zinc-500 text-sm mt-1">Manage courses, users, content, and platform activity.</p>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1 w-fit mb-8">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                tab === t.id
                  ? "bg-zinc-700 text-zinc-100 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* ── Loading Skeletons ── */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-xl bg-zinc-800/60" />
            ))}
          </div>
        )}

        {/* ── OVERVIEW TAB ── */}
        {!loading && tab === "overview" && (
          <div className="space-y-8">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Students" value={analytics.totalStudents.toLocaleString()} icon="🎓" accent="cyan" delta="+81 this month" />
              <StatCard label="Contributors" value={analytics.totalContribs} icon="✍️" accent="purple" />
              <StatCard label="Active Courses" value={analytics.totalCourses} icon="📚" accent="emerald" />
              <StatCard label="Pending Review" value={analytics.pendingReviews} icon="⏳" accent="amber" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Enrollment Trend */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-zinc-300 mb-1">Student Enrollment Trend</h3>
                <p className="text-xs text-zinc-500 mb-5">Last 6 months</p>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={ENROLLMENT_TREND}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: "#a1a1aa" }}
                      itemStyle={{ color: "#22d3ee" }}
                    />
                    <Line type="monotone" dataKey="students" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: "#22d3ee", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Top Downloads */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-zinc-300 mb-1">Most Downloaded PDFs</h3>
                <p className="text-xs text-zinc-500 mb-5">All time</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={analytics.topDownloaded} layout="vertical">
                    <XAxis type="number" tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="title" tick={{ fill: "#a1a1aa", fontSize: 10 }} width={130} axisLine={false} tickLine={false}
                      tickFormatter={v => v.length > 18 ? v.slice(0, 18) + "…" : v} />
                    <Tooltip
                      contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: "#a1a1aa" }}
                      itemStyle={{ color: "#a78bfa" }}
                    />
                    <Bar dataKey="totalDownloads" fill="#7c3aed" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Contributors */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-zinc-300 mb-5">Top Contributors</h3>
              <div className="space-y-3">
                {analytics.topContributors.map((c, idx) => (
                  <div key={c.userId} className="flex items-center gap-4">
                    <span className="text-xs font-mono text-zinc-600 w-5">{idx + 1}</span>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-700 to-purple-700 flex items-center justify-center text-xs font-bold shrink-0">
                      {c.userName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 font-medium truncate">{c.userName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 rounded-full bg-zinc-800 w-24 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                          style={{ width: `${(c.uploadsCount / analytics.topContributors[0].uploadsCount) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-zinc-400 w-8 text-right">{c.uploadsCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── PENDING REVIEW TAB ── */}
        {!loading && tab === "pending" && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Content Review Queue</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Approve or reject uploads before they go live</p>
              </div>
              <span className="text-xs bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-lg font-medium">
                {pending.length} pending
              </span>
            </div>

            {pending.length === 0 ? (
              <div className="px-6 py-16 text-center text-zinc-600">
                <div className="text-4xl mb-3">✅</div>
                <p className="font-medium">All caught up — no items pending review.</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-800">
                {pending.map(res => (
                  <div key={res.id} className="px-6 py-5 flex items-start gap-4 hover:bg-zinc-800/40 transition-colors">
                    <div className={`mt-1 w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0 ${
                      res.type === "PDF"
                        ? "bg-red-500/10 border border-red-500/30"
                        : "bg-cyan-500/10 border border-cyan-500/30"
                    }`}>
                      {res.type === "PDF" ? "📄" : "🎬"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-100">{res.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-zinc-500">{res.courseCode} – {res.courseName}</span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-xs text-zinc-500">by {res.uploadedBy}</span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-xs text-zinc-600">{fmtDate(res.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                        res.type === "PDF"
                          ? "bg-red-950/50 text-red-400 border-red-800"
                          : "bg-cyan-950/50 text-cyan-400 border-cyan-800"
                      }`}>
                        {res.type}
                      </span>
                      <button
                        onClick={() => handleApprove(res.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(res.id)}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-red-900/50 border border-zinc-700 hover:border-red-700 text-zinc-300 hover:text-red-400 text-xs font-semibold rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── USERS TAB ── */}
        {!loading && tab === "users" && (
          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">User Management</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Manage roles and access for all registered users</p>
                </div>
                <input
                  type="search"
                  placeholder="Search by name or email…"
                  value={searchUser}
                  onChange={e => setSearchUser(e.target.value)}
                  className="bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 w-64"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-zinc-500 uppercase tracking-wide border-b border-zinc-800">
                      <th className="px-6 py-3 font-medium">User</th>
                      <th className="px-6 py-3 font-medium">Role</th>
                      <th className="px-6 py-3 font-medium">Uploads</th>
                      <th className="px-6 py-3 font-medium">Joined</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-700 flex items-center justify-center text-xs font-bold shrink-0">
                              {user.fullName[0]}
                            </div>
                            <div>
                              <p className="font-medium text-zinc-200">{user.fullName}</p>
                              <p className="text-xs text-zinc-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={user.role}
                            onChange={e => handleRoleChange(user.id, e.target.value)}
                            className="bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
                          >
                            <option value="Student">Student</option>
                            <option value="Contributor">Contributor</option>
                            <option value="Admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 font-mono text-zinc-400">{user.uploadCount}</td>
                        <td className="px-6 py-4 text-zinc-500 text-xs">{fmtDate(user.createdAt)}</td>
                        <td className="px-6 py-4">
                          {user.isBanned ? (
                            <span className="px-2 py-0.5 bg-red-950/60 text-red-400 border border-red-800 rounded text-xs font-medium">Banned</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-950/60 text-emerald-400 border border-emerald-800 rounded text-xs font-medium">Active</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleToggleBan(user.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              user.isBanned
                                ? "bg-zinc-800 hover:bg-emerald-900/50 text-zinc-300 hover:text-emerald-400 border border-zinc-700 hover:border-emerald-700"
                                : "bg-zinc-800 hover:bg-red-900/50 text-zinc-300 hover:text-red-400 border border-zinc-700 hover:border-red-700"
                            }`}
                          >
                            {user.isBanned ? "Unban" : "Ban"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── COMMENTS TAB ── */}
        {!loading && tab === "comments" && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-200">Comment Moderation</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Review and remove inappropriate comments across all resources</p>
            </div>
            <div className="px-6 py-16 text-center text-zinc-600">
              <div className="text-4xl mb-3">💬</div>
              <p className="font-medium">Connect to backend API to load live comments.</p>
              <p className="text-xs mt-1">GET /api/admin/comments</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
