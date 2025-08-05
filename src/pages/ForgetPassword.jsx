import { useState, useEffect } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/config.js";
import { useNavigate, Link } from "react-router-dom";
import { FaEnvelope, FaArrowLeft, FaCheckCircle, FaTimes, FaClock, FaShieldAlt } from "react-icons/fa";

import ForgetPasswordImg from "../assets/pear/welcome-back.png"; // Using same image as SignIn

const ForgetPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [emailSent, setEmailSent] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const navigate = useNavigate();

    // Set page title
    useEffect(() => {
        document.title = "Forgot Password - Pear College Info";
        return () => {
            document.title = "Pear College Info"; // Reset on unmount
        };
    }, []);

    // Countdown timer for resend functionality
    useEffect(() => {
        let timer;
        if (cooldown > 0) {
            timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        // Basic email validation
        if (!email) {
            setError("Please enter your email address.");
            setLoading(false);
            return;
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError("Please enter a valid email address.");
            setLoading(false);
            return;
        }

        try {
            console.log("Attempting to send password reset email to:", email);
            
            // Send password reset email
            await sendPasswordResetEmail(auth, email);
            
            console.log("Password reset email sent successfully");
            setMessage("Password reset email sent! Please check your inbox and follow the instructions to reset your password.");
            setEmailSent(true);
            setCooldown(60); // Set 60 second cooldown for resend
            
        } catch (error) {
            console.error("Password reset error:", error);
            
            // Handle specific Firebase auth errors
            let errorMessage = "Failed to send password reset email. Please try again.";
            
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage = "No account found with this email address. Please check your email or sign up for a new account.";
                    break;
                case 'auth/invalid-email':
                    errorMessage = "Invalid email address format. Please enter a valid email.";
                    break;
                case 'auth/too-many-requests':
                    errorMessage = "Too many password reset attempts. Please wait a few minutes before trying again.";
                    break;
                case 'auth/network-request-failed':
                    errorMessage = "Network error. Please check your internet connection and try again.";
                    break;
                default:
                    errorMessage = `Error: ${error.message}`;
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleBackToSignIn = () => {
        navigate("/signin");
    };

    const handleTryAgain = async () => {
        if (cooldown > 0) {
            setError(`Please wait ${cooldown} seconds before sending another email.`);
            return;
        }
        
        setError("");
        setMessage("");
        
        // If email is already filled, send reset email directly
        if (email && emailSent) {
            setLoading(true);
            try {
                await sendPasswordResetEmail(auth, email);
                setMessage("Password reset email sent again! Please check your inbox.");
                setCooldown(60); // Reset cooldown
            } catch (error) {
                console.error("Resend error:", error);
                setError("Failed to resend email. Please try again.");
            } finally {
                setLoading(false);
            }
        } else {
            // Reset form to allow new email entry
            setEmailSent(false);
            setEmail("");
        }
    };

    return (
        <div className="container mx-auto flex justify-center items-center h-[calc(100vh-140px)]">
            <div className="px-6 sm:px-12 flex flex-col justify-between items-center gap-6">
                
                {/* Header */}
                <div className="flex flex-row justify-between items-center gap-2">
                    <img src={ForgetPasswordImg} alt="forget password" className="w-10"/>
                    <h2 className="text-secondary font-bold text-4xl">
                        {emailSent ? "Check Your Email" : "Forgot Password?"}
                    </h2>
                </div>

                <div className="flex flex-col justify-between items-center gap-2 max-w-md">
                    
                    {/* Success State */}
                    {emailSent ? (
                        <div className="w-full flex flex-col items-center gap-6">
                            <div className="w-full p-4 bg-green-100 border border-green-400 text-green-700 rounded-md text-center">
                                <FaCheckCircle className="mx-auto mb-2 text-2xl" />
                                <p className="font-medium">Email Sent Successfully!</p>
                                <p className="text-sm mt-1">{message}</p>
                            </div>
                            
                            <div className="text-center text-gray-600">
                                <p className="text-sm mb-4">
                                    We've sent a password reset link to <strong>{email}</strong>
                                </p>
                                <p className="text-xs">
                                    Didn't receive the email? Check your spam folder or try again.
                                </p>
                            </div>
                            
                            <div className="flex flex-col gap-3 w-full">
                                <button
                                    onClick={handleTryAgain}
                                    disabled={loading || cooldown > 0}
                                    className={`w-full py-3 px-4 border font-medium rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 ${
                                        cooldown > 0 
                                            ? 'border-gray-300 text-gray-400 cursor-not-allowed bg-gray-50'
                                            : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                                    }`}
                                >
                                    {loading ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            Sending...
                                        </div>
                                    ) : cooldown > 0 ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <FaClock className="text-sm" />
                                            Resend in {cooldown}s
                                        </div>
                                    ) : (
                                        "Send Another Email"
                                    )}
                                </button>
                                
                                <button
                                    onClick={handleBackToSignIn}
                                    className="w-full py-3 px-4 bg-primary border border-b-5 border-[#80ABC6] text-white font-medium rounded-xl hover:bg-secondary hover:border-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-500"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* Form State */
                        <>
                            <div className="text-center text-gray-600 mb-4">
                                <p className="text-sm">
                                    Enter your email address and we'll send you a link to reset your password.
                                </p>
                                <p className="text-xs mt-2 text-gray-500">
                                    Make sure to check your spam folder if you don't see the email.
                                </p>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-md flex items-center gap-2">
                                    <FaTimes className="text-sm flex-shrink-0" />
                                    <span className="text-sm">{error}</span>
                                </div>
                            )}

                            {/* Form */}
                            <form onSubmit={handleResetPassword} className="w-full flex flex-col gap-6">
                                
                                {/* Email Input */}
                                <div className="flex flex-col gap-2 w-full">
                                    <div className="relative">
                                        <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="email"
                                            id="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                    {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                                        <p className="text-xs text-red-500 ml-4">Please enter a valid email address</p>
                                    )}
                                </div>

                                {/* Security Notice */}
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <div className="flex items-start gap-2">
                                        <FaShieldAlt className="text-blue-500 text-sm mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-blue-700 font-medium">Security Notice</p>
                                            <p className="text-xs text-blue-600 mt-1">
                                                The reset link will expire in 1 hour for your security. 
                                                Only the most recent reset email will be valid.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Reset Password Button */}
                                <button
                                    type="submit"
                                    disabled={loading || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                                    className="cursor-pointer w-full py-3 bg-primary border border-b-5 border-[#80ABC6] shadow-sm text-white font-medium rounded-xl hover:bg-secondary hover:border-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Sending Email...
                                        </div>
                                    ) : (
                                        "Send Reset Email"
                                    )}
                                </button>
                            </form>

                            {/* Back to Sign In */}
                            <div className="flex flex-col items-center gap-4 w-full mt-4">
                                <div className="flex items-center gap-4 w-full">
                                    <div className="flex-1 h-px bg-gray-300"></div>
                                    <span className="text-gray-500 text-sm">or</span>
                                    <div className="flex-1 h-px bg-gray-300"></div>
                                </div>

                                <Link
                                    to="/signin"
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
                                >
                                    <FaArrowLeft className="text-sm" />
                                    Back to Sign In
                                </Link>
                            </div>
                        </>
                    )}

                    {/* Footer Links */}
                    <div className="text-center mt-6">
                        <p className="text-sm font-normal text-gray">
                            Don't have an account?{" "}
                            <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-800 transition-colors">
                                Sign Up
                            </Link>
                        </p>
                        
                        <p className="text-xs font-normal text-gray mt-4 max-w-md">
                            By using our services, you agree to Pear's{" "}
                            <Link to="/privacy-policy" className="font-semibold underline hover:text-blue-600 transition-colors">
                                Privacy Policy
                            </Link>{" "}
                            and{" "}
                            <Link to="/privacy-policy" className="font-semibold underline hover:text-blue-600 transition-colors">
                                Terms of Use
                            </Link>
                            .
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgetPassword;
