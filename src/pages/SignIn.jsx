import { useState } from "react";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase/config.js";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

import SignInImg from "../assets/pear/welcome-back.png"

const SignIn = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [keepSignedIn, setKeepSignedIn] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleEmailSignIn = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("User signed in:", userCredential.user);
            // Redirect atau handle success
        } catch (error) {
            setError(error.message);
            console.error("Sign in error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError("");

        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            console.log("Google sign in successful:", result.user);
            // Redirect atau handle success
        } catch (error) {
            console.error("Google sign in error:", error);

            // Jangan tampilkan error jika user menutup popup secara sengaja
            if (error.code === 'auth/popup-closed-by-user') {
                console.log("User cancelled Google sign-in");
                // Tidak menampilkan error message
            } else {
                // Tampilkan error untuk kasus lain
                setError(error.message);
            }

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


                        {/* Checkbox and Forgot Password */}
                        <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={keepSignedIn}
                                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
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
                            {loading ? "Signing In..." : "Sign In"}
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
                        <span className="text-gray font-medium text-md">Sign in with Google</span>
                    </button>

                    <h3 className="mt-6 font-normal text-md text-gray">Don’t have an account yet? <span><a href="/signup" className="font-semibold text-black">Sign Up</a></span></h3>
                </div>
            </div>
        </div>
    )
}

export default SignIn;