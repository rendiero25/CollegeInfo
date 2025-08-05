import BannerCTAimage from "../assets/images/contents/ctabanner.png"

const BannerCTA = () => {
    return(
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-6 lg:py-12 -mt-10 xl:-mt-20">
            <div className="h-[18.75rem] flex justify-center items-center px-6 sm:px-12 lg:px-20 3xl:px-0 py-6 lg:py-12 rounded-2xl bg-gradient-to-r from-primary via-tertiary to-secondary">
                <div className="h-auto p-4 flex flex-col xl:flex-row justify-center items-center gap-8 2xl:gap-16">
                    <h3 className="text-center xl:text-left font-bold text-black leading-tight text-3xl 2xl:text-4xl xl:max-w-xl 2xl:max-w-2xl">
                        Need more information or assistance?
                        Click the button on the right
                    </h3>

                    <a href="/contact" className="font-bold text-lg text-black rounded-full px-10 py-2 bg-primary hover:bg-secondary hover:text-white">Contacts Us</a>
                </div>
            </div>
        </div>
    )
}

export default BannerCTA;