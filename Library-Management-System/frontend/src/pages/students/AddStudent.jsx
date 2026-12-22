import React, { useState, useEffect } from "react";
import axios from "axios";
import { User, Mail, Phone, Lock, Save, ArrowLeft, Loader2, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * AddStudent Component
 * Facilitates the manual enrollment of students by an Administrator.
 * Automatically associates the student with the Admin's college via the backend.
 */
export default function AddStudent() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Session Persistence
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: ""
  });

  // Security Check: Ensure only logged-in Admins can access this page
  useEffect(() => {
    if (!currentUser || !currentUser.token) {
      toast.error("Unauthorized access. Please login.");
      navigate("/login");
    }
  }, [currentUser, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // API call includes adminId as a query param for multi-tenancy context
      await axios.post(
        `http://localhost:8080/api/students/add?adminId=${currentUser.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
            "Content-Type": "application/json"
          }
        }
      );

      toast.success(`${formData.name} enrolled successfully!`);
      navigate("/students"); // Success ke baad list page par redirect
    } catch (error) {
      console.error("Enrollment Error:", error);
      const errorMsg = error.response?.data || "Failed to add student record.";
      toast.error(typeof errorMsg === "string" ? errorMsg : "Error processing request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-500">

        {/* Header Section */}
        <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-blue-100 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft size={18} /> Dashboard
          </button>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <UserPlus size={24} /> Student Enrollment
          </h2>
        </div>

        <div className="p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-black text-gray-800 tracking-tight">New Member Profile</h3>
            <p className="text-sm text-gray-500">Enroll a student into the SmartLib system for your college.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Student Name</label>
              <div className="relative group">
                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Rahul Sharma"
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all focus:bg-white"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Institutional Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="student@college.edu"
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all focus:bg-white"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Mobile Number</label>
              <div className="relative group">
                <Phone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="phoneNumber"
                  required
                  placeholder="+91 XXXXX XXXXX"
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all focus:bg-white"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Access Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="password"
                  name="password"
                  placeholder="Leave blank for default: 123456"
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all focus:bg-white"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-2 italic">* Students can change their password after their first login.</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-xl font-black text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-4 ${isSubmitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Finalizing Enrollment...
                </>
              ) : (
                <>
                  <Save size={20} /> Create Student Account
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}