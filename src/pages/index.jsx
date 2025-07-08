import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../firebase/config';

import Banner from "../components/Banner.jsx"
import SecondBanner from "../components/SecondBanner.jsx"
import BannerCTA from "../components/BannerCTA.jsx";

import BannerBg from "../assets/images/contents/bannerindex1.png"
import IfErrorImg from "../assets/images/universities/iferror.png"
import { BiBook } from "react-icons/bi";
import { BiCrown } from "react-icons/bi";
import { BiAbacus } from "react-icons/bi";
import { BiCertification } from "react-icons/bi";
import SearchIcon from "../assets/images/contents/search.png";
import DocsIcon from "../assets/images/contents/Docs.png";
import BookmarkIcon from "../assets/images/contents/Bookmark.png";
import ParentsIcon from "../assets/images/contents/Parents.png";
import BagIcon from "../assets/images/contents/bag.png";

const Index = () => {

    const [universities, setUniversities] = useState([]);
    const [rankingOneUniversities, setRankingOneUniversities] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch universities data from Firebase
    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                const universitiesCollection = collection(db, 'universities');
                const universitiesSnapshot = await getDocs(universitiesCollection);
                const universitiesData = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setUniversities(universitiesData.slice(0, 10)); // Top 10 universities
                setLoading(false);
            } catch (error) {
                console.error('Error fetching universities:', error);
                setLoading(false);
            }
        };

        const fetchRankingOneUniversities = async () => {
            try {
                const q = query(
                    collection(db, 'universities'),
                    where('ranking', '==', 1),
                    limit(10)
                );
                const querySnapshot = await getDocs(q);
                const rankingOneData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setRankingOneUniversities(rankingOneData);
            } catch (error) {
                console.error('Error fetching ranking 1 universities:', error);
            }
        };

        fetchUniversities();
        fetchRankingOneUniversities();
    }, []);

    // Function to format majors with spacing and limit to 3
    const formatMajors = (majors) => {
        if (!majors || !Array.isArray(majors)) return 'University majors';

        // Handle new format: array of {majorName, majorRanking}
        let majorNames = [];
        if (majors.length > 0) {
            if (typeof majors[0] === 'object' && majors[0].majorName) {
                // New format
                majorNames = majors.map(major => major.majorName);
            } else {
                // Old format (array of strings)
                majorNames = majors;
            }
        }

        const displayMajors = majorNames.slice(0, 2);
        const formattedMajors = displayMajors.join(', ');

        return majorNames.length > 2 ? `${formattedMajors}, etc` : formattedMajors;
    };

    const formatPrograms = (programs) => {
        if (!programs || !Array.isArray(programs)) return 'University programs';

        const displayPrograms = programs.slice(0, 2);
        const formattedPrograms = displayPrograms.join(', ');

        return programs.length > 3 ? `${formattedPrograms} , etc` : formattedPrograms;
    };

    // Function to format requirement scores
    const formatRequirementScores = (requirementScores) => {
        if (!requirementScores || typeof requirementScores !== 'object') {
            return 'University requirement scores';
        }

        const scores = [];

        if (requirementScores.IELTS) {
            scores.push(`IELTS: ${requirementScores.IELTS}`);
        }
        if (requirementScores.TOEFL) {
            scores.push(`TOEFL: ${requirementScores.TOEFL}`);
        }
        if (requirementScores.SAT) {
            scores.push(`SAT: ${requirementScores.SAT}`);
        }
        if (requirementScores.GPA) {
            scores.push(`GPA: ${requirementScores.GPA}`);
        }
        if (requirementScores.GMAT) {
            scores.push(`GMAT: ${requirementScores.GMAT}`);
        }
        if (requirementScores.GRE) {
            scores.push(`GRE: ${requirementScores.GRE}`);
        }

        return scores.length > 0 ? scores.join(' , ') : 'No requirement scores available';
    };

    return(
        <div className="w-full flex-col justify-between items-center">
            <div className="flex flex-col gap-10 lg:gap-20">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Plan for Life After High School"
                    bannerSubTitleClassName="text-white font-semibold text-lg"
                    bannerSubTitle="Create your list and get your dream college!"
                    buttonNavigation="/explore-colleges"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Show all college">
                </Banner>

                <div className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                        <div className="flex flex-col justify-between items-center">
                            <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                                <div className="flex flex-col justify-between items-start gap-2">
                                    <h3 className="text-2xl sm:text-3xl text-black font-bold">Find the right college for you</h3>
                                    <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                        Not sure where to start? Let us help you discover and compare the best universities that
                                        align with your passion and career goals.
                                    </h4>
                                </div>

                                <div className="flex flex-col justify-between items-start gap-4 w-full">
                                    <h4 className="text-lg text-black font-semibold">Newly added universities</h4>

                                    <div className="w-full">
                                        <div className="w-full">
                                            {loading ? (
                                                <div className="flex justify-center items-center h-48">
                                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <Swiper
                                                        modules={[Navigation, Pagination, Autoplay]}
                                                        spaceBetween={20}
                                                        slidesPerView={1}
                                                        navigation={{
                                                            nextEl: '.custom-next',
                                                            prevEl: '.custom-prev',
                                                        }}
                                                        pagination={{
                                                            el: '.custom-pagination',
                                                            clickable: true,
                                                            bulletClass: 'custom-bullet',
                                                            bulletActiveClass: 'custom-bullet-active',
                                                        }}
                                                        autoplay={{
                                                            delay: 5000,
                                                            disableOnInteraction: false,
                                                        }}
                                                        breakpoints={{
                                                            1280: {
                                                                slidesPerView: 2,
                                                            },
                                                        }}
                                                        className="university-swiper"
                                                    >
                                                        {universities.map((university) => (
                                                            <SwiperSlide key={university.id}>
                                                                <div className="flex justify-between items-start lg:items-center h-auto lg:h-[19.563rem] w-auto bg-white rounded-2xl border-1 border-gray2nd">
                                                                    <div className="flex flex-col lg:flex-row justify-between items-center rounded-2xl">
                                                                        <div className="w-full lg:w-7/10 py-2 2xl:py-4 px-4 2xl:px-8 flex flex-col justify-between items-start gap-4 rounded-l-2xl">
                                                                            <div className="flex flex-col justify-between items-start gap-1">
                                                                                <h3 className="font-bold text-xl text-black">
                                                                                    {university.name || 'University Name'}
                                                                                </h3>

                                                                                <h3 className="font-normal text-md 2xl:text-lg text-black">
                                                                                    {university.country || 'University Location'}
                                                                                </h3>

                                                                                <h3 className="font-normal text-xs text-black">
                                                                                    {university.description || 'University description'}
                                                                                </h3>
                                                                            </div>

                                                                            <div className="w-full border-1 border-dashed border-gray2nd"></div>

                                                                            <div className="flex flex-col justify-between items-start gap-2">
                                                                                <div className="flex flex-row justify-between items-center gap-2">
                                                                                    <BiCrown className="w-5 text-secondary" />
                                                                                    <h4 className="text-xs 2xl:text-sm font-bold text-black">Ranking</h4>
                                                                                    <h4 className="text-xs 2xl:text-sm font-normal text-black">
                                                                                        {university.ranking || 'University ranking'}
                                                                                    </h4>
                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiBook className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Majors</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm font-normal text-black">
                                                                                            {formatMajors(university.majors || 'University majors')}
                                                                                        </h4>
                                                                                    </div>

                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiAbacus className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Requirement Scores</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm text-black font-normal">
                                                                                            {formatRequirementScores(university.requirementScores)}
                                                                                        </h4>
                                                                                    </div>

                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiCertification className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Programs</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm text-black font-normal">
                                                                                            {formatPrograms(university.programs || 'Universities programs')}
                                                                                        </h4>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        <div className="w-3/10 h-full rounded-r-2xl">
                                                                            <div className="lg:relative h-full flex flex-col justify-start items-end rounded-r-2xl">
                                                                                <div className="hidden lg:flex h-full w-full rounded-r-2xl bg-yellow-500">
                                                                                    <img
                                                                                        src={university.imageURL || university.image || IfErrorImg}
                                                                                        alt={university.name || 'University'}
                                                                                        className="w-full h-[19.563rem] object-cover rounded-r-2xl"
                                                                                        onError={(e) => {
                                                                                            console.log('Image failed to load:', e.target.src);
                                                                                            e.target.onerror = null;
                                                                                            e.target.src = IfErrorImg;
                                                                                        }}
                                                                                    />
                                                                                </div>

                                                                                <div className="lg:absolute flex justify-between items-center p-4 self-center">
                                                                                    <button className="px-5 py-2 bg-secondary text-white text-sm font-bold rounded-full hover:bg-primary hover:text-black hover:font-bold cursor-pointer transition-colors duration-300">
                                                                                        Bookmark this
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        ))}
                                                    </Swiper>

                                                    {/* Custom Navigation Buttons */}
                                                    <button className="hidden lg:flex -mt-3 custom-prev absolute left-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white/50 cursor-pointer rounded-full shadow-lg items-center justify-center hover:bg-gray-50 transition-colors duration-200">
                                                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                        </svg>
                                                    </button>

                                                    <button className="hidden lg:flex -mt-3 custom-next absolute right-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white/50 cursor-pointer rounded-full shadow-lg items-center justify-center hover:bg-gray-50 transition-colors duration-200">
                                                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </button>

                                                    {/* Custom Pagination */}
                                                    <div className="custom-pagination flex justify-center items-center mt-6 gap-2"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <SecondBanner
                    fontColor="text-black"
                    secondBannerColor="bg-[#F0EEE9]"
                    title="Why Choose Us?"
                    subtitle="We are here to make it easier for you to get to your dream college"

                    icon1={SearchIcon}
                    icon1alt="Search Icon"
                    icon1title="Smart Search Filters"
                    icon1paragraf="Search by country, program, tuition, score & more"

                    icon2={DocsIcon}
                    icon2alt="Docs Icon"
                    icon2title="Personalized Recommendations"
                    icon2paragraf="Get suggestions based on your profile"

                    icon3={BookmarkIcon}
                    icon3alt="Bookmark Icon"
                    icon3title="Bookmark & Track"
                    icon3paragraf="Save favorites and monitor your choice colleges"

                    icon4={ParentsIcon}
                    icon4alt="Parents Icon"
                    icon4title="For Students & Parents"
                    icon4paragraf="Register and explore together"
                ></SecondBanner>

                <div className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                        <div className="flex flex-col justify-between items-center">
                            <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">

                                <div className="flex flex-col justify-between items-start gap-4 w-full">
                                    <h4 className="text-lg text-black font-semibold">Top 10 universities in the world</h4>

                                    <div className="w-full">
                                        <div className="w-full">
                                            {loading ? (
                                                <div className="flex justify-center items-center h-48">
                                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <Swiper
                                                        modules={[Navigation, Pagination, Autoplay]}
                                                        spaceBetween={20}
                                                        slidesPerView={1}
                                                        navigation={{
                                                            nextEl: '.custom-next2',
                                                            prevEl: '.custom-prev2',
                                                        }}
                                                        pagination={{
                                                            el: '.custom-pagination2',
                                                            clickable: true,
                                                            bulletClass: 'custom-bullet2',
                                                            bulletActiveClass: 'custom-bullet2-active',
                                                        }}
                                                        autoplay={{
                                                            delay: 5000,
                                                            disableOnInteraction: false,
                                                        }}
                                                        breakpoints={{
                                                            1280: {
                                                                slidesPerView: 2,
                                                            },
                                                        }}
                                                        className="university-swiper2"
                                                    >
                                                        {rankingOneUniversities.map((university) => (
                                                            <SwiperSlide key={university.id}>
                                                                <div className="flex justify-between items-start lg:items-center h-auto lg:h-[19.563rem] w-auto bg-white rounded-2xl border-1 border-gray2nd">
                                                                    <div className="flex flex-col lg:flex-row justify-between items-center rounded-2xl">
                                                                        <div className="w-full lg:w-7/10 py-2 2xl:py-4 px-4 2xl:px-8 flex flex-col justify-between items-start gap-4 rounded-l-2xl">
                                                                            <div className="flex flex-col justify-between items-start gap-1">
                                                                                <h3 className="font-bold text-xl 2xl:text-2xl text-black">
                                                                                    {university.name || 'University Name'}
                                                                                </h3>

                                                                                <h3 className="font-normal text-md 2xl:text-lg text-black">
                                                                                    {university.country || 'University Location'}
                                                                                </h3>

                                                                                <h3 className="font-normal text-xs text-black">
                                                                                    {university.description || 'University description'}
                                                                                </h3>
                                                                            </div>

                                                                            <div className="w-full border-1 border-dashed border-gray2nd"></div>

                                                                            <div className="flex flex-col justify-between items-start gap-2">
                                                                                <div className="flex flex-row justify-between items-center gap-2">
                                                                                    <BiCrown className="w-5 text-secondary" />
                                                                                    <h4 className="text-xs 2xl:text-sm font-bold text-black">Ranking</h4>
                                                                                    <h4 className="text-xs 2xl:text-sm font-normal text-black">
                                                                                        {university.ranking || 'University ranking'}
                                                                                    </h4>
                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiBook className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Majors</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm font-normal text-black">
                                                                                            {formatMajors(university.majors || 'University majors')}
                                                                                        </h4>
                                                                                    </div>

                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiAbacus className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Requirement Scores</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm text-black font-normal">
                                                                                            {formatRequirementScores(university.requirementScores)}
                                                                                        </h4>
                                                                                    </div>

                                                                                </div>

                                                                                <div className="flex flex-row justify-between items-start lg:items-center gap-2">
                                                                                    <BiCertification className="w-5 text-secondary" />
                                                                                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center lg:gap-2">
                                                                                        <h4 className="text-xs 2xl:text-sm font-bold text-black">Programs</h4>
                                                                                        <h4 className="text-xs 2xl:text-sm text-black font-normal">
                                                                                            {formatPrograms(university.programs || 'Universities programs')}
                                                                                        </h4>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        <div className="w-3/10 h-full rounded-r-2xl">
                                                                            <div className="lg:relative h-full flex flex-col justify-start items-end rounded-r-2xl">
                                                                                <div className="hidden lg:flex h-full w-full rounded-r-2xl bg-yellow-500">
                                                                                    <img
                                                                                        src={university.imageURL || university.image || IfErrorImg}
                                                                                        alt={university.name || 'University'}
                                                                                        className="w-full h-[19.563rem] object-cover rounded-r-2xl"
                                                                                        onError={(e) => {
                                                                                            console.log('Image failed to load:', e.target.src);
                                                                                            e.target.onerror = null;
                                                                                            e.target.src = IfErrorImg;
                                                                                        }}
                                                                                    />
                                                                                </div>

                                                                                <div className="lg:absolute flex justify-between items-center p-4 self-center">
                                                                                    <button className="px-5 py-2 bg-secondary text-white text-sm font-bold rounded-full hover:bg-primary hover:text-black hover:font-bold cursor-pointer transition-colors duration-300">
                                                                                        Bookmark this
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        ))}
                                                    </Swiper>

                                                    {/* Custom Navigation Buttons */}
                                                    <button className="hidden lg:flex -mt-3 custom-prev2 absolute left-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white/50 cursor-pointer rounded-full shadow-lg items-center justify-center hover:bg-gray-50 transition-colors duration-200">
                                                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                        </svg>
                                                    </button>

                                                    <button className="hidden lg:flex -mt-3 custom-next2 absolute right-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white/50 cursor-pointer rounded-full shadow-lg items-center justify-center hover:bg-gray-50 transition-colors duration-200">
                                                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </button>

                                                    {/* Custom Pagination */}
                                                    <div className="custom-pagination2 flex justify-center items-center mt-6 gap-2"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <SecondBanner
                    fontColor="text-white"
                    secondBannerColor="bg-secondary"
                    title="How It Works?"
                    subtitle="A Simple Way to Discover and Apply to Your Dream College"

                    icon2={BagIcon}
                    icon2alt="Bag Icon"
                    icon2title="Create an account"
                    icon2paragraf="Sign up as student or parent"

                    icon1={SearchIcon}
                    icon1alt="Search Icon"
                    icon1title="Filter & Search"
                    icon1paragraf="Use smart filters to discover college"

                    icon3={BookmarkIcon}
                    icon3alt="Bookmark Icon"
                    icon3title="Bookmark & Apply"
                    icon3paragraf="Save and track your dream college"
                ></SecondBanner>

                <BannerCTA />
            </div>

            {/* Custom Styles untuk Pagination */}
            <style jsx>
                {`
                    .custom-bullet {
                        width: 8px;
                        height: 8px;
                        border-radius: 50%;
                        background-color: #D1D5DB;
                        opacity: 1;
                        cursor: pointer;
                        transition: all 0.3s ease;
                    }

                    .custom-bullet-active {
                        background-color: #3B82F6;
                        transform: scale(1.2);
                    }

                    .custom-bullet:hover {
                        background-color: #9CA3AF;
                    }

                    .custom-bullet-active:hover {
                        background-color: #2563EB;
                    }


                    .custom-bullet2 {
                        width: 8px;
                        height: 8px;
                        border-radius: 50%;
                        background-color: #D1D5DB;
                        opacity: 1;
                        cursor: pointer;
                        transition: all 0.3s ease;
                    }

                    .custom-bullet2-active {
                        background-color: #3B82F6;
                        transform: scale(1.2);
                    }

                    .custom-bullet2:hover {
                        background-color: #9CA3AF;
                    }

                    .custom-bullet2-active:hover {
                        background-color: #2563EB;
                    }
                `}
            </style>
        </div>
    )
}

export default Index;