import {BrowserRouter as Router, Routes, Route, BrowserRouter} from "react-router-dom"
import AuthProvider from "./context/AuthContext.jsx"


import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"
import Index from "./pages/index.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
import DashboardUser from "./pages/DashboardUser.jsx"

const App = () => {



    return(
        <AuthProvider>
            <BrowserRouter>
                <Header />
                <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/dashboard-user" element={<DashboardUser />} />
                </Routes>
                <Footer />
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App;