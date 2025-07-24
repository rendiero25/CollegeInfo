import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config.js";
import { sendEmailVerification } from "firebase/auth";
import { doc, updateDoc, getDoc } from "firebase/firestore";

const VerifyEmail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [resendLoading, setResendLoading] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    
    // Get email and message from navigation state
    const email = location.state?.email || "";
    const message = location.state?.message || "Please verify your email to continue.";

    const checkUserRole = async (uid) => {
        try {
            const userDoc = await getDoc(doc(db, "users", uid));
            if (userDoc.exists()) {
                return userDoc.data().role || 'student';
            }
            return 'student'; // Default role
        } catch (error) {
            console.error("Error checking user role:", error);
            return 'student';
        }
    };

    const updateEmailVerifiedStatus = async (uid) => {
        try {
            const userRef = doc(db, "users", uid);
            await updateDoc(userRef, {
                emailVerified: true,
                updatedAt: new Date()
            });
            console.log("User emailVerified status updated to true");
        } catch (error) {
            console.error("Error updating emailVerified status:", error);
            throw error;
        }
    };

    const handleVerifyCheck = async () => {
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            // Check if user is signed in
            const currentUser = auth.currentUser;
            if (!currentUser) {
                // If no current user, try to sign them in first
                setError("Please sign in first to verify your email.");
                setTimeout(() => {
                    navigate("/signin", {
                        state: {
                            message: "Please sign in to verify your email.",
                            email: email
                        }
                    });
                }, 2000);
                return;
            }

            // Reload user to get latest verification status
            await currentUser.reload();
            const refreshedUser = auth.currentUser;

            if (refreshedUser && refreshedUser.emailVerified) {
                console.log("Email is verified!");
                
                // Update Firestore document
                await updateEmailVerifiedStatus(refreshedUser.uid);
                
                setSuccess("Email verified successfully! Redirecting to your dashboard...");
                
                // Check user role and redirect accordingly
                const userRole = await checkUserRole(refreshedUser.uid);
                
                setTimeout(() => {
                    if (userRole === 'admin') {
                        navigate("/dashboard-admin");
                    } else if (userRole === 'student') {
                        navigate("/dashboard-student");
                    } else if (userRole === 'parent') {
                        navigate("/dashboard-parent");
                    } else {
                        navigate("/dashboard-student"); // Default
                    }
                }, 2000);
                
            } else {
                setError("Email is not verified yet. Please check your email inbox and click the verification link, then try again.");
            }
            
        } catch (error) {
            console.error("Verification check error:", error);
            setError("Error checking verification status. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        setResendLoading(true);
        setError("");
        setSuccess("");

        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                await sendEmailVerification(currentUser);
                setSuccess("Verification email sent! Please check your inbox.");
            } else {
                setError("No user signed in. Please sign up again.");
                setTimeout(() => {
                    navigate("/signup");
                }, 2000);
            }
        } catch (error) {
            console.error("Resend verification error:", error);
            if (error.code === 'auth/too-many-requests') {
                setError("Too many requests. Please wait a few minutes before requesting another verification email.");
            } else {
                setError("Failed to send verification email. Please try again.");
            }
        } finally {
            setResendLoading(false);
        }
    };

    const handleBackToSignIn = () => {
        navigate("/signin");
    };

    return (
        <div className="container mx-auto flex justify-center items-center min-h-[calc(100vh-140px)] px-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
                <div className="text-center">
                    {/* Header */}
                    <div className="mb-6">
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Verify Your Email</h2>
                        <p className="text-gray-600">{message}</p>
                        {email && (
                            <p className="text-sm text-gray-500 mt-2">
                                Verification email sent to: <strong>{email}</strong>
                            </p>
                        )}
                    </div>

                    {/* Status Messages */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md">
                            {success}
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-md">
                        <h3 className="font-semibold text-blue-800 mb-2">Instructions:</h3>
                        <ol className="text-left text-blue-700 text-sm space-y-1">
                            <li>1. Check your email inbox for the verification link</li>
                            <li>2. Click the verification link in the email</li>
                            <li>3. Return here and click "I have verified my email"</li>
                        </ol>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={handleVerifyCheck}
                            disabled={loading}
                            className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Checking..." : "I have verified my email"}
                        </button>

                        <button
                            onClick={handleResendVerification}
                            disabled={resendLoading}
                            className="w-full py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {resendLoading ? "Sending..." : "Resend verification email"}
                        </button>

                        <button
                            onClick={handleBackToSignIn}
                            className="w-full py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200"
                        >
                            Back to Sign In
                        </button>
                    </div>

                    {/* Help Text */}
                    <div className="mt-6 text-sm text-gray-500">
                        <p>Didn't receive the email?</p>
                        <ul className="mt-2 space-y-1">
                            <li>• Check your spam/junk folder</li>
                            <li>• Make sure you entered the correct email address</li>
                            <li>• Try resending the verification email</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
