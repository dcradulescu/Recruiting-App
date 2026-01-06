
import React, { useState, useEffect } from 'react';
import { ApplicantInfo } from '../types';

interface StartFormProps {
  onComplete: (info: ApplicantInfo) => void;
}

const StartForm: React.FC<StartFormProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Validation States
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const [isValid, setIsValid] = useState(false);

  // Helper: Title Case (First letter of each word capital)
  const toTitleCase = (str: string) => {
    return str.replace(/\w\S*/g, (txt) => {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
  };

  // Helper: Phone Formatter (XXX) XXX-XXXX
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  // Real-time Validation Logic
  useEffect(() => {
    const newErrors = { name: '', email: '', phone: '' };
    
    // Name: Min 2 words
    const nameParts = name.trim().split(/\s+/);
    if (name.length > 0 && nameParts.length < 2) {
      newErrors.name = 'Please enter both your first and last name.';
    }

    // Email: Regex & Lowercase check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.length > 0 && !emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    // Phone: Must be 10 digits
    const rawPhone = phone.replace(/\D/g, '');
    if (phone.length > 0 && rawPhone.length < 10) {
      newErrors.phone = 'Mobile phone must be exactly 10 digits.';
    }

    setErrors(newErrors);

    // Form is valid if fields are filled and no errors exist
    setIsValid(
      nameParts.length >= 2 && 
      emailRegex.test(email) && 
      rawPhone.length === 10
    );
  }, [name, email, phone]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(toTitleCase(e.target.value));
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value.toLowerCase());
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onComplete({ name, email, phone });
    }
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row border border-[#e0e0e0] rounded-[8px] overflow-hidden bg-white va-shadow min-h-[600px]">
      {/* Left Branding Section */}
      <div 
        className="w-full md:w-[42%] p-8 md:p-12 flex flex-col justify-center text-white relative overflow-hidden bg-no-repeat"
        style={{ 
          backgroundImage: 'url("https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center top'
        }}
      >
        <div className="absolute inset-0 bg-[#1a5a96]/85 backdrop-blur-[0.5px]"></div>
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ffeb99] via-[#a8e6cf] to-[#ffd3b6]"></div>

        <div className="relative z-10 flex flex-col h-full">
          <div className="mb-10 flex items-center gap-3">
            <div className="bg-white p-2 rounded-[6px] shadow-sm">
              <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.3em] text-[#ffeb99]">Visiting Angels</span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.1em] text-[#a8e6cf]">South Carolina</span>
            </div>
          </div>
          
          <h2 className="text-4xl font-bold mb-8 leading-[1.1] tracking-tight max-w-[280px] drop-shadow-md text-white">
            Start Your Career With Heart
          </h2>
          
          <p className="text-white/95 mb-12 text-base font-normal leading-relaxed max-w-[320px]">
            Join a team dedicated to compassionate, quality care. Let's begin your application.
          </p>
          
          <div className="space-y-4 mt-auto">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[6px] border border-white/20 shadow-sm">
              <div className="w-10 h-10 bg-[#319890] rounded-full flex items-center justify-center shadow-inner">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Secure Portal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="w-full md:w-[58%] p-10 md:p-16 flex flex-col justify-center bg-white relative">
        <div className="max-w-md mx-auto w-full">
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-[#1a5a96] mb-2 uppercase tracking-[0.5px]">Application Start</h3>
            <p className="text-[#666666] text-sm leading-relaxed">Required fields are marked to ensure accurate processing.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Legal Name */}
            <div className="group">
              <div className="flex justify-between items-end mb-2">
                <label className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${errors.name ? 'text-[#D00A0E]' : 'text-[#666666]'}`}>Full Legal Name</label>
                {errors.name && <span className="text-[9px] font-bold text-[#D00A0E] uppercase animate-pulse">{errors.name}</span>}
              </div>
              <input 
                required 
                type="text"
                autoComplete="name"
                value={name}
                onChange={handleNameChange}
                placeholder="Jane Doe"
                className={`w-full px-5 py-4 rounded-[6px] border text-[#333333] outline-none transition-all font-medium text-sm ${
                  errors.name 
                    ? 'bg-red-50 border-[#D00A0E] focus:ring-4 focus:ring-red-100' 
                    : name.length > 5 && !errors.name
                      ? 'bg-teal-50/30 border-[#319890] focus:ring-4 focus:ring-teal-100'
                      : 'bg-[#f5f5f5] border-[#e0e0e0] focus:border-[#1a5a96] focus:bg-white focus:ring-4 focus:ring-[#1a5a96]/5'
                }`}
              />
            </div>

            {/* Email Address */}
            <div className="group">
              <div className="flex justify-between items-end mb-2">
                <label className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${errors.email ? 'text-[#D00A0E]' : 'text-[#666666]'}`}>Email Address</label>
                {errors.email && <span className="text-[9px] font-bold text-[#D00A0E] uppercase animate-pulse">{errors.email}</span>}
              </div>
              <input 
                required 
                type="email"
                autoComplete="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="jane@example.com"
                className={`w-full px-5 py-4 rounded-[6px] border text-[#333333] outline-none transition-all font-medium text-sm ${
                  errors.email 
                    ? 'bg-red-50 border-[#D00A0E] focus:ring-4 focus:ring-red-100' 
                    : email.length > 5 && !errors.email
                      ? 'bg-teal-50/30 border-[#319890] focus:ring-4 focus:ring-teal-100'
                      : 'bg-[#f5f5f5] border-[#e0e0e0] focus:border-[#1a5a96] focus:bg-white focus:ring-4 focus:ring-[#1a5a96]/5'
                }`}
              />
            </div>

            {/* Mobile Phone */}
            <div className="group">
              <div className="flex justify-between items-end mb-2">
                <label className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${errors.phone ? 'text-[#D00A0E]' : 'text-[#666666]'}`}>Mobile Phone</label>
                {errors.phone && <span className="text-[9px] font-bold text-[#D00A0E] uppercase animate-pulse">{errors.phone}</span>}
              </div>
              <input 
                required 
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="(864) 244-6300"
                className={`w-full px-5 py-4 rounded-[6px] border text-[#333333] outline-none transition-all font-medium text-sm ${
                  errors.phone 
                    ? 'bg-red-50 border-[#D00A0E] focus:ring-4 focus:ring-red-100' 
                    : phone.length >= 14 && !errors.phone
                      ? 'bg-teal-50/30 border-[#319890] focus:ring-4 focus:ring-teal-100'
                      : 'bg-[#f5f5f5] border-[#e0e0e0] focus:border-[#1a5a96] focus:bg-white focus:ring-4 focus:ring-[#1a5a96]/5'
                }`}
              />
            </div>
            
            <button 
              type="submit"
              disabled={!isValid}
              className={`w-full font-bold uppercase tracking-[0.15em] py-5 rounded-[6px] shadow-lg transition-all flex items-center justify-center gap-3 text-sm border ${
                isValid 
                ? 'bg-[#1a5a96] hover:bg-[#154272] text-white border-[#4C76AE] hover:shadow-xl active:scale-[0.98]' 
                : 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed shadow-none'
              }`}
            >
              Begin Application Screening
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </form>
          
          <div className="mt-12 pt-8 border-t border-[#f0f0f0] text-center">
            <p className="text-[9px] text-[#999999] font-bold uppercase tracking-[0.3em] mb-4">Official Recruitment Partner</p>
            <div className="flex justify-center opacity-30 grayscale hover:grayscale-0 transition-all">
               <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="h-6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartForm;
