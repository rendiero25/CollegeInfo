import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { collection, query, orderBy, limit, getDocs, doc, updateDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config.js";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";

import SignUpImg from "../assets/pear/have-an-account.png"

const SignUp = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [emailUpdates, setEmailUpdates] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const getNextUserId = async () => {
        try {
            // Query untuk mendapatkan user dengan ID terakhir
            const usersRef = collection(db, "users");
            const querySnapshot = await getDocs(usersRef);

            if (querySnapshot.empty) {
                return "user01"; // Jika tidak ada user, mulai dari user01
            }

            // Cari ID dengan nomor terbesar
            let maxNumber = 0;
            querySnapshot.forEach((doc) => {
                const docId = doc.id;
                if (docId.startsWith("user")) {
                    const number = parseInt(docId.replace("user", ""));
                    if (!isNaN(number) && number > maxNumber) {
                        maxNumber = number;
                    }
                }
            });

            // Increment untuk user baru
            const nextNumber = maxNumber + 1;
            const nextId = `user${nextNumber.toString().padStart(2, "0")}`;

            return nextId;
        } catch (error) {
            console.error("Error getting next user ID:", error);
            throw error;
        }
    };

    const updateUserEmail = async (email) => {
        try {
            const nextUserId = await getNextUserId();
            const userRef = doc(db, "users", nextUserId);

            // Cek apakah document sudah ada, jika belum buat baru
            try {
                await updateDoc(userRef, {
                    email: email
                });
            } catch (updateError) {
                // Jika document belum ada, buat document baru
                if (updateError.code === 'not-found') {
                    await setDoc(userRef, {
                        email: email
                    });
                } else {
                    throw updateError;
                }
            }

            console.log(`User ${nextUserId} email updated to: ${email}`);
            return nextUserId;
        } catch (error) {
            console.error("Error updating user email:", error);
            throw error;
        }
    };

    const handleEmailSignUp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // 1. Buat user authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log("User created:", userCredential.user);

            // 2. Update email di document user dengan ID increment
            const userId = await updateUserEmail(email);
            console.log(`User document ${userId} updated with email`);

            // Redirect ke dashboard
            navigate("/dashboard-user");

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

            // Update email di document user dengan ID increment
            const userId = await updateUserEmail(result.user.email);
            console.log(`User document ${userId} updated with email`);

            // Redirect ke dashboard
            navigate("/dashboard-user");
        } catch (error) {
            console.error("Detailed error:", error.code, error.message);
            // Jangan tampilkan error jika user menutup popup secara sengaja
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
        <div className="container mx-auto flex justify-center items-center h-[calc(100vh-140px)]">
            <div className="px-6 sm:px-12 flex flex-col justify-between items-center gap-6">
                <div className="flex flex-row justify-between items-center gap-2">
                    <img src={SignUpImg} alt="pearsignin" className="w-10"/>
                    <h2 className="text-secondary font-bold text-3xl sm:text-4xl">Create an Account</h2>
                </div>

                <div className="flex flex-col justify-between items-center gap-2 max-w-md">
                    {error && (
                        <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleEmailSignUp} className="w-full flex flex-col gap-8">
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