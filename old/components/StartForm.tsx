import React, { useState, useEffect } from 'react';
import { ApplicantInfo } from '../types.ts';
import { testZapierConnection } from '../services/geminiService.ts';

interface StartFormProps {
  onComplete: (info: ApplicantInfo) => void;
}

const StartForm: React.FC<StartFormProps> = ({ onComplete }) => {
  const [bootStep, setBootStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [isRecognizedUser, setIsRecognizedUser] = useState(false);

  // --- BOOT SEQUENCE LOGIC ---
  useEffect(() => {
    // Sequence: 
    // 0: Initial "Black Screen" / Power On
    // 1: System Check Text
    // 2: Biometric Scan UI
    // 3: Form Reveal
    
    const t1 = setTimeout(() => setBootStep(1), 500);
    const t2 = setTimeout(() => setBootStep(2), 1500);
    const t3 = setTimeout(() => setBootStep(3), 3500);
    
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // --- VALIDATION LOGIC ---
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const rawPhone = phone.replace(/\D/g, '');
    const valid = name.trim().split(' ').length >= 2 && emailRegex.test(email) && rawPhone.length === 10;
    setIsValid(valid);

    // Check Memory
    if (emailRegex.test(email)) {
       try {
         const storageKey = `angel_session_v4_${email.trim().toLowerCase()}`;
         setIsRecognizedUser(!!localStorage.getItem(storageKey));
       } catch (e) { setIsRecognizedUser(false); }
    }
  }, [name, email, phone]);

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  if (bootStep < 3) {
    return (
      <div className="fixed inset-0 bg-[#0f172a] text-[#319890] font-mono flex flex-col items-center justify-center z-50 overflow-hidden relative">
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#319890 1px, transparent 1px), linear-gradient(90deg, #319890 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        <div className="relative z-10 w-full max-w-lg text-center p-8">
           <div className="w-24 h-24 border-2 border-[#319890] rounded-full mx-auto mb-8 flex items-center justify-center relative">
              <div className={`w-20 h-20 bg-[#319890]/20 rounded-full animate-pulse ${bootStep === 2 ? 'scale-110' : 'scale-100'} transition-transform duration-500`}></div>
              {/* Spinning Ring */}
              <div className="absolute inset-[-10px] border-t-2 border-[#319890] rounded-full animate-spin"></div>
           </div>

           <h1 className="text-3xl font-black uppercase tracking-[0.2em] mb-4 text-white">Angel AI <span className="text-[#319890]">v4.0</span></h1>
           
           <div className="h-16 flex flex-col justify-center">
             {bootStep === 0 && <p className="text-xs uppercase tracking-widest opacity-0">System Offline</p>}
             {bootStep === 1 && <p className="text-xs uppercase tracking-widest animate-pulse text-[#319890]">Initializing Neural Link...</p>}
             {bootStep === 2 && (
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-white/70">Scanning Environment...</p>
                  <p className="text-[10px] uppercase tracking-widest text-[#319890]">Secure Protocol Verified</p>
                </div>
             )}
           </div>
           
           {/* Progress Bar */}
           <div className="w-full h-1 bg-slate-800 rounded-full mt-8 overflow-hidden">
              <div className="h-full bg-[#319890] transition-all duration-[3000ms] ease-out" style={{ width: bootStep >= 1 ? '100%' : '0%' }}></div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl animate-in fade-in zoom-in duration-700 bg-white md:rounded-[48px] shadow-[0_0_100px_rgba(49,152,144,0.15)] overflow-hidden flex flex-col md:flex-row border border-slate-100 relative z-10">
      
      {/* Left Column: Autonomous Brand */}
      <div className="w-full md:w-5/12 bg-slate-900 relative overflow-hidden flex flex-col justify-between p-12 text-white">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(26,90,150,0.4),transparent_70%)]"></div>
            <div className="absolute w-[200%] h-[200%] top-[-50%] left-[-50%] animate-[spin_60s_linear_infinite] opacity-30" 
                 style={{ background: 'conic-gradient(from 0deg, transparent 0deg, #1a5a96 360deg)' }}></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
               <span className="font-mono font-bold text-[#319890]">AI</span>
            </div>
            <div>
               <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#319890]">System Online</p>
               <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Visiting Angels SC</p>
            </div>
          </div>
          
          <h2 className="text-5xl font-black uppercase tracking-tighter leading-[0.9] mb-8">
            Fully<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#319890] to-[#1a5a96]">Autonomous</span><br/>
            Recruiting.
          </h2>
          
          <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xs">
            I am Angel. I will guide you through a secure, automated screening process to determine your eligibility for our caregiver roster.
          </p>
        </div>

        <div className="relative z-10 mt-12 pt-12 border-t border-white/10">
           <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-2">
              <span>Latency</span>
              <span className="text-green-400">12ms</span>
           </div>
           <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-500">
              <span>Encryption</span>
              <span className="text-green-400">AES-256</span>
           </div>
        </div>
      </div>

      {/* Right Column: User Input */}
      <div className="w-full md:w-7/12 bg-white p-10 md:p-20 relative">
        <div className="absolute top-0 right-0 p-6 opacity-20 pointer-events-none">
           <svg className="w-32 h-32 text-slate-100" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>
        </div>

        <div className="mb-10">
           <span className="inline-block px-3 py-1 rounded-md bg-blue-50 text-[#1a5a96] text-[10px] font-black uppercase tracking-[0.2em] mb-4">Identify Yourself</span>
           <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Candidate Login</h3>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if(isValid) onComplete({ name, email, phone }); }} className="space-y-6">
           <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider pl-1">Legal Name</label>
              <input 
                autoFocus
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="FIRST LAST"
                className="w-full bg-slate-50 border-2 border-slate-100 focus:border-[#1a5a96] rounded-xl px-6 py-4 font-bold text-slate-800 outline-none transition-all placeholder:text-slate-300"
              />
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider pl-1">Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-[#1a5a96] rounded-xl px-6 py-4 font-bold text-slate-800 outline-none transition-all placeholder:text-slate-300"
                />
             </div>
             <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider pl-1">Mobile</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={e => setPhone(formatPhone(e.target.value))}
                  placeholder="(000) 000-0000"
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-[#1a5a96] rounded-xl px-6 py-4 font-bold text-slate-800 outline-none transition-all placeholder:text-slate-300"
                />
             </div>
           </div>

           <div className="pt-8">
             <button 
               disabled={!isValid}
               className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-xs shadow-xl transition-all flex items-center justify-center gap-3 ${isValid ? 'bg-[#1a5a96] text-white hover:bg-[#154272] hover:scale-[1.01]' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
             >
                {isRecognizedUser ? 'Resume Session' : 'Initialize Application'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
             </button>
           </div>
        </form>

        <div className="mt-8 flex justify-center">
            <button onClick={() => { testZapierConnection().then(() => alert("Signal Sent")); }} className="text-[9px] font-mono text-slate-300 hover:text-[#1a5a96] uppercase tracking-widest">
               [ Test Up-Link ]
            </button>
        </div>

      </div>
    </div>
  );
};

export default StartForm;