function ContentLoading() {
    return <>
        <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4 loading-component">
            <h2 className="font-serif font-bold sm:text-2xl text-xl loading-component w-1/2 rounded-md h-7 shadow-sm"></h2>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="everyone" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="followers" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="only-me" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                    <span></span>
                </label>
            </div>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="email-addess" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="phone-number" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
            </div>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="online-status" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="user-follow" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
            </div>
        </div>
    </>
}

export default ContentLoading