import BannerBg from "../assets/images/contents/bannerabout1.png";
import Banner from "../components/Banner.jsx";
import SecondBanner from "../components/SecondBanner.jsx";
import BannerCTA from "../components/BannerCTA.jsx";

import SearchIcon from "../assets/images/contents/search.png";
import DocsIcon from "../assets/images/contents/Docs.png";
import BookmarkIcon from "../assets/images/contents/Bookmark.png";
import MonitorIcon from "../assets/images/contents/monitor.png";
import ParentsIcon from "../assets/images/contents/Parents.png";

const About = () => {
    return (
        <div className="flex flex-col justify-center items-center gap-10 xl:gap-20">
            <div className="w-full flex-col justify-between items-center">
                <div className="flex flex-col gap-10 lg:gap-20">
                    <Banner
                        bannerindex1image={BannerBg}
                        bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white xl:text-black font-bold text-3xl text-center lg:text-left leading-tight xl:max-w-lg 2xl:max-w-xl"
                        bannerTitle="College Information is a platform built to simplify the college journey for students and parents around the world">
                    </Banner>
                </div>
            </div>

            <div className="container mx-auto">
                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                    <p className="font-normal text-lg 2xl:text-xl text-black text-center xl:text-left">We understand how overwhelming the college application process can be — choosing the right university,
                        figuring out tuition costs, understanding requirements, and finding scholarships. That’s why we created
                        a smarter, faster, and more personalized way to search, track, and manage your college plans.
                        All in one place.</p>
                </div>
            </div>

            <SecondBanner
                fontColor="text-black"
                secondBannerColor="bg-[#9CD3B3]"
                title="Our platform allows you to"

                icon1={SearchIcon}
                icon1alt="Search Icon"
                icon1paragraf="Discover global colleges with advanced search filters"

                icon2={BookmarkIcon}
                icon2alt="Bookmark Icon"
                icon2paragraf="Bookmark your favorites and track application progress"

                icon3={DocsIcon}
                icon3alt="Docs Icon"
                icon3paragraf="Get personalized college and scholarship recommendations"

                icon4={MonitorIcon}
                icon4alt="Monitor Icon"
                icon4className="w-14"
                icon4paragraf="Manage everything through a simple dashboard"
            ></SecondBanner>

            <div className="container mx-auto">
                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                    <p className="font-normal text-lg 2xl:text-xl text-black text-center xl:text-left">Whether you're a student chasing your academic dreams, or a parent supporting your child's future,
                        College Information is here to guide you through every step. <br/> <br/>

                        We use secure technology powered by Google Firebase, so your data is always safe. Plus, our platform is
                        designed to grow and adapt to your needs. <br/> <br/>

                        To empower every student — no matter where they come from — with the tools and confidence to choose
                        the right university and succeed in higher education. <br/> <br/>

                        <span className="font-bold">Let us make your college journey clearer, smarter, and more inspiring.</span></p>
                </div>
            </div>

            <div className="mb-20 w-full">
                <BannerCTA />
            </div>

        </div>

    )
}

export default About;