import {BrowserRouter as Router, Routes, Route, BrowserRouter} from "react-router-dom"
import AuthProvider from "./context/AuthContext.jsx"
import ProtectedRoute from "./components/ProtectedRoutes.jsx";

import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"
import Index from "./pages/index.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
import DashboardUser from "./pages/DashboardUser.jsx"
import DashboardAdmin from "./pages/DashboardAdmin.jsx"
import ExploreColleges from "./pages/ExploreColleges.jsx"
import ExploreScholarships from "./pages/ExploreScholarships.jsx"
import About from "./pages/About.jsx"
import Contact from "./pages/Contact.jsx"

const App = () => {
    return(
        <AuthProvider>
            <BrowserRouter>
                <Header />
                <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />

                    <Route
                        path="/dashboard-user"
                        element={
                            <ProtectedRoute allowedRoles={['user']}>
                                <DashboardUser />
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

                    <Route path="/explore-colleges" element={<ExploreColleges />} />
                    <Route path="/explore-scholarships" element={<ExploreScholarships />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                </Routes>
                <Footer />
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App;