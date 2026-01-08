
import React, { useState, useEffect } from 'react';
import { ApplicantInfo } from '../types';

interface StartFormProps {
  onComplete: (info: ApplicantInfo) => void;
}

const StartForm: React.FC<StartFormProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });
  const [isValid, setIsValid] = useState(false);

  const toTitleCase = (str: string) => str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  useEffect(() => {
    const newErrors = { name: '', email: '', phone: '' };
    const nameParts = name.trim().split(/\s+/);
    if (name.length > 0 && nameParts.length < 2) newErrors.name = 'First and Last name required.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.length > 0 && !emailRegex.test(email)) newErrors.email = 'Valid email required.';
    const rawPhone = phone.replace(/\D/g, '');
    if (phone.length > 0 && rawPhone.length < 10) newErrors.phone = '10 digits required.';
    setErrors(newErrors);
    setIsValid(nameParts.length >= 2 && emailRegex.test(email) && rawPhone.length === 10);
  }, [name, email, phone]);

  return (
    <div className="w-full max-w-6xl bg-white md:rounded-[48px] shadow-[0_50px_150px_rgba(26,90,150,0.18)] overflow-hidden flex flex-col md:flex-row border border-white">
      {/* Left Visual Branding */}
      <div 
        className="w-full md:w-5/12 p-14 bg-[#1a5a96] text-white flex flex-col justify-between relative overflow-hidden"
        style={{ 
          backgroundImage: 'url("https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a5a96]/95 to-[#1a5a96]/80 backdrop-blur-[1px]"></div>
        <div className="relative z-10">
          <div className="mb-14 flex items-center gap-5">
            <div className="bg-white p-3 rounded-2xl shadow-xl">
              <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="block font-black uppercase tracking-[0.5em] text-[10px] text-[#ffeb99]">Visiting Angels</span>
              <span className="block font-bold uppercase tracking-[0.2em] text-[9px] text-blue-200">South Carolina</span>
            </div>
          </div>
          <h2 className="text-6xl font-black mb-8 leading-[0.95] tracking-tighter uppercase">Careers <br/> That Care.</h2>
          <p className="text-blue-100/80 text-lg font-medium leading-relaxed max-w-xs">Join our award-winning team of caregivers providing exceptional home care across South Carolina.</p>
        </div>
        <div className="relative z-10 mt-12 bg-white/10 backdrop-blur-xl p-8 rounded-[32px] border border-white/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_12px_rgba(74,222,128,0.5)]"></div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">Angel AI v4.0 Active</span>
          </div>
          <p className="text-[12px] font-bold text-white/90 leading-relaxed uppercase tracking-wider">Secure clinical screening session initialization.</p>
        </div>
      </div>

      {/* Right Form */}
      <div className="w-full md:w-7/12 p-10 md:p-24 bg-white flex flex-col justify-center">
        <div className="mb-14">
           <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#f0f9f5] border border-[#a8e6cf] mb-8">
              <span className="text-[10px] font-black text-[#319890] uppercase tracking-[0.4em]">Candidate Registration</span>
           </div>
           <h3 className="text-4xl font-black text-slate-800 tracking-tight uppercase leading-none mb-4">Get Started</h3>
           <p className="text-slate-500 text-lg font-medium">Please enter your legal credentials to begin your application.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (isValid) onComplete({ name, email, phone }); }} className="space-y-8">
          <div className="space-y-3">
            <label className={`text-[11px] font-black uppercase tracking-[0.2em] ml-1 transition-colors ${errors.name ? 'text-red-500' : 'text-slate-400'}`}>Full Legal Name</label>
            <input 
              required type="text" value={name} onChange={(e) => setName(toTitleCase(e.target.value))}
              placeholder="First and Last Name"
              className="w-full px-8 py-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-900 font-bold outline-none focus:border-[#1a5a96] focus:bg-white focus:ring-4 focus:ring-[#1a5a96]/5 transition-all text-xl"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className={`text-[11px] font-black uppercase tracking-[0.2em] ml-1 transition-colors ${errors.email ? 'text-red-500' : 'text-slate-400'}`}>Email Address</label>
              <input 
                required type="email" value={email} onChange={(e) => setEmail(e.target.value.toLowerCase())}
                placeholder="name@email.com"
                className="w-full px-8 py-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-900 font-bold outline-none focus:border-[#1a5a96] focus:bg-white transition-all text-lg"
              />
            </div>
            <div className="space-y-3">
              <label className={`text-[11px] font-black uppercase tracking-[0.2em] ml-1 transition-colors ${errors.phone ? 'text-red-500' : 'text-slate-400'}`}>Mobile Phone</label>
              <input 
                required type="tel" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="(864) 000-0000"
                className="w-full px-8 py-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-900 font-bold outline-none focus:border-[#1a5a96] focus:bg-white transition-all text-lg"
              />
            </div>
          </div>
          <button 
            type="submit" disabled={!isValid}
            className={`w-full font-black uppercase tracking-[0.4em] py-8 rounded-3xl shadow-2xl transition-all flex items-center justify-center gap-5 text-sm mt-12 ${
              isValid ? 'bg-[#1a5a96] text-white hover:bg-[#154272] hover:translate-y-[-2px] active:scale-[0.98] shadow-[#1a5a96]/30' : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
          >
            Enter Portal
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default StartForm;
