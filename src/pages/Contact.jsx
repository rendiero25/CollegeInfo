import BannerBg from "../assets/images/contents/bannercontact.png";
import Banner from "../components/Banner.jsx";

const Contact = () => {
    return (
        <div className="flex flex-col justify-center items-center gap-10 xl:gap-20">
            <div className="w-full flex-col justify-between items-center">
                <div className="flex flex-col gap-10 lg:gap-20">
                    <Banner
                        bannerindex1image={BannerBg}
                        bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-black font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight xl:max-w-2xl"
                        bannerTitle="We’d love to hear from you!"
                        bannerSubTitle="Whether you have a question about our platform, need help with your account, or just want to share feedback. we’re here to help."
                        bannerSubTitleClassName="text-black font-semibold text-lg xl:text-2xl text-center lg:text-left sm:max-w-sm lg:max-w-xl 2xl:max-w-4xl">
                    </Banner>
                </div>
            </div>

            <div className="container mx-auto">
                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                    <div className="flex flex-col justify-between items-ceter gap-8 2xl:gap-16 mb-20 lg:mb-50">
                        <div className="flex flex-col xl:flex-row justify-between items-center gap-8 w-full">
                            <div className="flex flex-col justify-between items-center xl:items-start">
                                <h3 className="text-xl font-bold text-black text-center xl:text-left">General Inquires</h3>
                                <p className="text-md font-normal text-black text-center xl:text-left">
                                    Have a question or need more information?
                                    Email us at: <a href="mailto:support@pear.co.id" className="text-secondary font-bold">support@pear.co.id</a>
                                </p>
                            </div>

                            <div className="flex flex-col justify-between items-center xl:items-start">
                                <h3 className="text-xl font-bold text-black text-center xl:text-left">Technical Support</h3>
                                <p className="text-md font-normal text-black text-center xl:text-left">
                                    Facing an issue with your dashboard or account?
                                    Reach out to: <a href="mailto:techinfo@pear.co.id" className="text-secondary font-bold">techinfo@pear.co.id</a>
                                </p>
                            </div>

                            <div className="flex flex-col justify-between items-center xl:items-start">
                                <h3 className="text-xl font-bold text-black text-center xl:text-left">Partnerships & Collaboration</h3>
                                <p className="text-md font-normal text-black text-center xl:text-left">
                                    Interested in working together or listing your institution?
                                    Contact our team at: <a href="mailto:partners@pear.co.id" className="text-secondary font-bold">partners@pear.co.id</a>
                                </p>
                            </div>
                        </div>

                        <p className="text-2xl font-bold text-black text-center xl:text-left">
                            We usually respond within 1–2 business days. <br/>
                            We look forward to helping you on your college journey!
                        </p>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default Contact;