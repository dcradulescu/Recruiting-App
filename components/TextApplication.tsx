import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, ApplicationMessage, ApplicationStage } from '../types.ts';
import ResidencyUploadModal from './ResidencyUploadModal.tsx';

interface TextApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], signatureBase64?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
  onStageChange: (stage: ApplicationStage) => void;
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
}

// Helper Tooltip Component
const Tooltip: React.FC<{ text: string }> = ({ text }) => (
  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block w-max max-w-[250px] z-50 pointer-events-none">
    <div className="bg-slate-800 text-white text-[10px] font-bold py-2 px-4 rounded-xl shadow-xl border border-slate-700 relative animate-in fade-in slide-in-from-bottom-2 duration-200">
       {text}
       <div className="absolute top-full left-6 -mt-[1px] border-4 border-transparent border-t-slate-800"></div>
    </div>
  </div>
);

// --- FORM TYPES ---
interface FormData {
  // Personal & Residency (Stage 1)
  dob: string;
  gender: string;
  ethnicity: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  scResident: string; // 'Yes' | 'No'
  prevAddress: string; 
  livedInNY: string; // 'Yes' | 'No'
  emergencyName: string;
  emergencyPhone: string;
  emergencyRel: string;
  
  // Employment (Stage 2)
  job1Company: string;
  job1Position: string;
  job1Start: string;
  job1End: string;
  job1Pay: string;
  job1Reason: string;
  job1Duties: string;
  job1Supervisor: string;
  
  job2Company: string;
  job2Position: string;
  job2Start: string;
  job2End: string;
  job2Pay: string;
  job2Reason: string;
  job2Duties: string;
  job2Supervisor: string;
  
  // Credentials & Educations (Stage 3)
  educationLevel: string;
  specialTraining: string;
  hasCNA: boolean;
  hasCPR: boolean;
  hasPCA: boolean;
  certState: string;
  
  // Skills (Stage 4)
  skills: string[]; 
  
  // Logistics & Legal (Stage 5)
  ownVehicle: string;
  driversLicense: string;
  usCitizen: string;
  criminalRecord: string; // 'Yes' | 'No'
  criminalExplain: string;
  ssn: string;
  
  // Prefs
  positionType: string;
  scheduleDays: boolean;
  scheduleNights: boolean;
  scheduleWeekends: boolean;
  desiredPay: string;
  startDate: string;
}

const INITIAL_DATA: FormData = {
  dob: '', gender: '', ethnicity: '',
  address1: '', address2: '', city: '', state: 'SC', zip: '',
  scResident: 'Yes', prevAddress: '', livedInNY: 'No',
  emergencyName: '', emergencyPhone: '', emergencyRel: '',
  
  job1Company: '', job1Position: '', job1Start: '', job1End: '', job1Pay: '', job1Reason: '', job1Duties: '', job1Supervisor: '',
  job2Company: '', job2Position: '', job2Start: '', job2End: '', job2Pay: '', job2Reason: '', job2Duties: '', job2Supervisor: '',
  
  educationLevel: 'High School', specialTraining: '',
  hasCNA: false, hasCPR: false, hasPCA: false, certState: '',
  
  skills: [],
  
  ownVehicle: 'Yes', driversLicense: 'Yes',
  usCitizen: 'Yes', criminalRecord: 'No', criminalExplain: '', ssn: '',
  
  positionType: 'Companion',
  scheduleDays: true, scheduleNights: false, scheduleWeekends: true,
  desiredPay: '', startDate: ''
};

const SKILL_LIST = [
  "Bed Baths", "Shower Assistance", "Toileting", "Incontinence Care",
  "Transfers / Gait Belt", "Hoyer Lift", "Medication Reminders", "Meal Prep",
  "Dementia / Alzheimer's", "Companionship", "Light Housekeeping", "Errands"
];

const TextApplication: React.FC<TextApplicationProps> = ({ applicant, onFinish, onStateChange, onStageChange, onTranscriptUpdate }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormData>(INITIAL_DATA);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('Pending');
  
  // Signature State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  // Sync stage with parent progress bar
  useEffect(() => {
    if (step === 1) onStageChange(ApplicationStage.RESIDENCY);
    if (step === 2) onStageChange(ApplicationStage.EXPERIENCE);
    if (step === 3) onStageChange(ApplicationStage.CREDENTIALS);
    if (step === 4) onStageChange(ApplicationStage.BACKGROUND); 
    if (step === 5) onStageChange(ApplicationStage.FINAL);
    
    // Auto-save transcript for emergency recovery
    generateTranscript();
  }, [step, data]);

  // Ensure Avatar is idle
  useEffect(() => {
    onStateChange(false, false);
    return () => {
      onStateChange(false, false);
    };
  }, []);

  const handleChange = (field: keyof FormData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSkill = (skill: string) => {
    setData(prev => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter(s => s !== skill) : [...prev.skills, skill]
      };
    });
  };

  // --- Signature Logic ---
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    setHasSigned(true);
    draw(e);
  };
  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };
  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1a5a96';

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      // Prevent scrolling while signing
      // e.preventDefault(); 
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSigned(false);
    }
  };

  const generateTranscript = (): ApplicationMessage[] => {
    const narrative = `
      APPLICANT FORM DATA SUBMISSION:
      
      SECTION 1: PERSONAL
      Name: ${applicant.name}
      DOB: ${data.dob}
      Gender: ${data.gender}
      Ethnicity: ${data.ethnicity}
      Address: ${data.address1} ${data.address2}, ${data.city}, ${data.state} ${data.zip}
      SC Resident: ${data.scResident}
      Previous Address: ${data.prevAddress || 'N/A'}
      Lived in NY: ${data.livedInNY}
      Emergency Contact: ${data.emergencyName} (${data.emergencyRel}) - ${data.emergencyPhone}
      
      SECTION 2: EMPLOYMENT
      Job 1: ${data.job1Company} (${data.job1Position})
      Dates: ${data.job1Start} to ${data.job1End}
      Pay: ${data.job1Pay}
      Supervisor: ${data.job1Supervisor}
      Duties: ${data.job1Duties}
      Reason for Leaving: ${data.job1Reason}
      
      Job 2: ${data.job2Company} (${data.job2Position})
      Dates: ${data.job2Start} to ${data.job2End}
      Pay: ${data.job2Pay}
      Supervisor: ${data.job2Supervisor}
      Duties: ${data.job2Duties}
      Reason for Leaving: ${data.job2Reason}
      
      SECTION 3: CREDENTIALS
      Education: ${data.educationLevel}
      Certs: ${data.hasCNA ? 'CNA ' : ''}${data.hasPCA ? 'PCA ' : ''}${data.hasCPR ? 'CPR' : ''}
      Cert State: ${data.certState}
      Special Training: ${data.specialTraining}
      
      SECTION 4: SKILLS
      Skills: ${data.skills.join(', ')}
      
      SECTION 5: LEGAL & LOGISTICS
      Vehicle: ${data.ownVehicle}
      License: ${data.driversLicense}
      Citizen: ${data.usCitizen}
      Criminal Record: ${data.criminalRecord}
      Explanation: ${data.criminalExplain}
      SSN: ${data.ssn}
      
      PREFERENCES
      Type: ${data.positionType}
      Desired Pay: ${data.desiredPay}
      Start Date: ${data.startDate}
      Schedule: ${data.scheduleDays ? 'Days ' : ''}${data.scheduleNights ? 'Nights ' : ''}${data.scheduleWeekends ? 'Weekends' : ''}
    `;

    const msgs: ApplicationMessage[] = [
      { role: 'assistant', text: "Please provide your application details.", timestamp: new Date().toISOString() },
      { role: 'user', text: narrative, timestamp: new Date().toISOString() },
      { role: 'assistant', text: "Thank you. Application received.", timestamp: new Date().toISOString() }
    ];
    
    onTranscriptUpdate(msgs);
    return msgs;
  };

  const handleFinalSubmit = () => {
    if (!hasSigned || !canvasRef.current) {
      alert("Please sign the application before submitting.");
      return;
    }
    const signatureBase64 = canvasRef.current.toDataURL('image/jpeg', 0.7);
    const history = generateTranscript();
    onFinish(history, signatureBase64);
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      
      {/* Upload Modal */}
      {showUploadModal && (
        <ResidencyUploadModal 
          firstName={applicant.name.split(' ')[0]} 
          lastName={applicant.name.split(' ')[1] || ''} 
          onSuccess={() => { setUploadStatus('Uploaded'); setShowUploadModal(false); }} 
          onCancel={() => setShowUploadModal(false)} 
        />
      )}

      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
         <div>
           <h2 className="text-xl font-black text-[#1a5a96] uppercase tracking-tight">Standard Application</h2>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Step {step} of 5</p>
         </div>
         <div className="flex gap-1">
            {[1,2,3,4,5].map(i => (
              <div key={i} className={`w-8 h-1 rounded-full transition-all ${step >= i ? 'bg-[#1a5a96]' : 'bg-slate-200'}`}></div>
            ))}
         </div>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-grow overflow-y-auto p-6 md:p-12 pb-32">
        <div className="max-w-3xl mx-auto space-y-12">
          
          {/* STEP 1: PERSONAL & RESIDENCY */}
          {step === 1 && (
            <div className="animate-in slide-in-from-right-8 duration-500 space-y-8">
              <section>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 bg-blue-100 text-[#1a5a96] rounded-lg flex items-center justify-center text-sm">1</span>
                  Personal Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                   <div className="space-y-2 group relative">
                      <Tooltip text="Must match your government issued ID." />
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date of Birth</label>
                      <input type="date" value={data.dob} onChange={e => handleChange('dob', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none transition-colors" />
                   </div>
                   <div className="space-y-2 group relative">
                      <Tooltip text="Required for federal EEO reporting." />
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gender</label>
                      <select value={data.gender} onChange={e => handleChange('gender', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none">
                        <option value="">Select...</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                   </div>
                </div>
                <div className="space-y-2 group relative">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ethnicity (EEO)</label>
                    <select value={data.ethnicity} onChange={e => handleChange('ethnicity', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none">
                        <option value="">Select...</option>
                        <option value="White">White</option>
                        <option value="Black or African American">Black or African American</option>
                        <option value="Hispanic or Latino">Hispanic or Latino</option>
                        <option value="Asian">Asian</option>
                        <option value="Two or More Races">Two or More Races</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 bg-blue-100 text-[#1a5a96] rounded-lg flex items-center justify-center text-sm">2</span>
                  Address & Residency
                </h3>
                <div className="space-y-4">
                  <div className="group relative">
                    <Tooltip text="Current physical address for background check." />
                    <input placeholder="Street Address" value={data.address1} onChange={e => handleChange('address1', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <input placeholder="City" value={data.city} onChange={e => handleChange('city', e.target.value)} className="col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                    <input placeholder="State" value={data.state} onChange={e => handleChange('state', e.target.value)} className="p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                    <input placeholder="Zip" value={data.zip} onChange={e => handleChange('zip', e.target.value)} className="p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                  </div>
                  
                  <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-4">
                     <div className="flex items-center justify-between group relative">
                        <Tooltip text="Required to determine state tax withholding forms." />
                        <label className="text-xs font-black uppercase tracking-widest text-[#1a5a96]">SC Resident for 12+ Months?</label>
                        <div className="flex gap-4">
                           {['Yes', 'No'].map(opt => (
                             <label key={opt} className="flex items-center gap-2 cursor-pointer">
                               <input type="radio" checked={data.scResident === opt} onChange={() => handleChange('scResident', opt)} className="accent-[#1a5a96]" />
                               <span className="text-sm font-bold text-slate-600">{opt}</span>
                             </label>
                           ))}
                        </div>
                     </div>
                     {/* CONDITIONAL: Previous Address */}
                     {data.scResident === 'No' && (
                        <div className="animate-in slide-in-from-top-2 duration-300 group relative">
                           <Tooltip text="We need your previous state for background check coverage." />
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Previous Address (Last 12 Months)</label>
                           <input placeholder="Full Previous Address (City, State)" value={data.prevAddress} onChange={e => handleChange('prevAddress', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                        </div>
                     )}
                     
                     <div className="flex items-center justify-between pt-2 border-t border-blue-200/50">
                        <label className="text-xs font-black uppercase tracking-widest text-[#1a5a96]">Lived in NY in past year?</label>
                        <div className="flex gap-4">
                           {['Yes', 'No'].map(opt => (
                             <label key={opt} className="flex items-center gap-2 cursor-pointer">
                               <input type="radio" checked={data.livedInNY === opt} onChange={() => handleChange('livedInNY', opt)} className="accent-[#1a5a96]" />
                               <span className="text-sm font-bold text-slate-600">{opt}</span>
                             </label>
                           ))}
                        </div>
                     </div>
                  </div>
                  
                  {/* Emergency Contact */}
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 mt-4 space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Emergency Contact</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input placeholder="Name" value={data.emergencyName} onChange={e => handleChange('emergencyName', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                          <input placeholder="Phone Number" value={data.emergencyPhone} onChange={e => handleChange('emergencyPhone', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                      </div>
                      <input placeholder="Relationship" value={data.emergencyRel} onChange={e => handleChange('emergencyRel', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                  </div>

                  {/* Upload Button */}
                  <button 
                    onClick={() => setShowUploadModal(true)}
                    className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-400 font-bold uppercase tracking-widest hover:border-[#1a5a96] hover:text-[#1a5a96] transition-all flex items-center justify-center gap-2 group relative"
                  >
                    <Tooltip text="Optional: Upload driver's license or utility bill." />
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0l-4 4m4-4v12" /></svg>
                    {uploadStatus === 'Pending' ? 'Upload Proof of Residency (Optional)' : 'Proof of Residency Uploaded ✓'}
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* STEP 2: EMPLOYMENT */}
          {step === 2 && (
            <div className="animate-in slide-in-from-right-8 duration-500 space-y-8">
               <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                  <p className="text-[#1a5a96] text-sm font-bold leading-relaxed">
                     Please list your two most recent employers. If you have no professional experience, list personal care experience or type "N/A".
                  </p>
               </div>
               
               {/* Job 1 */}
               <section className="bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                 <h4 className="font-black text-slate-800 uppercase tracking-widest mb-6 border-b border-slate-200 pb-2">Most Recent Employer</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="group relative">
                      <Tooltip text="Exact company name helps us verify employment." />
                      <input placeholder="Company Name" value={data.job1Company} onChange={e => handleChange('job1Company', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                    </div>
                    <input placeholder="Position / Title" value={data.job1Position} onChange={e => handleChange('job1Position', e.target.value)} className="p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 </div>
                 <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Start Date</label>
                      <input type="date" value={data.job1Start} onChange={e => handleChange('job1Start', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">End Date</label>
                      <input type="date" value={data.job1End} onChange={e => handleChange('job1End', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none" />
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                     <input placeholder="Pay Rate ($/hr)" value={data.job1Pay} onChange={e => handleChange('job1Pay', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                     <input placeholder="Supervisor Name/Phone" value={data.job1Supervisor} onChange={e => handleChange('job1Supervisor', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 </div>
                 <input placeholder="Reason for Leaving" value={data.job1Reason} onChange={e => handleChange('job1Reason', e.target.value)} className="w-full p-4 mb-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 
                 <div className="group relative">
                   <Tooltip text="Be specific about the care you provided (e.g. transfers, feeding)." />
                   <textarea placeholder="Main duties..." value={data.job1Duties} onChange={e => handleChange('job1Duties', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96] h-24 resize-none" />
                 </div>
               </section>

               {/* Job 2 */}
               <section className="bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                 <h4 className="font-black text-slate-800 uppercase tracking-widest mb-6 border-b border-slate-200 pb-2">Previous Employer</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input placeholder="Company Name" value={data.job2Company} onChange={e => handleChange('job2Company', e.target.value)} className="p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                    <input placeholder="Position / Title" value={data.job2Position} onChange={e => handleChange('job2Position', e.target.value)} className="p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 </div>
                 <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Start Date</label>
                      <input type="date" value={data.job2Start} onChange={e => handleChange('job2Start', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">End Date</label>
                      <input type="date" value={data.job2End} onChange={e => handleChange('job2End', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none" />
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                     <input placeholder="Pay Rate ($/hr)" value={data.job2Pay} onChange={e => handleChange('job2Pay', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                     <input placeholder="Supervisor Name/Phone" value={data.job2Supervisor} onChange={e => handleChange('job2Supervisor', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 </div>
                 <input placeholder="Reason for Leaving" value={data.job2Reason} onChange={e => handleChange('job2Reason', e.target.value)} className="w-full p-4 mb-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                 <textarea placeholder="Main duties..." value={data.job2Duties} onChange={e => handleChange('job2Duties', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96] h-24 resize-none" />
               </section>
            </div>
          )}

          {/* STEP 3: CREDENTIALS */}
          {step === 3 && (
            <div className="animate-in slide-in-from-right-8 duration-500 space-y-8">
               <section>
                 <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6">Education</h3>
                 <select value={data.educationLevel} onChange={e => handleChange('educationLevel', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none mb-4">
                    <option>High School / GED</option>
                    <option>Some College</option>
                    <option>Associate Degree</option>
                    <option>Bachelor Degree</option>
                    <option>Master Degree</option>
                 </select>
               </section>

               <section>
                 <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6">Certifications</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {[{k: 'hasCNA', l: 'CNA'}, {k: 'hasPCA', l: 'PCA'}, {k: 'hasCPR', l: 'CPR'}].map(({k, l}) => (
                      <div key={k} onClick={() => handleChange(k as keyof FormData, !(data as any)[k])} className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${ (data as any)[k] ? 'bg-[#1a5a96] border-[#1a5a96] text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300' }`}>
                         <div className="flex items-center justify-between">
                            <span className="font-black uppercase tracking-widest">{l}</span>
                            {(data as any)[k] && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                         </div>
                      </div>
                    ))}
                 </div>
                 
                 {/* CONDITIONAL: Cert State */}
                 {(data.hasCNA || data.hasPCA) && (
                    <div className="animate-in slide-in-from-top-2 duration-300 group relative mb-6">
                      <Tooltip text="Enter the state where your license is currently active." />
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">State of Certification</label>
                      <input placeholder="e.g. South Carolina" value={data.certState} onChange={e => handleChange('certState', e.target.value)} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96]" />
                    </div>
                 )}
                 
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Other Special Training</label>
                    <textarea placeholder="List any other relevant training..." value={data.specialTraining} onChange={e => handleChange('specialTraining', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-[#1a5a96] h-24 resize-none" />
                 </div>
               </section>
            </div>
          )}

          {/* STEP 4: SKILLS */}
          {step === 4 && (
            <div className="animate-in slide-in-from-right-8 duration-500 space-y-8">
               <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                  <p className="text-[#1a5a96] text-sm font-bold leading-relaxed">
                     Select all areas where you have professional or personal experience.
                  </p>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SKILL_LIST.map(skill => (
                    <div 
                      key={skill} 
                      onClick={() => toggleSkill(skill)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-4 ${data.skills.includes(skill) ? 'bg-[#f0f9f5] border-[#319890] shadow-sm' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-slate-200'}`}
                    >
                       <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${data.skills.includes(skill) ? 'bg-[#319890] border-[#319890] text-white' : 'bg-white border-slate-300'}`}>
                          {data.skills.includes(skill) && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                       </div>
                       <span className={`font-bold text-sm ${data.skills.includes(skill) ? 'text-[#319890]' : 'text-slate-600'}`}>{skill}</span>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* STEP 5: FINAL REVIEW & SIGNATURE */}
          {step === 5 && (
             <div className="animate-in slide-in-from-right-8 duration-500 space-y-8">
                <section>
                   <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6">Legal & Logistics</h3>
                   <div className="space-y-4">
                      {/* Vehicle & License */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                             <span className="font-bold text-slate-700 text-sm">Own Vehicle?</span>
                             <div className="flex gap-2">
                                {['Yes', 'No'].map(opt => (
                                   <button key={opt} onClick={() => handleChange('ownVehicle', opt)} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest ${data.ownVehicle === opt ? 'bg-[#1a5a96] text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>{opt}</button>
                                ))}
                             </div>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                             <span className="font-bold text-slate-700 text-sm">Driver's License?</span>
                             <div className="flex gap-2">
                                {['Yes', 'No'].map(opt => (
                                   <button key={opt} onClick={() => handleChange('driversLicense', opt)} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest ${data.driversLicense === opt ? 'bg-[#1a5a96] text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>{opt}</button>
                                ))}
                             </div>
                          </div>
                      </div>

                      {/* Citizen */}
                      <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                         <span className="font-bold text-slate-700">Legally authorized to work in US?</span>
                         <div className="flex gap-2">
                            {['Yes', 'No'].map(opt => (
                               <button key={opt} onClick={() => handleChange('usCitizen', opt)} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest ${data.usCitizen === opt ? 'bg-[#1a5a96] text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>{opt}</button>
                            ))}
                         </div>
                      </div>

                      {/* Criminal Record w/ Conditional Explain */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4 group relative">
                         <Tooltip text="A background check will be conducted. Please be honest." />
                         <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-700">Any criminal record (Misdemeanor/Felony)?</span>
                            <div className="flex gap-2">
                                {['Yes', 'No'].map(opt => (
                                   <button key={opt} onClick={() => handleChange('criminalRecord', opt)} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest ${data.criminalRecord === opt ? 'bg-red-500 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>{opt}</button>
                                ))}
                            </div>
                         </div>
                         {data.criminalRecord === 'Yes' && (
                            <textarea placeholder="Please explain..." value={data.criminalExplain} onChange={e => handleChange('criminalExplain', e.target.value)} className="w-full p-4 bg-white border border-red-200 rounded-xl font-bold text-slate-700 outline-none focus:border-red-500 animate-in slide-in-from-top-2" />
                         )}
                      </div>

                      <div className="space-y-2 group relative">
                          <Tooltip text="Securely encrypted. Required for formal background check." />
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Social Security Number</label>
                          <input placeholder="XXX-XX-XXXX" value={data.ssn} onChange={e => handleChange('ssn', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                      </div>
                   </div>
                </section>

                <section>
                   <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6">Preferences</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2 group relative">
                          <Tooltip text="We will try to match this, but rates depend on assignment." />
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Desired Pay ($/hr)</label>
                          <input placeholder="$15.00" value={data.desiredPay} onChange={e => handleChange('desiredPay', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Desired Position</label>
                          <select value={data.positionType} onChange={e => handleChange('positionType', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none">
                             <option>Companion</option>
                             <option>Home Health Aide (HHA)</option>
                             <option>CNA</option>
                          </select>
                      </div>
                   </div>
                   
                   <div className="space-y-2 mb-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Earliest Start Date</label>
                      <input type="date" value={data.startDate} onChange={e => handleChange('startDate', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:border-[#1a5a96] outline-none" />
                   </div>

                   <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 block">Available Shifts</label>
                      <div className="flex flex-wrap gap-4">
                         <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={data.scheduleDays} onChange={() => handleChange('scheduleDays', !data.scheduleDays)} className="w-5 h-5 accent-[#1a5a96] rounded" />
                            <span className="font-bold text-slate-700">Days</span>
                         </label>
                         <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={data.scheduleNights} onChange={() => handleChange('scheduleNights', !data.scheduleNights)} className="w-5 h-5 accent-[#1a5a96] rounded" />
                            <span className="font-bold text-slate-700">Nights</span>
                         </label>
                         <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={data.scheduleWeekends} onChange={() => handleChange('scheduleWeekends', !data.scheduleWeekends)} className="w-5 h-5 accent-[#1a5a96] rounded" />
                            <span className="font-bold text-slate-700">Weekends</span>
                         </label>
                      </div>
                   </div>
                </section>

                <section className="pt-8 border-t border-slate-200">
                    <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-2">
                       Authorization Signature
                       <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] rounded-md font-bold uppercase tracking-widest">Required</span>
                    </h3>
                    <div className="bg-slate-50 border-2 border-slate-200 rounded-[24px] overflow-hidden group relative hover:border-[#1a5a96] transition-colors">
                        <Tooltip text="Use your mouse or finger to sign your name." />
                        <canvas 
                           ref={canvasRef}
                           width={600}
                           height={160}
                           onMouseDown={startDrawing}
                           onMouseMove={draw}
                           onMouseUp={stopDrawing}
                           onMouseOut={stopDrawing}
                           onTouchStart={startDrawing}
                           onTouchMove={draw}
                           onTouchEnd={stopDrawing}
                           className="w-full h-[160px] cursor-crosshair touch-none bg-white"
                        />
                    </div>
                    <div className="flex justify-between mt-2">
                       <button onClick={clearSignature} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-red-500">Clear Signature</button>
                       <span className="text-[10px] text-slate-400 font-medium italic">By signing, I certify that my answers are true and complete.</span>
                    </div>
                </section>

             </div>
          )}

        </div>
      </div>

      {/* Footer Navigation */}
      <div className="p-8 border-t border-slate-100 bg-white flex justify-between items-center z-10">
         <button 
           onClick={() => setStep(s => Math.max(1, s - 1))} 
           disabled={step === 1}
           className="px-8 py-4 rounded-xl font-bold text-slate-400 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent transition-colors uppercase tracking-widest text-xs"
         >
           Back
         </button>
         
         {step < 5 ? (
           <button 
             onClick={() => setStep(s => Math.min(5, s + 1))} 
             className="px-10 py-4 bg-[#1a5a96] text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs shadow-xl hover:bg-[#154272] hover:scale-105 transition-all"
           >
             Next Step
           </button>
         ) : (
           <button 
             onClick={handleFinalSubmit}
             className={`px-12 py-4 rounded-xl font-black uppercase tracking-[0.2em] text-xs shadow-xl transition-all ${hasSigned ? 'bg-[#319890] text-white hover:bg-[#287d76] hover:scale-105' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
           >
             Submit Application
           </button>
         )}
      </div>

    </div>
  );
};

export default TextApplication;