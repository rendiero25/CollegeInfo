
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { currentUser, userRole, loading } = useAuth();

    // Debug logging
    console.log('🔍 ProtectedRoute - loading:', loading);
    console.log('🔍 ProtectedRoute - currentUser:', currentUser?.email);
    console.log('🔍 ProtectedRoute - userRole:', userRole);
    console.log('🔍 ProtectedRoute - allowedRoles:', allowedRoles);
    console.log('🔍 ProtectedRoute - role check:', allowedRoles.includes(userRole));

    // Show loading while checking authentication
    if (loading) {
        console.log('🔍 ProtectedRoute - showing loading screen');
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
            </div>
        );
    }

    // If user is not authenticated, redirect to signin
    if (!currentUser) {
        console.log('🔍 ProtectedRoute - no current user, redirecting to signin');
        return <Navigate to="/signin" replace />;
    }

    // If user role is not allowed, redirect to appropriate dashboard
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
        console.log('🔍 ProtectedRoute - role not allowed, redirecting based on role');
        
        // Special logging for parent role
        if (userRole === 'parent') {
            console.log('🔍 ProtectedRoute - ✅ PARENT ROLE DETECTED, redirecting to parent dashboard');
        }
        
        // Redirect based on user role
        const redirectPath = userRole === 'admin' ? '/dashboard-admin' : 
                           userRole === 'parent' ? '/dashboard-parent' : '/dashboard-student';
        console.log('🔍 ProtectedRoute - redirecting to:', redirectPath);
        return <Navigate to={redirectPath} replace />;
    }

    console.log('🔍 ProtectedRoute - access granted, rendering children');
    return children;
};

export default ProtectedRoute;