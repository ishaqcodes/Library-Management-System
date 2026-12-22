import React, { useState, useEffect } from "react";
import axios from "axios";
import { BookOpen, User, Calendar, Save, ArrowLeft, Loader2, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * IssueBook Component
 * Facilitates the process of lending books to students.
 * Captures student ID, selected book, and duration while ensuring 
 * authorized access via JWT.
 */
export default function IssueBook() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [issueData, setIssueData] = useState({
    studentId: "",
    bookId: "",
    days: 7
  });

  // Security & Data Initialization
  useEffect(() => {
    if (!currentUser || !currentUser.token) {
      toast.error("Please login to access this feature.");
      navigate("/login");
      return;
    }
    fetchAvailableBooks();
  }, []);

  const fetchAvailableBooks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/books/all?userId=${currentUser.id}`, {
        headers: { Authorization: `Bearer ${currentUser.token}` }
      });
      // Filtering to show only books that are in stock
      setBooks(response.data.filter(book => book.availableCopies > 0));
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("Could not load book inventory.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIssueData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        userId: issueData.studentId,
        bookId: issueData.bookId,
        days: parseInt(issueData.days)
      };

      // API call to record the issuance
      await axios.post(`http://localhost:8080/api/borrow/issue?adminId=${currentUser.id}`, payload, {
        headers: { Authorization: `Bearer ${currentUser.token}` }
      });

      toast.success("Transaction recorded! Book issued.");
      navigate("/dashboard");
    } catch (error) {
      console.error("Issuance Error:", error);
      const errorMsg = error.response?.data || "Transaction failed.";
      toast.error(typeof errorMsg === "string" ? errorMsg : "Error processing request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header Section */}
        <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-blue-100 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft size={18} /> Back
          </button>
          <h2 className="text-xl font-bold">Circulation Desk</h2>
        </div>

        <div className="p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-black text-gray-800">Issue a Resource</h3>
            <p className="text-sm text-gray-500">Assign a book to a registered student ID.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Student ID Input */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Recipient Student ID</label>
              <div className="relative group">
                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="number"
                  name="studentId"
                  required
                  onChange={handleChange}
                  placeholder="Enter unique ID (e.g. 5)"
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] text-blue-600 font-medium bg-blue-50 p-2 rounded-lg">
                <Info size={12} /> Refer to Student Management for correct IDs.
              </div>
            </div>

            {/* Book Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Select Inventory Item</label>
              <div className="relative group">
                <BookOpen className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <select
                  name="bookId"
                  required
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white appearance-none"
                >
                  <option value="">{loading ? "Loading resources..." : "-- Choose a Book --"}</option>
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} ({book.availableCopies} left)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Borrow Duration */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Loan Duration (Days)</label>
              <div className="relative group">
                <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="number"
                  name="days"
                  defaultValue="7"
                  min="1"
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              type="submit"
              disabled={isSubmitting || loading}
              className={`w-full py-4 rounded-xl font-black text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${isSubmitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Processing...
                </>
              ) : (
                <>
                  <Save size={20} /> Authorize Issuance
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}