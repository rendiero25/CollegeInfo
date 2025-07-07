const SecondBanner = ({
                          secondBannerColor, title, subtitle, fontColor,
                          icon1, icon1alt, icon1title, icon1paragraf, icon1className,
                          icon2, icon2alt, icon2title, icon2paragraf, icon2className,
                          icon3, icon3alt, icon3title, icon3paragraf, icon3className,
                          icon4, icon4alt, icon4title, icon4paragraf, icon4className,
                          icon5, icon5alt, icon5title, icon5paragraf
                      } ) => {
    return(
        <div className={`${secondBannerColor} w-full h-auto xl:h-[18.75rem] py-6 lg:py-12 flex items-center`}>
            <div className="container mx-auto">
                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                    <div className="flex flex-col xl:flex-row justify-between items-center xl:items-start gap-8 xl:gap-16 w-full">
                        <div className="flex flex-col justify-between items-center xl:items-start xl:self-center gap-2 mb-6 lg:mb-0 lg:mr-6 2xl:max-w-xs">
                            <h3 className={`${fontColor} font-bold text-2xl text-center xl:text-left`}>{title}</h3>
                            <p className={`${fontColor} font-normal text-lg text-center xl:text-left`}>{subtitle}</p>
                        </div>

                        <div className="flex flex-col justify-between items-center xl:items-start gap-2">
                            <img src={icon1} alt={icon1alt} className={icon1className}/>
                            <h3 className={`${fontColor} font-bold text-lg text-center xl:text-left`}>{icon1title}</h3>
                            <h4 className={`${fontColor} font-normal text-md text-center xl:text-left`}>{icon1paragraf}</h4>
                        </div>

                        <div className="flex flex-col justify-between items-center xl:items-start gap-2">
                            <img src={icon2} alt={icon2alt} className={icon2className}/>
                            <h3 className={`${fontColor} font-bold text-lg text-center xl:text-left`}>{icon2title}</h3>
                            <h4 className={`${fontColor} font-normal text-md text-center xl:text-left`}>{icon2paragraf}</h4>
                        </div>

                        <div className="flex flex-col justify-between items-center xl:items-start gap-2">
                            <img src={icon3} alt={icon3alt} className={icon3className}/>
                            <h3 className={`${fontColor} font-bold text-lg text-center xl:text-left`}>{icon3title}</h3>
                            <h4 className={`${fontColor} font-normal text-md text-center xl:text-left`}>{icon3paragraf}</h4>
                        </div>

                        <div className="flex flex-col justify-between items-center xl:items-start gap-2">
                            <img src={icon4} alt={icon4alt} className={icon4className}/>
                            <h3 className={`${fontColor} font-bold text-lg text-center xl:text-left`}>{icon4title}</h3>
                            <h4 className={`${fontColor} font-normal text-md text-center xl:text-left`}>{icon4paragraf}</h4>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SecondBanner;