import React, { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, BookOpen, Trash2, Search, Loader2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * BookList Component
 * Displays institutional library inventory with search and management capabilities.
 * Implements JWT-secured data retrieval and deletion.
 */
export default function BookList() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || !user.token) {
      toast.error("Unauthorized access. Please login.");
      navigate("/login");
      return;
    }
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/books/all?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setBooks(response.data);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm("Are you sure you want to permanently remove this book?")) return;

    try {
      await axios.delete(`http://localhost:8080/api/books/delete/${bookId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      toast.success("Book removed successfully.");
      setBooks(books.filter(b => b.id !== bookId)); // Local state update for speed
    } catch (error) {
      toast.error(error.response?.data || "Deletion failed.");
    }
  };

  // Local filtering logic
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.isbn.includes(searchTerm)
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
              <span className="text-sm font-medium">Back to Management</span>
            </button>
            <h2 className="text-3xl font-black text-white tracking-tight">Library Inventory</h2>
          </div>

          {/* Search Bar */}
          <div className="relative group w-full md:w-96">
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by title, author, or ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          {loading ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-600" size={40} />
              <p className="text-slate-500 font-medium">Syncing with library database...</p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                <AlertCircle size={32} />
              </div>
              <p className="text-slate-500 font-medium">
                {searchTerm ? "No books match your search." : "Your library is currently empty."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Book Details</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Category</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Stock Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">ISBN</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Management</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {filteredBooks.map((book) => (
                    <tr key={book.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-12 w-9 flex-shrink-0 overflow-hidden rounded shadow-sm">
                            {book.coverImage ? (
                              <img src={book.coverImage} alt={book.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full bg-blue-50 flex items-center justify-center text-blue-600">
                                <BookOpen size={16} />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-bold text-slate-900">{book.title}</div>
                            <div className="text-xs text-slate-500">by {book.author}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                          {book.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className={`text-[11px] font-bold ${book.availableCopies > 0 ? 'text-green-600' : 'text-rose-600'}`}>
                            {book.availableCopies > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {book.availableCopies} of {book.totalCopies} units
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-slate-500">
                        {book.isbn}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleDelete(book.id)}
                          className="text-slate-300 hover:text-rose-600 p-2 hover:bg-rose-50 rounded-xl transition-all"
                          title="Delete Book"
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
      </div>
    </div>
  );
}