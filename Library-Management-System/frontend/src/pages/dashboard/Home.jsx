import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Book, Users, LogOut, BookOpen, UserCheck,
  PlusCircle, Library, CheckCircle, UserPlus, LayoutDashboard
} from "lucide-react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * Admin Dashboard Home
 * The central hub for administrative tasks. Displays real-time library 
 * statistics and provides navigation to core management modules.
 */
export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState({ totalBooks: 0, issuedBooks: 0, totalUsers: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !user.token) {
      navigate("/login");
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/dashboard/stats?adminId=${user.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error("Stats Fetch Error:", error);
      toast.error("Dashboard stats load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const displayName = user?.name || "Administrator";
  const displayRole = user?.role || "Librarian";
  const displayInitial = displayName.charAt(0).toUpperCase();

  // Helper to check if a link is active
  const isActive = (path) => location.pathname === path;

  const NavItem = ({ to, icon: Icon, label }) => (
    <Link
      to={to}
      className={`flex items-center px-6 py-3 transition-all duration-200 ${isActive(to)
          ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
          : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
        }`}
    >
      <Icon className={`h-5 w-5 mr-3 ${isActive(to) ? "text-white" : "text-slate-400"}`} />
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans">

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white shadow-2xl flex flex-col fixed h-full z-20 border-r border-slate-100">
        <div className="p-8">
          <h1 className="text-2xl font-black text-blue-600 flex items-center gap-2 tracking-tighter">
            <BookOpen className="h-8 w-8 stroke-[3]" /> SmartLib
          </h1>
        </div>

        <nav className="flex-1 overflow-y-auto pt-4">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Overview" />

          <div className="mt-8 mb-2 px-6">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory Management</span>
          </div>
          <NavItem to="/add-book" icon={PlusCircle} label="Register Book" />
          <NavItem to="/books" icon={Library} label="Book Stock" />

          <div className="mt-8 mb-2 px-6">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Circulation Desk</span>
          </div>
          <NavItem to="/issue-book" icon={BookOpen} label="Issue Resource" />
          <NavItem to="/issued-books" icon={CheckCircle} label="Returns & Fines" />

          <div className="mt-8 mb-2 px-6">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Users & Students</span>
          </div>
          <NavItem to="/add-student" icon={UserPlus} label="Enroll Student" />
          <NavItem to="/students" icon={Users} label="Student Directory" />
        </nav>

        <div className="p-6 border-t border-slate-50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut className="h-5 w-5 mr-3" /> Terminate Session
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-10 overflow-y-auto">

        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Executive Overview</h2>
            <p className="text-slate-500 font-medium">Monitoring library activity for {user?.collegeName || "your institution"}.</p>
          </div>

          <div className="flex items-center gap-4 bg-white p-2 pr-6 rounded-full shadow-sm border border-slate-100">
            <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black shadow-blue-200 shadow-lg">
              {displayInitial}
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-800 leading-none">{displayName}</p>
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-tighter mt-1">{displayRole}</p>
            </div>
          </div>
        </header>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Total Books Card */}
          <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Inventory</p>
                <h3 className="text-4xl font-black text-slate-900 mt-2">{stats.totalBooks}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-medium">Registered resources</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Library className="h-7 w-7" />
              </div>
            </div>
          </div>

          {/* Issued Books Card */}
          <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Loans</p>
                <h3 className="text-4xl font-black text-slate-900 mt-2">{stats.issuedBooks}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-medium">Currently with students</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-2xl text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <BookOpen className="h-7 w-7" />
              </div>
            </div>
          </div>

          {/* Total Students Card */}
          <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Member Students</p>
                <h3 className="text-4xl font-black text-slate-900 mt-2">{stats.totalUsers}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-medium">Enrolled in SmartLib</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <UserCheck className="h-7 w-7" />
              </div>
            </div>
          </div>

        </div>

        {/* Quick Help Footer */}
        <footer className="mt-16 p-8 bg-slate-900 rounded-3xl text-white flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <h4 className="text-xl font-bold">System Integrity Check</h4>
            <p className="text-slate-400 text-sm mt-1">Automatic reminders for overdue books are sent daily at 09:00 AM.</p>
          </div>
          <div className="h-24 w-24 bg-white/5 absolute -right-4 -bottom-4 rounded-full"></div>
        </footer>
      </main>
    </div>
  );
}