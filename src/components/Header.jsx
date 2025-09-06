import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config.js";
import NotificationDropdown from "./NotificationDropdown.jsx";

import LogoPear from "../assets/pear/PEAR_LOGO.png"
import { CgMenuGridO } from "react-icons/cg";
import { IoCloseSharp } from "react-icons/io5";
import { FaUserGraduate } from "react-icons/fa6";
import { RxDividerVertical } from "react-icons/rx";
import {useNavigate, useLocation} from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { FaUserShield } from "react-icons/fa";

const Header = ({ onOpenChat }) => {

    const [isOpen, setIsOpen] = useState(false);
    const [userData, setUserData] = useState(null);
    const toggleMenu = () => {setIsOpen(true)}
    const closeMenu = () => {setIsOpen(false)}

    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser, userRole, logout, loading } = useAuth();

    // Fetch user data when currentUser changes with real-time updates
    useEffect(() => {
        let unsubscribe = null;

        if (currentUser) {
            try {
                // Set up real-time listener for user document
                const userDocRef = doc(db, "users", currentUser.uid);
                unsubscribe = onSnapshot(userDocRef, (userDoc) => {
                    if (userDoc.exists()) {
                        setUserData(userDoc.data());
                        console.log('Header: User data updated in real-time', userDoc.data());
                    } else {
                        setUserData(null);
                    }
                }, (error) => {
                    console.error("Error listening to user data:", error);
                    
                    // Handle specific Firebase errors gracefully
                    if (error.code === 'permission-denied') {
                        console.warn('Permission denied when fetching user data. Please check if you are signed in and Firebase Security Rules are configured properly.');
                        // Show user-friendly message
                        if (window.location.pathname.includes('dashboard')) {
                            console.warn('Redirecting to login due to permission error...');
                        }
                    } else if (error.code === 'unavailable') {
                        console.warn('Firebase service unavailable. Retrying later...');
                    }
                    
                    // Set userData to null on error to prevent UI issues
                    setUserData(null);
                });
            } catch (error) {
                console.error("Error setting up user data listener:", error);
                setUserData(null);
            }
        } else {
            setUserData(null);
        }

        // Cleanup function to unsubscribe from listener
        return () => {
            if (unsubscribe) {
                unsubscribe();
                console.log('Header: Unsubscribed from user data listener');
            }
        };
    }, [currentUser]);

    const handleSignOut = async () => {
        try {
            await logout();
            navigate("/");
            closeMenu(); // Close mobile menu if open
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    const handleAuthClick = () => {
        if (currentUser) {
            // Prevent navigation if user is on onboarding page
            if (location.pathname === '/onboarding') {
                console.log('Navigation prevented: User is completing onboarding');
                return;
            }
            
            // Navigate based on user role
            if (userRole === 'admin') {
                navigate("/dashboard-admin");
            } else if (userRole === 'parent') {
                navigate("/dashboard-parent");
            } else {
                navigate("/dashboard-student");
            }
        } else {
            navigate("/signin");
        }
        closeMenu(); // Close mobile menu if open
    };

    const handleSignUpClick = () => {
        if (currentUser) {
            handleSignOut();
        } else {
            navigate("/signup");
        }
        closeMenu(); // Close mobile menu if open
    };

    const getDisplayName = () => {
        if (!currentUser) return "Sign In";

        // Show loading state while role is being determined
        if (loading || userRole === null) {
            return "Loading...";
        }

        if (userRole === 'admin') {
            return "Admin";
        } else {
            // Check if user has a full name (name field) in their profile
            if (userData && userData.name && userData.name.trim() !== '') {
                return userData.name;
            } else {
                // If no name is set, show "Hello, User!"
                return "Hello, User!";
            }
        }
    };

    return(
        <div className="container mx-auto relative z-50">
            <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 py-7 justify-between items-center">
                <div className="flex flex-row justify-between items-center">
                    <img src={LogoPear} alt="logopear" className="w-25 cursor-pointer" onClick={() => navigate("/")}/>

                    <div className="hidden xl:flex">
                        <ul className="flex flex-row w-full justify-between items-center gap-6 2xl:gap-8 font-medium text-black text-lg">
                            <li onClick={() => navigate("/")} className="cursor-pointer">Home</li>
                            <li onClick={() => navigate("/explore-colleges")} className="cursor-pointer">Colleges</li>
                            <li onClick={() => navigate("/explore-majors")} className="cursor-pointer">Majors</li>
                            <li onClick={() => navigate("/explore-scholarships")} className="cursor-pointer">Scholarships</li>
                            <li onClick={() => navigate("/ranking")} className="cursor-pointer">Ranking</li>
                            <li onClick={() => navigate("/about")} className="cursor-pointer">About</li>
                            <li onClick={() => navigate("/contact")} className="cursor-pointer">Contact</li>
                        </ul>
                    </div>

                    <div onClick={toggleMenu} className="xl:hidden">
                        <CgMenuGridO className="size-8" />
                    </div>

                    <div className="hidden lg:flex flex-row justify-between items-center w-full lg:w-auto gap-1">
                        {/* Unified Notification Dropdown - Shows both regular and chat notifications */}
                        {currentUser && <NotificationDropdown onOpenChat={onOpenChat} />}

                        <div onClick={handleAuthClick} className="flex flex-row justify-between items-center gap-2 hover:text-blue-600 transition-colors">
                            {userRole === 'admin' ? (
                                <FaUserShield className="size-5 text-black"/>
                            ) : (
                                <FaUserGraduate className="size-5 text-black"/>
                            )}
                            <h3 className="text-black text-lg font-medium cursor-pointer">
                                {getDisplayName()}
                            </h3>
                        </div>

                        <RxDividerVertical className="size-[2rem] text-black" />

                        <div onClick={handleSignUpClick} className="flex flex-row justify-between items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors">
                            {currentUser && <BiLogOut className="size-5 text-black"/>}
                            <span className="text-black text-lg font-medium">
                                {currentUser ? "Sign Out" : "Sign Up"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {isOpen && (
                <div className="xl:hidden z-90 fixed inset-0 bg-gradient-to-br from-secondary to-primary w-screen min-h-screen flex flex-col justify-between items-start px-6 py-10 sm:px-12">
                    <div className="flex flex-row justify-between items-center w-full">
                        <img src={LogoPear} alt="logopear" className="w-25"/>

                        <IoCloseSharp onClick={closeMenu} className="size-8 text-white" />
                    </div>

                    <div className="flex flex-col gap-8">

                        <ul className="flex flex-col justify-between items-start text-white font-light text-5xl gap-5">
                            <li onClick={() => { navigate("/"); closeMenu(); }}>Home</li>
                            <li onClick={() => { navigate("/explore-colleges"); closeMenu(); }}>Colleges</li>
                            <li onClick={() => { navigate("/explore-majors"); closeMenu(); }}>Majors</li>
                            <li onClick={() => { navigate("/explore-scholarships"); closeMenu(); }}>Scholarships</li>
                            <li onClick={() => { navigate("/ranking"); closeMenu(); }}>Ranking</li>
                            <li onClick={() => { navigate("/about"); closeMenu(); }}>About</li>
                            <li onClick={() => { navigate("/contact"); closeMenu(); }}>Contact</li>
                        </ul>
                    </div>

                    <div className="flex flex-col justify-between items-start gap-6 w-full">
                        <div onClick={handleAuthClick} className="flex flex-row justify-between items-center gap-2 hover:text-gray-200 transition-colors">
                            {userRole === 'admin' ? (
                                <FaUserShield className="size-5 text-white"/>
                            ) : (
                                <FaUserGraduate className="size-5 text-white"/>
                            )}
                            <h3 className="text-white text-xl font-regular">
                                {getDisplayName()}
                            </h3>
                        </div>

                        <div className="border-1 border-white w-5"></div>

                        <div onClick={handleSignUpClick} className="flex flex-row justify-between items-center gap-2 cursor-pointer hover:text-gray-200 transition-colors">
                            {currentUser && <BiLogOut className="size-5 text-white"/>}
                            <span className="text-white text-xl font-regular">
                                {currentUser ? "Sign Out" : "Sign Up"}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Header;