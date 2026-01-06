
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-[#e0e0e0] sticky top-0 z-50">
      {/* Top Branding Gradient Line */}
      <div className="h-[4px] bg-gradient-to-r from-[#ffeb99] via-[#a8e6cf] to-[#ffd3b6]"></div>
      <div className="py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-[#1a5a96] p-2 rounded-[8px] shadow-md">
            <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-10 h-10 object-contain" />
          </div>
          <div>
            <h1 className="text-[#1a5a96] font-bold text-xl leading-none uppercase tracking-[0.5px]">Visiting Angels</h1>
            <p className="text-[#319890] text-[10px] font-bold tracking-[0.2em] uppercase mt-1">Caregiver Recruiting Portal</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-[#f0f9f5] text-[#1a5a96] border border-[#a8e6cf]">
            <span className="w-2 h-2 mr-2 rounded-full bg-[#319890] animate-pulse"></span>
            Angel AI Online
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
