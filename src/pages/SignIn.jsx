import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth, ensureConnection } from "../firebase/config.js";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

import SignInImg from "../assets/pear/welcome-back.png";

const SignIn = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [keepSignedIn, setKeepSignedIn] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    
    // Use AuthContext for user data and role - no local role checking
    const { currentUser, userRole, userData } = useAuth();

    // Handle navigation after authentication based on AuthContext data
    useEffect(() => {
        if (currentUser && userRole && !loading) {
            console.log("🔍 SignIn - AuthContext data available:", { userRole, hasUserData: !!userData });
            
            // Check email verification
            if (!currentUser.emailVerified) {
                console.log("Email not verified, requiring verification");
                setError("Please verify your email before signing in. Check your inbox for the verification link.");
                
                setTimeout(() => {
                    navigate("/verify-email", {
                        state: {
                            email: currentUser.email,
                            message: "Please verify your email address to continue."
                        }
                    });
                }, 2000);
                return;
            }

            // Admin users skip onboarding check
            if (userRole === 'admin') {
                console.log("✅ SignIn - Admin user, redirecting to admin dashboard");
                navigate("/dashboard-admin");
                return;
            }

            // Check if onboarding is completed for non-admin users
            if (userData) {
                const sectionAComplete = userData.name && userData.phone && userData.role;
                const sectionBComplete = userData.collegeGoals && 
                                       Array.isArray(userData.collegeGoals) && 
                                       userData.collegeGoals.length > 0 &&
                                       userData.collegeGoals[0].desiredMajor && 
                                       userData.collegeGoals[0].desiredRegion && 
                                       userData.collegeGoals[0].targetCountry;
                
                const onboardingCompleted = sectionAComplete && sectionBComplete;
                
                console.log("🔍 SignIn - Onboarding check:", { sectionAComplete, sectionBComplete, onboardingCompleted });

                if (!onboardingCompleted) {
                    console.log("⚠️ SignIn - Onboarding not completed, redirecting to onboarding page");
                    navigate("/onboarding");
                    return;
                }

                // Redirect based on role after onboarding is completed
                if (userRole === 'student') {
                    console.log("✅ SignIn - Redirecting to student dashboard");
                    navigate("/dashboard-student");
                } else if (userRole === 'parent') {
                    console.log("✅ SignIn - Redirecting to parent dashboard");
                    navigate("/dashboard-parent");
                } else {
                    console.log("⚠️ SignIn - Unknown role, redirecting to student dashboard (default)");
                    navigate("/dashboard-student");
                }
            } else if (userRole !== 'admin') {
                // No user data found for non-admin user, redirect to onboarding
                console.log("⚠️ SignIn - No user data found, redirecting to onboarding");
                navigate("/onboarding");
            }
        }
    }, [currentUser, userRole, userData, navigate, loading]);

    // Simplified authentication handler - no role checking
    const handleAuthSuccess = async (user) => {
        try {
            console.log("Authentication successful for user:", user.uid);
            // Just ensure connection and let AuthContext handle the rest
            await ensureConnection();
            // AuthContext will automatically fetch user data and role
            // The useEffect above will handle navigation once data is available
        } catch (error) {
            console.error("Error in auth success handler:", error);
            setError("Authentication failed. Please try again.");
        }
    };

    const handleEmailSignIn = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("Email sign in successful:", userCredential.user.uid);

            await handleAuthSuccess(userCredential.user);

        } catch (error) {
            console.error("Email sign in error:", error);

            // Handle specific Firebase auth errors
            let errorMessage = "Sign in failed. Please try again.";

            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage = "No account found with this email address.";
                    break;
                case 'auth/wrong-password':
                    errorMessage = "Incorrect password. Please try again.";
                    break;
                case 'auth/invalid-email':
                    errorMessage = "Invalid email address format.";
                    break;
                case 'auth/too-many-requests':
                    errorMessage = "Too many failed attempts. Please try again later.";
                    break;
                case 'auth/user-disabled':
                    errorMessage = "This account has been disabled.";
                    break;
                case 'auth/invalid-credential':
                    errorMessage = "Invalid email or password.";
                    break;
                default:
                    errorMessage = error.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError("");

        try {
            // Ensure connection before attempting auth
            await ensureConnection();
            
            const provider = new GoogleAuthProvider();
            console.log("Attempting Google sign in...");

            const result = await signInWithPopup(auth, provider);
            console.log("Google sign in successful:", result.user.uid);

            // Let AuthContext handle user data fetching and role determination
            await handleAuthSuccess(result.user);

        } catch (error) {
            console.error("Google sign in error:", error);

            let errorMessage = "Google sign in failed. Please try again.";

            switch (error.code) {
                case 'auth/popup-closed-by-user':
                    errorMessage = "Sign in was cancelled.";
                    break;
                case 'auth/popup-blocked':
                    errorMessage = "Sign in popup was blocked. Please allow popups and try again.";
                    break;
                case 'auth/account-exists-with-different-credential':
                    errorMessage = "An account already exists with this email using a different sign in method.";
                    break;
                default:
                    errorMessage = error.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return(
        <div className="container mx-auto flex justify-center items-center h-[calc(100vh-140px)]">
            <div className="px-6 sm:px-12 flex flex-col justify-between items-center gap-6">
                <div className="flex flex-row justify-between items-center gap-2">
                    <img src={SignInImg} alt="pearsignin" className="w-10"/>
                    <h2 className="text-secondary font-bold text-4xl">Welcome Back!</h2>
                </div>

                <div className="flex flex-col justify-between items-center gap-2 max-w-md">
                    {error && (
                        <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleEmailSignIn} className="w-full flex flex-col gap-8">
                        <div className="flex flex-col justify-between items-center gap-2">
                            {/* Email Input */}
                            <div className="flex flex-col gap-2 w-full">
                                <input
                                    type="email"
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            {/* Password Input */}
                            <div className="flex flex-col gap-2 w-full">
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Password"
                                        className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        disabled={loading}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>
                        </div>


                        {/* Checkbox and Forgot Password */}
                        <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={keepSignedIn}
                                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    disabled={loading}
                                />
                                <span className="font-normal text-sm text-gray">Keep me signed in</span>
                            </label>
                            <a href="/forgot-password" className="font-normal text-sm text-blue-600 hover:text-black">
                                Forgotten your password?
                            </a>
                        </div>

                        <p className="text-sm font-normal text-gray text-center max-w-md 2xl:max-w-xs">
                            By logging in, you agree to Pear's
                            <span><a href="/privacy-policy" className="font-semibold underline"> Privacy Policy</a></span>  and
                            <span><a href="/privacy-policy" className="font-semibold underline"> Terms of Use.</a></span>
                        </p>

                        {/* Sign In Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="cursor-pointer w-full py-3 bg-primary border border-b-5 border-[#80ABC6] shadow-sm text-white font-medium rounded-xl hover:bg-secondary hover:border-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Signing In...
                                </div>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 w-full my-6">
                        <div className="flex-1 h-px bg-gray-300"></div>
                        <span className="text-gray-500 text-sm">or</span>
                        <div className="flex-1 h-px bg-gray-300"></div>
                    </div>

                    {/* Google Sign In Button */}
                    <button
                        onClick={handleGoogleSignIn}
                        disabled={loading}
                        className="cursor-pointer w-fit py-3 px-4 border border-b-3 border-[#F0EEE9] shadow-sm rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FcGoogle className="size-6" />
                        <span className="text-gray font-medium text-md">
                            {loading ? "Signing in..." : "Sign in with Google"}
                        </span>
                    </button>

                    <h3 className="mt-6 font-normal text-md text-gray">Don’t have an account yet? <span><a href="/signup" className="font-semibold text-black">Sign Up</a></span></h3>
                </div>
            </div>
        </div>
    )
}

export default SignIn;