import React, { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, BookOpen, RefreshCcw, Calendar, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * IssuedBooks Component
 * Acts as the 'Circulation Desk' for the Admin.
 * Handles book returns, overdue tracking, and automated fine calculation.
 */
export default function IssuedBooks() {
  const navigate = useNavigate();
  const [issuedList, setIssuedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));

  const FINE_PER_DAY = 5; // Configuration for late fees

  useEffect(() => {
    if (!user || !user.token) {
      toast.error("Session expired. Please login.");
      navigate("/login");
      return;
    }
    fetchIssuedBooks();
  }, []);

  const fetchIssuedBooks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/borrow/issued?adminId=${user.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setIssuedList(response.data);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("Records load nahi ho paye!");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (record) => {
    const today = new Date();
    const dueDate = new Date(record.expectedReturnDate);

    // Time difference in milliseconds to days
    const diffTime = today - dueDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let confirmMsg = `Return "${record.book.title}" issued to ${record.user.name}?`;

    if (diffDays > 0) {
      const fine = diffDays * FINE_PER_DAY;
      confirmMsg = `⚠️ OVERDUE WARNING!\n\nDays Late: ${diffDays}\nCalculated Fine: ₹${fine}\n\nHas the student paid the fine?`;
    }

    if (!window.confirm(confirmMsg)) return;

    try {
      await axios.post(`http://localhost:8080/api/borrow/return/${record.id}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      toast.success("Inventory updated. Book returned!");
      fetchIssuedBooks();
    } catch (error) {
      toast.error(error.response?.data || "Return process failed.");
    }
  };

  const isOverdue = (dateString) => {
    return new Date() > new Date(dateString);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <button
              onClick={() => navigate("/dashboard")}
              className="group flex items-center gap-2 text-slate-400 hover:text-white transition-all mb-2"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Back to Dashboard</span>
            </button>
            <h2 className="text-3xl font-black text-white tracking-tight">Circulation Desk</h2>
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          {loading ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-600" size={40} />
              <p className="text-slate-500 font-medium">Fetching circulation records...</p>
            </div>
          ) : issuedList.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                <BookOpen size={32} />
              </div>
              <p className="text-slate-500 font-medium text-lg">No active borrowings found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Resource Info</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Borrower</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Timeline</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Operations</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {issuedList.map((item) => {
                    const overdue = isOverdue(item.expectedReturnDate);
                    const isReturned = item.status === "RETURNED";

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Book Info */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-slate-900">{item.book.title}</div>
                          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">ISBN: {item.book.isbn}</div>
                        </td>

                        {/* Student Info */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-slate-800">{item.user.name}</div>
                          <div className="text-xs text-slate-500">{item.user.email}</div>
                        </td>

                        {/* Dates Info */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 text-[11px] font-medium">
                            <span className="text-slate-400">Issued: {item.issueDate}</span>
                            {isReturned ? (
                              <span className="text-slate-600 font-bold">Returned: {item.actualReturnDate}</span>
                            ) : (
                              <span className={overdue ? "text-rose-600 font-black" : "text-blue-600 font-black"}>
                                {overdue ? "OVERDUE: " : "DUE: "} {item.expectedReturnDate}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status Badges */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isReturned ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-500 border border-slate-200">
                              <CheckCircle size={12} /> Closed
                            </span>
                          ) : overdue ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                              <AlertCircle size={12} /> Overdue
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-700 border border-emerald-200">
                              <Calendar size={12} /> Active
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          {isReturned ? (
                            <span className="text-slate-300 text-xs italic">No actions pending</span>
                          ) : (
                            <button
                              onClick={() => handleReturn(item)}
                              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all shadow-sm active:scale-95
                                ${overdue
                                  ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-rose-200'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                            >
                              <RefreshCcw size={14} /> Process Return
                            </button>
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
      </div>
    </div>
  );
}