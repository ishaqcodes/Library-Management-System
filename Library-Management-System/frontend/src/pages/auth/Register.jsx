import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, Phone, KeyRound, ArrowRight, Building, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";

/**
 * Register Component
 * Implements a two-step registration workflow:
 * Step 1: Email input and OTP generation.
 * Step 2: Collection of user details, College ID, and OTP verification.
 */
export default function Register() {
  const navigate = useNavigate();

  // State management
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    otp: "",
    collegeId: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Step 1: Trigger OTP for Email Verification
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post("http://localhost:8080/api/auth/send-otp", {
        email: formData.email
      });
      toast.success(`Verification OTP sent to ${formData.email}`);
      setStep(2);
    } catch (error) {
      const errorMsg = error.response?.data || "Failed to send OTP. Please try again.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Validate OTP and Complete Registration
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Data Transformation: Ensuring collegeId is sent as an Integer
      const payload = {
        ...formData,
        collegeId: formData.collegeId ? parseInt(formData.collegeId, 10) : null
      };

      await axios.post("http://localhost:8080/api/auth/register", payload);

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error("Registration Error:", error);
      const errorMsg = error.response?.data || "Registration failed. Check your inputs.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 font-sans">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Progress Header */}
        <div className="bg-blue-600 p-8 text-center text-white">
          <h2 className="text-3xl font-bold tracking-tight">SmartLib</h2>
          <p className="mt-2 text-blue-100">Step {step} of 2: {step === 1 ? "Verify Email" : "Complete Profile"}</p>

          <div className="mt-4 flex justify-center gap-2">
            <div className={`h-1.5 w-8 rounded-full ${step === 1 ? "bg-white" : "bg-blue-400"}`}></div>
            <div className={`h-1.5 w-8 rounded-full ${step === 2 ? "bg-white" : "bg-blue-400"}`}></div>
          </div>
        </div>

        <div className="p-8">
          {/* --- STEP 1: INITIAL EMAIL ENTRY --- */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Institutional Email</label>
                <div className="group relative mt-1">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400 group-focus-within:text-blue-600" />
                  <input
                    type="email"
                    name="email"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    placeholder="staff@college.edu"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-70 shadow-lg"
              >
                {loading ? <Loader2 className="animate-spin" /> : <>Get Verification OTP <ArrowRight size={18} /></>}
              </button>
            </form>
          )}

          {/* --- STEP 2: PROFILE DETAILS & VERIFICATION --- */}
          {step === 2 && (
            <form onSubmit={handleRegister} className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="relative group">
                  <User className="absolute left-3 top-3.5 h-4 w-4 text-gray-400 group-focus-within:text-blue-600" />
                  <input type="text" name="name" onChange={handleChange} placeholder="Full Name" required
                    className="w-full rounded-xl border border-gray-100 bg-gray-50 py-3 pl-9 pr-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="relative group">
                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-gray-400 group-focus-within:text-blue-600" />
                  <input type="text" name="phoneNumber" onChange={handleChange} placeholder="Mobile" required
                    className="w-full rounded-xl border border-gray-100 bg-gray-50 py-3 pl-9 pr-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              <div className="relative group">
                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-400 group-focus-within:text-blue-600" />
                <input type="password" name="password" onChange={handleChange} placeholder="Create Secure Password" required
                  className="w-full rounded-xl border border-gray-100 bg-gray-50 py-3 pl-9 pr-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div className="relative group">
                <Building className="absolute left-3 top-3.5 h-4 w-4 text-gray-400 group-focus-within:text-blue-600" />
                <input
                  type="number"
                  name="collegeId"
                  onChange={handleChange}
                  placeholder="Enter College ID"
                  required
                  className="w-full rounded-xl border border-gray-100 bg-gray-50 py-3 pl-9 pr-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="relative group">
                <KeyRound className="absolute left-3 top-3.5 h-4 w-4 text-green-600" />
                <input type="text" name="otp" onChange={handleChange} placeholder="Enter 6-digit OTP" required
                  className="w-full rounded-xl border-2 border-green-50 bg-white py-3 pl-9 pr-4 text-sm font-mono tracking-widest focus:ring-2 focus:ring-green-500 outline-none" />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-green-600 py-3.5 font-bold text-white transition hover:bg-green-700 active:scale-[0.98] disabled:opacity-70 shadow-lg"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : "Verify & Complete Signup"}
              </button>

              <button type="button" onClick={() => setStep(1)} className="w-full text-xs font-semibold text-gray-400 hover:text-blue-600 transition-colors">
                Used wrong email? Go back
              </button>
            </form>
          )}

          <div className="mt-8 border-t border-gray-50 pt-6 text-center">
            <p className="text-sm text-gray-500">
              Already have an account? <Link to="/login" className="font-bold text-blue-600 hover:underline">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}