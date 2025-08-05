import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaCheckCircle, FaSignInAlt } from "react-icons/fa";

const ResetPasswordSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');

    useEffect(() => {
        // Auto redirect to signin after 10 seconds
        const timer = setTimeout(() => {
            navigate('/signin');
        }, 10000);

        return () => clearTimeout(timer);
    }, [navigate]);

    // If not a password reset action, redirect
    if (mode !== 'resetPassword' || !oobCode) {
        navigate('/signin');
        return null;
    }

    return (
        <div className="container min-h-screen mx-auto flex justify-center items-center h-[calc(100vh-140px)]">
            <div className="px-6 sm:px-12 flex flex-col justify-between items-center gap-6 max-w-md">
                
                {/* Success Icon */}
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <FaCheckCircle className="text-green-600 text-2xl" />
                </div>

                {/* Success Message */}
                <div className="text-center">
                    <h2 className="text-secondary font-bold text-3xl mb-4">Password Reset Successful!</h2>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        Your password has been successfully reset. You can now sign in to your account using your new password.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex flex-col gap-4">
                    <button
                        onClick={() => navigate('/signin')}
                        className="w-full py-3 px-4 bg-primary border border-b-5 border-[#80ABC6] text-white font-medium rounded-xl hover:bg-secondary hover:border-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-500 flex items-center justify-center gap-2"
                    >
                        <FaSignInAlt className="text-sm" />
                        Continue to Sign In
                    </button>
                    
                    <p className="text-center text-xs text-gray-500">
                        You will be automatically redirected to the sign in page in 10 seconds.
                    </p>
                </div>

                {/* Security Notice */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 w-full">
                    <p className="text-xs text-blue-700 text-center">
                        <strong>Security Tip:</strong> Make sure to choose a strong password that you haven't used before.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordSuccess;
