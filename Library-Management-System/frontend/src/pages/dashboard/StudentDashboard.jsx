import React, { useEffect, useState } from "react";
import axios from "axios";
import { BookOpen, LogOut, Calendar, AlertCircle, User, Loader2, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * StudentDashboard Component
 * Provides students with a personal view of their borrowed resources.
 * Features real-time status tracking and overdue notifications.
 */
export default function StudentDashboard() {
    const navigate = useNavigate();
    const [myBooks, setMyBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        if (!user || !user.token) {
            toast.error("Unauthorized access. Please login.");
            navigate("/login");
            return;
        }
        fetchMyBooks();
    }, []);

    const fetchMyBooks = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:8080/api/borrow/my-books?userId=${user.id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setMyBooks(response.data);
        } catch (error) {
            console.error("Fetch Error:", error);
            toast.error("Could not sync your library records.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        toast.success("Successfully logged out");
        navigate("/login");
    };

    const isOverdue = (dateString) => {
        return new Date() > new Date(dateString);
    };

    const userInitial = user?.name?.charAt(0).toUpperCase() || "S";

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Navigation Bar */}
            <nav className="bg-slate-950 shadow-2xl p-4 md:px-12 flex justify-between items-center sticky top-0 z-50">
                <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2 tracking-tighter">
                    <BookOpen className="text-blue-500 stroke-[3]" /> SmartLib <span className="text-blue-500 hidden md:inline">| Student Panel</span>
                </h1>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-sm font-bold text-white">{user?.name}</span>
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">ID: #{user?.id}</span>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black border-2 border-slate-800 shadow-lg">
                        {userInitial}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Logout"
                    >
                        <LogOut size={22} />
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto p-6 md:p-12">
                <header className="mb-10">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Your Circulation History</h2>
                    <p className="text-slate-500 mt-1 font-medium">Keep track of your borrowed assets and return dates.</p>
                </header>

                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="p-24 text-center flex flex-col items-center gap-4">
                            <Loader2 className="animate-spin text-blue-600" size={40} />
                            <p className="text-slate-500 font-medium tracking-wide">Retrieving your library records...</p>
                        </div>
                    ) : myBooks.length === 0 ? (
                        <div className="p-24 text-center flex flex-col items-center gap-4">
                            <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                                <Info size={40} />
                            </div>
                            <p className="text-slate-500 font-bold text-lg">No books currently issued to your account.</p>
                            <p className="text-sm text-slate-400">Visit the library to borrow resources.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Details</th>
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date Issued</th>
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Return</th>
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-50">
                                    {myBooks.map((item) => {
                                        const overdue = isOverdue(item.expectedReturnDate);
                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <div className="text-sm font-bold text-slate-900">{item.book.title}</div>
                                                    <div className="text-[10px] text-slate-400 font-mono mt-1">ISBN: {item.book.isbn}</div>
                                                </td>
                                                <td className="px-8 py-6 text-sm text-slate-500 font-medium">
                                                    {item.issueDate}
                                                </td>
                                                <td className={`px-8 py-6 text-sm font-black ${overdue ? 'text-rose-600' : 'text-blue-600'}`}>
                                                    {item.expectedReturnDate}
                                                </td>
                                                <td className="px-8 py-6">
                                                    {overdue ? (
                                                        <span className="bg-rose-100 text-rose-700 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase flex items-center w-fit gap-1.5 border border-rose-200 animate-pulse">
                                                            <AlertCircle size={14} /> Critical: Overdue
                                                        </span>
                                                    ) : (
                                                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase flex items-center w-fit gap-1.5 border border-emerald-200">
                                                            <Calendar size={14} /> Healthy: In Progress
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Footer Information */}
                <div className="mt-8 bg-blue-50 p-6 rounded-2xl flex items-start gap-4 border border-blue-100">
                    <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg">
                        <Info size={20} />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-blue-900 uppercase tracking-tighter">Student Guidelines</h4>
                        <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                            Please return your books on or before the due date to avoid late fees (₹5.00/day).
                            Automated reminders are sent 24 hours prior to the expiration of the loan period.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}