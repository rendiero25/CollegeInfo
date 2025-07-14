
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { currentUser, userRole, loading } = useAuth();

    // Show loading while checking authentication
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
            </div>
        );
    }

    // If user is not authenticated, redirect to signin
    if (!currentUser) {
        return <Navigate to="/signin" replace />;
    }

    // If user role is not allowed, redirect to appropriate dashboard
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
        // Redirect based on user role
        const redirectPath = userRole === 'admin' ? '/dashboard-admin' : 
                           userRole === 'parent' ? '/dashboard-parent' : '/dashboard-student';
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};

export default ProtectedRoute;