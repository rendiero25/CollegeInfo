import {useLocation, useNavigate} from "react-router-dom";

import LogoPear from "../assets/pear/PEAR_LOGO.png"

const Footer = () => {

    const location = useLocation();
    const navigate = useNavigate();

    const visibleFooter = [
        "/", 
        "/explore-colleges", 
        "/explore-majors",
        "/explore-scholarships", 
        "/about", 
        "/contact",
        "/university/:id",
        "/scholarship/:id"
    ];
    const isVisibleFooter = visibleFooter.includes(location.pathname);

    return(
        <div className="container mx-auto">
            {isVisibleFooter && (
                <div className="flex flex-col justify-between items-center gap-4 pb-6">
                    <div className="w-full px-6 sm:px-12 lg:px-20 3xl:px-0 2xl:py-4 flex flex-col lg:flex-row justify-between items-center gap-15">
                        <div className="flex flex-col justify-between items-center lg:items-start gap-4 lg:max-w-xs">
                            <img src={LogoPear} alt="logopear" className="w-25"/>

                            <p className="text-black text-lg font-semibold text-center lg:text-start">Find the right college for you and create your list and get your dream college! </p>

                            <div className="flex flex-col justify-between items-center lg:items-start gap-2 w-full">
                                <h3 className="text-black text-md font-reguler">Subscribe to Newsletter</h3>
                                <div className="flex flex-col lg:flex-row gap-2 w-full">
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />

                                    <button className="px-6 py-2 bg-primary text-black font-medium rounded-md cursor-pointer hover:bg-secondary hover:text-white transition-colors duration-500">
                                        Subscribe
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="w-full xl:pl-15">
                            <ul className="flex flex-col lg:flex-row w-full justify-center items-center gap-10 font-bold text-black text-xl cursor-pointer text-center">
                                <li onClick={() => navigate("/")}>Home</li>
                                <li onClick={() => navigate("/explore-colleges")}>Explore Colleges</li>
                                <li onClick={() => navigate("/explore-majors")}>Explore Majors</li>
                                <li onClick={() => navigate("/explore-scholarships")}>Explore Scholarships</li>
                                <li onClick={() => navigate("/about")}>About</li>
                                <li onClick={() => navigate("/contact")}>Contact</li>
                            </ul>
                        </div>

                        <div className="flex flex-col justify-between items-center lg:items-end gap-2">
                            <h3 className="text-black font-reguler text-xl text-center lg:text-end w-auto">hello@pear.co.id</h3>
                            <h3 className="text-black font-reguler text-xl text-center lg:text-end w-auto">+62 812 1234 5678</h3>
                            <p className="text-black font-reguler text-xl text-center lg:text-end w-auto" >3891 Ranchview Dr. Richardson, Jakarta Indonesia 12334</p>
                        </div>
                    </div>

                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 w-full">
                        <div className="w-full border-t-1 border-black px-6 sm:px-12" />
                    </div>

                    <p className="text-black font-reguler text-lg text-center">Copyright &copy; 2025 Pear. All rights reserved. Developed by
                        <span>
                    <a href="https://www.rendiero.dev" className="font-bold"> Rendiero</a>
                </span>
                    </p>
                </div>
            )}
        </div>
    )
}

export default Footer;