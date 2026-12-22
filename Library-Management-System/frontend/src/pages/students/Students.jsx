import React, { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, UserPlus, Search, Trash2, Loader2, UserCheck, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * Students Directory Component
 * Displays the list of students associated with the Admin's college.
 * Features real-time search, enrollment redirection, and record management.
 */
export default function Students() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || !user.token) {
      toast.error("Session expired. Please login.");
      navigate("/login");
      return;
    }
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/students/all?adminId=${user.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("Failed to load student directory.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm("Are you sure you want to remove this student? This action cannot be undone.")) return;

    try {
      await axios.delete(`http://localhost:8080/api/students/delete/${studentId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      toast.success("Student record removed.");
      // Optimistic UI update
      setStudents(students.filter(s => s.id !== studentId));
    } catch (error) {
      toast.error(error.response?.data || "Deletion failed.");
    }
  };

  // Client-side filtering logic
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.id.toString().includes(searchTerm)
  );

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
            <h2 className="text-3xl font-black text-white tracking-tight">Student Directory</h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative group">
              <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search by name, ID, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-80 bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <button
              onClick={() => navigate("/add-student")}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg active:scale-95"
            >
              <UserPlus size={18} /> Enroll Student
            </button>
          </div>
        </div>

        {/* Directory Table Section */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          {loading ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-600" size={40} />
              <p className="text-slate-500 font-medium">Loading member directory...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                <AlertCircle size={32} />
              </div>
              <p className="text-slate-500 font-medium">
                {searchTerm ? "No students found matching your search." : "No students enrolled yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Reference ID</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Info</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Management</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-5 whitespace-nowrap">
                        <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-black text-xs border border-blue-100">
                          #{student.id}
                        </span>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                            <UserCheck size={18} />
                          </div>
                          <span className="text-sm font-bold text-slate-900">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <div className="text-sm text-slate-700 font-medium">{student.email}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{student.phoneNumber}</div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="text-slate-300 hover:text-rose-600 p-2.5 hover:bg-rose-50 rounded-xl transition-all"
                          title="Delete Student"
                        >
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <footer className="mt-6 flex items-center gap-2 text-slate-500 text-xs px-2">
          <AlertCircle size={14} />
          <span>Student IDs are required when issuing books at the Circulation Desk.</span>
        </footer>
      </div>
    </div>
  );
}