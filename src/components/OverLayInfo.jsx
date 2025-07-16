const OverLayInfo = () => {
  return (
    <div className="fixed top-0 left-0 w-screen h-screen pointer-events-none">
      {/* 1. Logo - Top Left */}
      <h1 className="z-50 text-gray-200 text-4xl p-10 font-mono font-extrabold pointer-events-auto">
        Pixel Saffron
      </h1>
      
      {/* 2. Description - Bottom Left */}
      <div className="absolute bottom-0 left-0 p-10 text-gray-200 pointer-events-auto mb-4">
        <div className="border-l-4 border-while pl-4 max-w-md  ">
          <p className="text-sm  font-semibold leading-relaxed ">
            The portal is forming.
          </p>
          <p className="text-sm  font-semibold leading-relaxed">
            Soon, you'll step into Pixel Saffron, where pixels
          </p>
          <p className="text-sm  font-semibold leading-relaxed">
            shape vision, and design meets dimension.
          </p>
          <p className="text-sm  font-semibold leading-relaxed">
            Launching soon.
          </p>
        </div>
      </div>
      
      {/* 3. Connect with us - Bottom Right */}
      {/* <div className="absolute bottom-0 right-0 p-10 text-gray-200 pointer-events-auto">
        <div className="flex items-center gap-2 cursor-pointer hover:text-yellow-500 transition-colors">
          <span className="text-lg font-light">Connect with us</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="rotate-90">
            <path d="M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div> */}
      
      {/* 4. Notify Me - Bottom Center */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 pointer-events-auto">
        <button className="flex items-center gap-3 bg-transparent border border-gray-400 rounded-full px-6 py-3 text-gray-200 hover:border-yellow-500 hover:text-yellow-500 transition-colors">
          <span className="text-lg font-light">Notify Me</span>
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="rotate-90">
              <path d="M12 5L19 12L12 19" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </button>
      </div>


 <div className="absolute top-0 right-0 pointer-events-none">
  <div className="w-[25vw] h-[25vw] bg-gradient-to-tr from-gray-400/90 to-gray-600/95 rounded-full blur-[120px] opacity-60 translate-x-10 -translate-y-10"></div>
</div>

      
      {/* 5. Thin gray line/border */}
      <div className="absolute inset-0 border border-gray-600 pointer-events-none"></div>
    </div>
  );
}

export default OverLayInfo;