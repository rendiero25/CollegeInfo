const Banner = ({
                    bannerindex1image,
                    bannerTitleClassName,
                    bannerTitle,
                    bannerSubTitleClassName,
                    bannerSubTitle,
                    buttonNavigation,
                    buttonClassName, buttonName
                } ) => {
    return(
        <div className="flex flex-col justify-center items-center lg:items-start h-[18.75rem] w-full">
            <img src={bannerindex1image} alt="bannerindex1-bg" className="w-full h-full object-cover"/>

            <div className="absolute w-full h-full flex items-center">
                <div className="container mx-auto">
                    <div className="lg:px-20 3xl:px-0 flex flex-col justify-between items-center lg:items-start gap-1">
                        <h3 className={bannerTitleClassName}>{bannerTitle}</h3>
                        <h4 className={bannerSubTitleClassName}>{bannerSubTitle}</h4>
                        <a href={buttonNavigation} className={buttonClassName}>{buttonName}</a>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Banner;