import React, { useState } from "react";
import axios from "axios";
import { Building, MapPin, Mail, Save, ArrowLeft, Copy, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

/**
 * AddCollege Component
 * Allows Super Admins to register new educational institutions.
 * Features a success state that displays the generated College ID for administrative use.
 */
export default function AddCollege() {
  const navigate = useNavigate();

  const [college, setCollege] = useState({
    name: "",
    address: "",
    contactEmail: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [generatedId, setGeneratedId] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCollege((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // API call to register the college
      const response = await axios.post("http://localhost:8080/api/super-admin/add-college", college);

      const successMessage = response.data; // Expected: "College Created! College ID: 1"
      toast.success("College registered successfully!");

      // Robust ID extraction from message string
      const idMatch = successMessage.match(/ID: (\d+)/);
      if (idMatch) {
        setGeneratedId(idMatch[1]);
      }
    } catch (error) {
      console.error("Submission Error:", error);
      const errorMsg = error.response?.data || "Failed to add college!";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyId = () => {
    if (generatedId) {
      navigator.clipboard.writeText(generatedId);
      toast.success("ID copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-purple-600 p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 text-purple-100 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft size={18} /> Back to Login
            </button>
            <span className="bg-purple-500 text-xs px-2 py-1 rounded-md uppercase tracking-wider font-bold">
              Secure Panel
            </span>
          </div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Building size={28} /> Super Admin Dashboard
          </h2>
        </div>

        <div className="p-8">
          {!generatedId ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="mb-2">
                <h3 className="text-xl font-bold text-gray-800">Register Institution</h3>
                <p className="text-sm text-gray-500">Enter details to create a new college tenant.</p>
              </div>

              <div className="space-y-4">
                <div className="relative group">
                  <Building className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={college.name}
                    onChange={handleChange}
                    placeholder="College Name (e.g. IIT Mumbai)"
                    className="w-full pl-10 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>

                <div className="relative group">
                  <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
                  <input
                    type="text"
                    name="address"
                    required
                    value={college.address}
                    onChange={handleChange}
                    placeholder="City / Address"
                    className="w-full pl-10 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>

                <div className="relative group">
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
                  <input
                    type="email"
                    name="contactEmail"
                    required
                    value={college.contactEmail}
                    onChange={handleChange}
                    placeholder="Official Contact Email"
                    className="w-full pl-10 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full ${isLoading ? 'bg-purple-400' : 'bg-purple-600 hover:bg-purple-700'} text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </span>
                ) : (
                  <>
                    <Save size={20} /> Create College Entity
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-inner">
                <CheckCircle size={40} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-800">Registration Complete</h3>
                <p className="text-gray-500 mt-1">Provide this ID to the College Administrator.</p>
              </div>

              <div className="bg-purple-50 p-6 rounded-2xl border-2 border-dashed border-purple-200 group relative">
                <span className="block text-xs font-bold text-purple-400 uppercase tracking-widest mb-2">Unique College ID</span>
                <div className="flex items-center justify-center gap-4">
                  <span className="text-4xl font-mono font-black text-purple-700">{generatedId}</span>
                  <button
                    onClick={handleCopyId}
                    className="p-2 bg-white rounded-lg shadow-md text-purple-600 hover:bg-purple-600 hover:text-white transition-all active:scale-90"
                    title="Copy ID"
                  >
                    <Copy size={20} />
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setGeneratedId(null);
                  setCollege({ name: "", address: "", contactEmail: "" });
                }}
                className="text-purple-600 font-semibold hover:text-purple-800 hover:underline transition-all"
              >
                Register another institution
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}