import { useState, useEffect } from "react";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendEmailVerification, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config.js";
import { FaEye, FaEyeSlash, FaUser, FaUsers } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, useLocation } from "react-router-dom";

import SignUpImg from "../assets/pear/have-an-account.png"

const SignUp = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student"); // Default to student
    const [emailUpdates, setEmailUpdates] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState(""); // For info messages
    const navigate = useNavigate();
    const location = useLocation();

    // Check if there's a message from SignIn page
    useEffect(() => {
        if (location.state?.message) {
            setInfo(location.state.message);
        }
        if (location.state?.googleEmail) {
            setEmail(location.state.googleEmail);
        }
    }, [location.state]);

    const createUserDocument = async (user) => {
        try {
            // Use Firebase Auth UID as document ID
            const userRef = doc(db, "users", user.uid);
            
            // Create user document with all required fields
            const userData = {
                email: user.email,
                name: user.displayName || '',
                phone: '',
                dateOfBirth: '',
                role: role, // Use selected role from state
                status: 'active',
                address: {
                    country: '',
                    province: '',
                    city: '',
                    district: ''
                },
                applicationStatus: {},
                preferences: [],
                emailVerified: user.emailVerified || false, // Set initial email verification status
                displayName: user.displayName || '',
                photoURL: user.photoURL || '',
                providerId: user.providerData[0]?.providerId || 'password',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            await setDoc(userRef, userData);
            console.log(`User document created with ID: ${user.uid}`);
            return user.uid;
        } catch (error) {
            console.error("Error creating user document:", error);
            throw error;
        }
    };

    const handleEmailSignUp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // 1. Create user authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log("User created:", userCredential.user);

            // 2. Send email verification
            await sendEmailVerification(userCredential.user);
            console.log("Email verification sent");

            // 3. Create user document using Firebase Auth UID with emailVerified false
            const userId = await createUserDocument(userCredential.user);
            console.log(`User document ${userId} created`);

            // 4. Sign out user immediately so they can't access dashboard
            await signOut(auth);
            console.log("User signed out for email verification");

            // 5. Redirect to verify email page
            navigate("/verify-email", { 
                state: { 
                    email: email,
                    message: "Registration successful! Please check your email for verification link." 
                }
            });

        } catch (error) {
            setError(error.message);
            console.error("Sign up error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setLoading(true);
        setError("");

        try {
            const provider = new GoogleAuthProvider();
            console.log("Attempting Google sign in...");
            const result = await signInWithPopup(auth, provider);
            console.log("Google sign up successful:", result.user);

            // For Google users, email is usually already verified
            // But we still follow the same flow for consistency
            if (!result.user.emailVerified) {
                await sendEmailVerification(result.user);
                console.log("Email verification sent for Google user");
            }

            // Create user document using Firebase Auth UID
            const userId = await createUserDocument(result.user);
            console.log(`User document ${userId} created`);

            // If email not verified, sign out and redirect to verify page
            if (!result.user.emailVerified) {
                await signOut(auth);
                console.log("Google user signed out for email verification");
                
                navigate("/verify-email", { 
                    state: { 
                        email: result.user.email,
                        message: "Registration successful! Please check your email for verification link." 
                    }
                });
            } else {
                // If already verified (typical for Google), redirect to dashboard
                if (role === 'student') {
                    navigate("/dashboard-student");
                } else if (role === 'parent') {
                    navigate("/dashboard-parent");
                } else {
                    navigate("/dashboard-student");
                }
            }
        } catch (error) {
            console.error("Detailed error:", error.code, error.message);
            // Don't show error if user intentionally closed popup
            if (error.code === 'auth/popup-closed-by-user') {
                console.log("User cancelled Google sign-in");
                // Tidak menampilkan error message
            } else {
                // Tampilkan error untuk kasus lain
                setError(`Google Sign-in Error: ${error.message}`);
            }

        } finally {
            setLoading(false);
        }
    };

    return(
        <div className="container mx-auto flex justify-center items-center 2xl:h-[calc(100vh-140px)]">
            <div className="px-6 sm:px-12 py-5 3xl:py-0 flex flex-col justify-between items-center gap-6">
                
                <div className="flex flex-row justify-between items-center gap-2">
                    <img src={SignUpImg} alt="pearsignin" className="w-10"/>
                    <h2 className="text-secondary font-bold text-3xl sm:text-4xl">Create an Account</h2>
                </div>

                <div className="flex flex-col justify-between items-center gap-2 max-w-md">
                    {info && (
                        <div className="w-full p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded-md">
                            {info}
                        </div>
                    )}

                    {error && (
                        <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleEmailSignUp} className="w-full flex flex-col gap-8">
                        <div className="flex flex-col justify-between items-center gap-2">
                            {/* Role Selection */}
                            <div className="flex flex-col gap-2 w-full">
                                <label className="text-sm font-medium text-gray-700 mb-2">Select your role:</label>
                                <div className="flex gap-4 w-full">
                                    <label className={`flex-1 flex items-center justify-center gap-3 p-2 border-2 rounded-xl cursor-pointer transition-all ${
                                        role === 'student' 
                                            ? 'border-blue-500 bg-blue-50 text-blue-700' 
                                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                                    }`}>
                                        <input
                                            type="radio"
                                            value="student"
                                            checked={role === 'student'}
                                            onChange={(e) => setRole(e.target.value)}
                                            className="sr-only"
                                        />
                                        <FaUser className="w-3 h-3" />
                                        <span className="font-medium">Student</span>
                                    </label>
                                    
                                    <label className={`flex-1 flex items-center justify-center gap-3 p-2 border-2 rounded-xl cursor-pointer transition-all ${
                                        role === 'parent' 
                                            ? 'border-purple-500 bg-purple-50 text-purple-700' 
                                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                                    }`}>
                                        <input
                                            type="radio"
                                            value="parent"
                                            checked={role === 'parent'}
                                            onChange={(e) => setRole(e.target.value)}
                                            className="sr-only"
                                        />
                                        <FaUsers className="w-5 h-5" />
                                        <span className="font-medium">Parent</span>
                                    </label>
                                </div>
                            </div>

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
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Email Updates Checkbox */}
                        <div className="flex flex-col gap-4">
                            <label className="flex items-start self-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={emailUpdates}
                                    onChange={(e) => setEmailUpdates(e.target.checked)}
                                    className="w-4 h-4 mt-1 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <span className="font-normal text-sm text-gray leading-relaxed">
                                    Sign up for emails to get updates from Pear on colleges
                                </span>
                            </label>
                        </div>

                        {/* Terms and Privacy Policy */}
                        <p className="text-sm font-normal text-gray text-center max-w-md 2xl:max-w-xs self-center">
                            By signing up, you agree to Pear's
                            <span><a href="/privacy-policy" className="font-semibold underline"> Privacy Policy</a></span> and
                            <span><a href="/terms-of-use" className="font-semibold underline"> Terms of Use.</a></span>
                        </p>

                        {/* Sign Up Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="cursor-pointer w-full py-3 bg-primary border border-b-5 border-[#80ABC6] shadow-sm text-white font-medium rounded-xl hover:bg-secondary hover:border-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 w-full my-6">
                        <div className="flex-1 h-px bg-gray-300"></div>
                        <span className="text-gray-500 text-sm">or</span>
                        <div className="flex-1 h-px bg-gray-300"></div>
                    </div>

                    {/* Google Sign Up Button */}
                    <button
                        onClick={handleGoogleSignUp}
                        disabled={loading}
                        className="cursor-pointer w-fit py-3 px-4 border border-b-3 border-[#F0EEE9] shadow-sm rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FcGoogle className="size-6" />
                        <span className="text-gray font-medium text-md">Create Account with Google</span>
                    </button>

                    <h3 className="mt-6 font-normal text-md text-gray">Don’t have an account yet? <span><a href="/signin" className="font-semibold text-black">Sign In</a></span></h3>
                </div>
            </div>
        </div>
    )
}

export default SignUp;