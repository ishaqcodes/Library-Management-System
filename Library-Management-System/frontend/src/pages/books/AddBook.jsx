import React, { useState, useEffect } from "react";
import axios from "axios";
import { Book, User, Hash, List, Image, Layers, Save, ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * AddBook Component
 * Allows authorized Admins to add new books to their specific college library.
 * Requires a valid JWT token for the backend request.
 */
export default function AddBook() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Get current logged-in user from session
    const currentUser = JSON.parse(localStorage.getItem("user"));

    const [book, setBook] = useState({
        title: "",
        author: "",
        isbn: "",
        category: "Technology",
        coverImage: "",
        totalCopies: 1
    });

    // Security Guard: Check authentication on mount
    useEffect(() => {
        if (!currentUser || !currentUser.token) {
            toast.error("Session expired. Please login again.");
            navigate("/login");
        }
    }, [currentUser, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setBook((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const payload = {
                ...book,
                userId: currentUser.id // Linking book to the Admin's ID for college context
            };

            // API Call with JWT Authorization Header
            await axios.post("http://localhost:8080/api/books/add", payload, {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                    "Content-Type": "application/json"
                }
            });

            toast.success("New book added to library!");
            navigate("/dashboard");
        } catch (error) {
            console.error("Submission Error:", error);
            const errorMsg = error.response?.data || "Failed to register book.";
            toast.error(typeof errorMsg === "string" ? errorMsg : "Error processing request.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center font-sans">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-500">

                {/* Header */}
                <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 text-blue-100 hover:text-white transition-colors"
                    >
                        <ArrowLeft size={20} /> <span className="text-sm font-semibold">Back to Dashboard</span>
                    </button>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Book size={24} /> Library Inventory
                    </h2>
                </div>

                <div className="p-8">
                    <div className="mb-6">
                        <h3 className="text-2xl font-black text-gray-800">Add New Resource</h3>
                        <p className="text-sm text-gray-500">Fill in the metadata to register this book in your college system.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* Title */}
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Book Title</label>
                            <div className="relative group">
                                <Book className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                                <input type="text" name="title" required value={book.title} onChange={handleChange}
                                    placeholder="Enter full title of the book"
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                            </div>
                        </div>

                        {/* Author */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Author</label>
                            <div className="relative group">
                                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                                <input type="text" name="author" required value={book.author} onChange={handleChange}
                                    placeholder="Lead author"
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                            </div>
                        </div>

                        {/* ISBN */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">ISBN</label>
                            <div className="relative group">
                                <Hash className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                                <input type="text" name="isbn" required value={book.isbn} onChange={handleChange}
                                    placeholder="Unique ISBN-13"
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono" />
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Subject Category</label>
                            <div className="relative group">
                                <List className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                                <select name="category" value={book.category} onChange={handleChange}
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none">
                                    <option>Technology</option>
                                    <option>Science</option>
                                    <option>History</option>
                                    <option>Literature</option>
                                    <option>Management</option>
                                </select>
                            </div>
                        </div>

                        {/* Total Copies */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Stock Quantity</label>
                            <div className="relative group">
                                <Layers className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                                <input type="number" name="totalCopies" min="1" value={book.totalCopies} onChange={handleChange}
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                            </div>
                        </div>

                        {/* Cover Image URL */}
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Cover Image Link (URL)</label>
                            <div className="relative group">
                                <Image className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                                <input type="text" name="coverImage" value={book.coverImage} onChange={handleChange}
                                    placeholder="https://example.com/book-cover.jpg"
                                    className="w-full pl-10 p-3 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`md:col-span-2 mt-4 w-full py-4 rounded-xl font-black text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${isSubmitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                                }`}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} /> Registering Book...
                                </>
                            ) : (
                                <>
                                    <Save size={20} /> Commit to Inventory
                                </>
                            )}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}