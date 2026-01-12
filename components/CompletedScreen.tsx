import React, { useRef, useState, useEffect } from 'react';
import { HiringPacket } from '../types.ts';
import html2canvas from 'html2canvas';
import { scheduleAppointment } from '../services/geminiService.ts';

interface CompletedScreenProps {
  packet: HiringPacket;
}

const CompletedScreen: React.FC<CompletedScreenProps> = ({ packet }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [syncStatus, setSyncStatus] = useState<'init' | 'transmitting' | 'complete'>('init');
  
  // Scheduler State
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [isBooked, setIsBooked] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [dates, setDates] = useState<Date[]>([]);
  
  // Determine if we show the scheduler
  const isMovingForward = packet.movingForward;

  useEffect(() => {
    // Generate dates
    const d = [];
    const today = new Date();
    for(let i=1; i<=14; i++) {
        const next = new Date(today);
        next.setDate(today.getDate() + i);
        d.push(next);
    }
    setDates(d);
    setSelectedDate(d[0]);

    // Simulate load
    setTimeout(() => setSyncStatus('transmitting'), 500);
    setTimeout(() => setSyncStatus('complete'), 1500);
  }, []);

  const handleDownload = async () => {
    if (!containerRef.current) return;
    try {
      const canvas = await html2canvas(containerRef.current, {
        scale: 2,
        backgroundColor: '#0f172a', // slate-900
        useCORS: true,
        logging: false
      });
      const link = document.createElement('a');
      link.download = `VA_Appointment_Confirmation_${packet.applicant.name.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error("Download failed:", error);
      alert("Unable to generate image receipt. Please take a screenshot.");
    }
  };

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
    
    // Explicitly Schedule Interview 1
    await scheduleAppointment(packet.applicant, appointmentDate, "Interview 1");
    
    setTimeout(() => {
        setIsBooking(false);
        setIsBooked(true);
    }, 1500);
  };

  const getDayName = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' });
  const getDayNum = (d: Date) => d.getDate();

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row bg-slate-900 text-white">
      
      {/* LEFT COLUMN: Status & Instructions */}
      <div className="w-full md:w-5/12 p-6 md:p-12 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900 relative overflow-hidden">
         {/* Background Decor */}
         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#1a5a96] via-[#319890] to-[#1a5a96]"></div>
         <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#319890 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
         
         <div ref={containerRef} className="w-full max-w-md bg-slate-800 p-8 rounded-[32px] shadow-[0_0_60px_rgba(0,0,0,0.5)] border border-slate-700 text-center relative z-10 transition-all duration-500">
            {syncStatus !== 'complete' ? (
               <div className="py-20 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500">
                  <div className="w-16 h-16 border-4 border-[#1a5a96]/20 border-t-[#1a5a96] rounded-full animate-spin mb-6"></div>
                  <h3 className="text-[#1a5a96] font-black text-xs uppercase tracking-widest">
                    Securing Data...
                  </h3>
               </div>
            ) : (
              <div className="animate-in slide-in-from-bottom-4 fade-in duration-700">
                <div className="w-20 h-20 bg-[#f0f9f5]/10 rounded-full mx-auto mb-6 flex items-center justify-center border border-[#319890]/30 shadow-[0_0_20px_rgba(49,152,144,0.2)]">
                   <svg className="w-10 h-10 text-[#319890]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                </div>
                
                <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Packet Secured</h2>
                <p className="text-slate-400 text-sm font-medium mb-8">
                  Your encrypted dossier has been transmitted to Headquarters.
                </p>

                <div className="bg-slate-900 rounded-2xl p-6 mb-8 text-left space-y-4 border border-slate-700">
                   <div>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Applicant</p>
                     <p className="text-lg font-bold text-white">{packet.applicant.name}</p>
                   </div>
                   <div>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Contact Target</p>
                     <p className="text-slate-300 font-bold font-mono">{packet.applicant.phone}</p>
                   </div>
                   <div className="pt-2 border-t border-slate-800">
                     <p className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isMovingForward ? 'text-[#319890]' : 'text-orange-500'}`}>
                        <span className={`w-2 h-2 rounded-full ${isMovingForward ? 'bg-[#319890] animate-pulse' : 'bg-orange-500'}`}></span>
                        Status: {isMovingForward ? 'Pending Schedule' : 'Under Review'}
                     </p>
                   </div>
                </div>

                <button 
                  onClick={handleDownload}
                  className="w-full py-4 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white rounded-xl font-black uppercase tracking-[0.2em] text-[10px] transition-all"
                >
                  Save Receipt
                </button>
              </div>
            )}
         </div>
      </div>

      {/* RIGHT COLUMN: Native Scheduler (Conditionally Rendered) */}
      <div className={`w-full md:w-7/12 bg-slate-950 relative flex flex-col transition-opacity duration-1000 ${syncStatus === 'complete' ? 'opacity-100' : 'opacity-50 pointer-events-none grayscale'}`}>
        
        {isMovingForward ? (
            /* --- SCHEDULER VIEW --- */
            <>
                <div className="bg-[#1a5a96]/10 border-b border-[#1a5a96]/20 text-white p-6 md:p-8 flex items-center justify-between z-20 backdrop-blur-sm">
                    <div>
                        <h3 className="text-xl font-black text-[#1a5a96] uppercase tracking-widest leading-none">Final Step: Book It</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-1">Schedule Interview 1</p>
                    </div>
                </div>

                <div className="flex-grow p-8 md:p-12 overflow-y-auto">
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
                            {/* Evening */}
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
                    <div className="flex-grow flex flex-col items-center justify-center animate-in zoom-in duration-500 py-20">
                    <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.2)] border border-green-500/20">
                        <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h3 className="text-white font-black uppercase tracking-tight text-3xl mb-4">You're All Set!</h3>
                    <p className="text-slate-400 font-medium text-center max-w-sm mb-8 text-lg">
                        Angel has been notified. We will call you at the selected time. Good luck!
                    </p>
                    <button onClick={() => window.location.reload()} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-[#1a5a96]">
                       Return Home
                    </button>
                    </div>
                    )}
                </div>
            </>
        ) : (
            /* --- GRACEFUL EXIT VIEW (Not Moving Forward) --- */
            <div className="flex-grow flex flex-col items-center justify-center p-12 text-center">
                <div className="w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center mb-8 shadow-inner border border-slate-800">
                   <div className="w-16 h-16 text-slate-600">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                   </div>
                </div>
                <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-4">Application Submitted</h3>
                <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-md">
                   Thank you for completing the application process with Angel. Your profile has been securely filed for review by our hiring manager.
                </p>
                <div className="w-12 h-1 bg-slate-800 rounded-full my-8"></div>
                <p className="text-slate-600 text-sm font-bold uppercase tracking-wide">
                   We will contact you if your qualifications<br/>match our current openings.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default CompletedScreen;