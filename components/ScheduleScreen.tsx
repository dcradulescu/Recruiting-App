import React, { useState, useEffect } from 'react';
import { ApplicantInfo } from '../types.ts';
import { scheduleAppointment } from '../services/geminiService.ts';

interface ScheduleScreenProps {
  applicant: ApplicantInfo;
}

const ScheduleScreen: React.FC<ScheduleScreenProps> = ({ applicant }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [isBooked, setIsBooked] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  
  // Generate next 14 days
  const [dates, setDates] = useState<Date[]>([]);
  
  useEffect(() => {
    const d = [];
    const today = new Date();
    for(let i=1; i<=14; i++) {
        const next = new Date(today);
        next.setDate(today.getDate() + i);
        d.push(next);
    }
    setDates(d);
    // Select tomorrow by default
    setSelectedDate(d[0]);
  }, []);

  const handleBook = async () => {
    if(!selectedDate || !selectedTimeSlot) return;
    setIsBooking(true);
    
    // Construct actual Date object
    const [hours, minutes] = selectedTimeSlot.split(':');
    const isPM = selectedTimeSlot.includes('PM');
    let h = parseInt(hours);
    if(isPM && h !== 12) h += 12;
    if(!isPM && h === 12) h = 0;
    
    const appointmentDate = new Date(selectedDate);
    appointmentDate.setHours(h);
    appointmentDate.setMinutes(parseInt(minutes));
    
    // Standalone scheduling mode (e.g. Schedule Later) - Type: General Interview
    await scheduleAppointment(applicant, appointmentDate, "General Interview");
    
    setTimeout(() => {
        setIsBooking(false);
        setIsBooked(true);
    }, 1500);
  };

  const getDayName = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' });
  const getDayNum = (d: Date) => d.getDate();

  return (
    <div className="flex-grow flex flex-col md:flex-row h-full relative overflow-hidden bg-slate-900">
      
      {/* Left Panel: Instructions */}
      <div className="w-full md:w-5/12 p-8 md:p-12 flex flex-col justify-center border-r border-slate-800 bg-slate-900 relative z-10 text-white">
         <div className="mb-10">
            <div className="w-16 h-16 bg-[#319890]/20 rounded-2xl flex items-center justify-center mb-6 border border-[#319890]/40">
               <svg className="w-8 h-8 text-[#319890]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-4">Book Your Interview</h2>
            <p className="text-slate-400 font-medium leading-relaxed">
              Can't talk right now? No problem. Angel is available 24/7.
            </p>
            <p className="text-slate-400 font-medium leading-relaxed mt-4">
              Select any time that works for you. Our AI system will call you automatically at that exact moment.
            </p>
         </div>
      </div>

      {/* Right Panel: Native Scheduler */}
      <div className="w-full md:w-7/12 bg-slate-950 relative flex flex-col p-8 md:p-12 overflow-y-auto">
         
         {!isBooked ? (
            <div className="animate-in slide-in-from-right-8 duration-500">
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4">1. Select Date</h3>
                <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide mb-8">
                    {dates.map((d, idx) => (
                        <button 
                            key={idx}
                            onClick={() => setSelectedDate(d)}
                            className={`flex-shrink-0 w-20 h-24 rounded-2xl flex flex-col items-center justify-center border transition-all ${
                                selectedDate === d 
                                ? 'bg-[#1a5a96] border-[#1a5a96] text-white shadow-lg scale-105' 
                                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-[#1a5a96]/30'
                            }`}
                        >
                            <span className="text-xs font-bold uppercase tracking-wider mb-1 opacity-70">{getDayName(d)}</span>
                            <span className="text-2xl font-black">{getDayNum(d)}</span>
                        </button>
                    ))}
                </div>

                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4">2. Select Time (Your Local Time)</h3>
                <div className="space-y-6 mb-12">
                    {/* Morning */}
                    <div>
                        <p className="text-xs font-bold text-[#319890] uppercase tracking-widest mb-3 flex items-center gap-2">
                             <span className="w-4 h-[1px] bg-[#319890]"></span> Morning
                        </p>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                            {['8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM'].map(time => (
                                <button key={time} onClick={() => setSelectedTimeSlot(time)} className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${selectedTimeSlot === time ? 'bg-[#1a5a96] text-white border-[#1a5a96]' : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-[#1a5a96]/50'}`}>{time}</button>
                            ))}
                        </div>
                    </div>
                    {/* Afternoon */}
                    <div>
                        <p className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                             <span className="w-4 h-[1px] bg-orange-400"></span> Afternoon
                        </p>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                            {['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'].map(time => (
                                <button key={time} onClick={() => setSelectedTimeSlot(time)} className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${selectedTimeSlot === time ? 'bg-[#1a5a96] text-white border-[#1a5a96]' : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-[#1a5a96]/50'}`}>{time}</button>
                            ))}
                        </div>
                    </div>
                    {/* Evening/Night (Autonomous 24/7) */}
                    <div>
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                             <span className="w-4 h-[1px] bg-indigo-400"></span> Evening (AI Available)
                        </p>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                            {['5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'].map(time => (
                                <button key={time} onClick={() => setSelectedTimeSlot(time)} className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${selectedTimeSlot === time ? 'bg-[#1a5a96] text-white border-[#1a5a96]' : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-[#1a5a96]/50'}`}>{time}</button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm sticky bottom-0">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Selected</p>
                            <p className="text-white font-bold">
                                {selectedDate ? selectedDate.toLocaleDateString() : 'Select Date'} at {selectedTimeSlot || '--:--'}
                            </p>
                        </div>
                    </div>
                    <button 
                        disabled={!selectedDate || !selectedTimeSlot || isBooking}
                        onClick={handleBook}
                        className="w-full py-4 bg-[#1a5a96] disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs shadow-xl hover:bg-[#154272] transition-all flex items-center justify-center gap-3"
                    >
                        {isBooking ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                              Confirming...
                            </>
                        ) : 'Confirm Appointment'}
                    </button>
                </div>
            </div>
         ) : (
            <div className="flex-grow flex flex-col items-center justify-center animate-in zoom-in duration-500">
               <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.2)] border border-green-500/20">
                 <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
               </div>
               <h3 className="text-white font-black uppercase tracking-tight text-2xl mb-2">Confirmed!</h3>
               <p className="text-slate-400 font-medium text-center max-w-xs mb-8">
                 We have sent a calendar invite to {applicant.email}. Angel will call you at the selected time.
               </p>
               <button onClick={() => window.location.reload()} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-[#1a5a96]">
                   Return Home
               </button>
            </div>
         )}
      </div>
    </div>
  );
};

export default ScheduleScreen;