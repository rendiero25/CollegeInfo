import { Routes, Route, BrowserRouter} from "react-router-dom"
import { useState } from "react"
import AuthProvider from "./context/AuthContext.jsx"
import ProtectedRoute from "./components/ProtectedRoutes.jsx";

import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"
import ChatWidget from "./components/ChatWidget.jsx"
import Index from "./pages/index.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
import ForgetPassword from "./pages/ForgetPassword.jsx"
import ResetPasswordSuccess from "./pages/ResetPasswordSuccess.jsx"
import VerifyEmail from "./pages/VerifyEmail.jsx"
import OnboardingPage from "./pages/OnboardingPage.jsx"
import DashboardStudent from "./pages/DashboardStudent.jsx"
import DashboardParent from "./pages/DashboardParent.jsx"
import AuthDebugPanel from "./components/AuthDebugPanel.jsx"
import DashboardAdmin from "./pages/DashboardAdmin.jsx"
import ExploreColleges from "./pages/ExploreColleges.jsx"
import ExploreMajors from "./pages/ExploreMajors.jsx"
import MajorDetail from "./pages/MajorDetail.jsx"
import ExploreScholarships from "./pages/ExploreScholarships.jsx"
import UniversityProfile from "./pages/UniversityProfile.jsx"
import ScholarshipProfile from "./pages/ScholarshipProfile.jsx"
import About from "./pages/About.jsx"
import Contact from "./pages/Contact.jsx"
import Ranking from "./pages/Ranking.jsx"

// Import test utilities for debugging (development only)
import { testSynchronization, testAddScholarshipToUniversity, testRemoveScholarshipFromUniversity } from "./utils/testSync.js";
import { SyncService } from "./services/SyncService.js";

// Expose test functions to global window object for debugging
if (import.meta.env.DEV) {
    window.testSync = testSynchronization;
    window.testAddScholarship = testAddScholarshipToUniversity;
    window.testRemoveScholarship = testRemoveScholarshipFromUniversity;
    window.SyncService = SyncService;
    console.log('🔧 Debug tools available:');
    console.log('  - window.testSync() - Run full synchronization test');
    console.log('  - window.testAddScholarship(universityId, scholarshipName) - Test adding scholarship');
    console.log('  - window.testRemoveScholarship(universityId, scholarshipName) - Test removing scholarship');
    console.log('  - window.SyncService - Access to all sync methods');
}

const App = () => {
    const [chatOpen, setChatOpen] = useState(false);

    const handleOpenChat = () => {
        setChatOpen(true);
    };

    const handleChatOpenChange = (isOpen) => {
        // Only update state if it's actually different to prevent loops
        setChatOpen(prevState => {
            if (prevState !== isOpen) {
                return isOpen;
            }
            return prevState;
        });
    };

    return(
        <AuthProvider>
            <BrowserRouter>
                <Header onOpenChat={handleOpenChat} />
                <AuthDebugPanel />
                <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/forgot-password" element={<ForgetPassword />} />
                    <Route path="/reset-password-success" element={<ResetPasswordSuccess />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route 
                        path="/onboarding" 
                        element={
                            <ProtectedRoute>
                                <OnboardingPage />
                            </ProtectedRoute>
                        } 
                    />

                    <Route
                        path="/dashboard-student"
                        element={
                            <ProtectedRoute allowedRoles={['student']}>
                                <DashboardStudent />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/dashboard-parent"
                        element={
                            <ProtectedRoute allowedRoles={['parent']}>
                                <DashboardParent />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Routes - Only Admins */}
                    <Route
                        path="/dashboard-admin"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Sub-routes */}
                    <Route
                        path="/admin/universities"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/scholarships"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/chats"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/metadata"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <DashboardAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="/explore-colleges" element={<ExploreColleges />} />
                    <Route path="/explore-majors" element={<ExploreMajors />} />
                    <Route path="/major/:universityId/:majorName" element={<MajorDetail />} />
                    <Route path="/university/:id" element={<UniversityProfile />} />
                    <Route path="/explore-scholarships" element={<ExploreScholarships />} />
                    <Route path="/scholarship/:id" element={<ScholarshipProfile />} />
                    <Route path="/ranking" element={<Ranking />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                </Routes>
                <Footer />
                <ChatWidget forceOpen={chatOpen} onOpenChange={handleChatOpenChange} />
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App;