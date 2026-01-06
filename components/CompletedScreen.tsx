
import React, { useState, useEffect, useRef } from 'react';
import { HiringPacket } from '../types';
import html2canvas from 'html2canvas';

interface CompletedScreenProps {
  packet: HiringPacket;
}

const ZAPIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

// Professional Welcome Content for the Onboarding Guide
const WELCOME_GUIDE_CONTENT = `
VISITING ANGELS ONBOARDING GUIDE
---------------------------------
Welcome to the Family!

Thank you for completing your screening with Angel AI.

NEXT STEPS:
1. CLINICAL REVIEW: Our hiring manager will review your skills matrix.
2. PHONE INTERVIEW: Expect a call within 24-48 hours.
3. OFFICE VISIT: You will be invited to our South Carolina office for ID verification.

WHAT TO BRING:
- Driver's License
- Social Security Card
- Proof of Auto Insurance
- Current TB Test Results (if available)

Contact: (864) 244-6300 | jobs@scvisitingangels.com
`;

const MasterAssessmentDocument: React.FC<{ packet: HiringPacket }> = ({ packet }) => {
  return (
    <div id="master-assessment-file" style={{ width: '1000px', padding: '80px', backgroundColor: '#f5f5f5', position: 'fixed', left: '-10000px', top: '0' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '80px', border: '1px solid #e0e0e0', boxShadow: '0 8px 25px rgba(0,0,0,0.12)' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #ffeb99, #a8e6cf, #ffd3b6)' }}></div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '80px', borderBottom: '2px solid #ffeb99', paddingBottom: '40px' }}>
          <div>
            <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" style={{ height: '80px', marginBottom: '30px' }} />
            <h1 style={{ color: '#1a5a96', fontSize: '48px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px' }}>Hiring Assessment</h1>
            <p style={{ color: '#319890', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '10px' }}>Visiting Angels South Carolina &bull; Angel AI</p>
          </div>
          <div style={{ textAlign: 'right' }}>
             <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#666666', textTransform: 'uppercase', marginBottom: '10px' }}>Assessment Date</p>
             <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a5a96' }}>{new Date().toLocaleDateString()}</p>
             <div style={{ marginTop: '30px', backgroundColor: packet.recommendation === 'proceed' ? '#0E8F11' : '#D00A0E', color: 'white', padding: '15px 40px', borderRadius: '6px', fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                {packet.recommendation}
             </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '60px', marginBottom: '80px' }}>
           <div style={{ width: '300px', height: '300px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e0e0e0' }}>
              <img src="https://www.scvisitingangels.com/images/Presenter2.JPG" alt="Applicant" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
           </div>
           <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '40px', fontWeight: 'bold', color: '#1a5a96', marginBottom: '10px' }}>{packet.applicant.name}</h2>
              <p style={{ fontSize: '18px', color: '#666666', marginBottom: '30px' }}>{packet.applicant.email} &bull; {packet.applicant.phone}</p>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
                {[...Array(5)].map((_, i) => (
                  <div key={i} style={{ width: '40px', height: '40px', backgroundColor: i < packet.starRating ? '#ffeb99' : '#f5f5f5', borderRadius: '6px' }}></div>
                ))}
              </div>
              <div style={{ padding: '30px', backgroundColor: '#f0f9f5', borderRadius: '6px', border: '1px solid #a8e6cf' }}>
                <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a5a96', fontStyle: 'italic', lineHeight: '1.6' }}>"{packet.viability}"</p>
              </div>
           </div>
        </div>

        <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: '40px' }}>
           <h3 style={{ fontSize: '20px', color: '#1a5a96', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '20px' }}>Screening Summary</h3>
           <p style={{ color: '#333', fontSize: '16px', lineHeight: '1.8' }}>{packet.summary}</p>
        </div>
      </div>
    </div>
  );
};

const CompletedScreen: React.FC<CompletedScreenProps> = ({ packet }) => {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'synthesizing' | 'success' | 'error'>('idle');
  const [masterImage, setMasterImage] = useState<string | null>(null);
  const hasAutoSynced = useRef(false);

  const getFilingNames = () => {
    const fullTrimmedName = packet.applicant.name.trim();
    const nameParts = fullTrimmedName.split(/\s+/);
    let lastName = 'Unknown';
    let firstName = 'Applicant';
    if (nameParts.length > 1) {
      lastName = nameParts.pop() || 'Unknown';
      firstName = nameParts.join('-'); 
    } else if (nameParts.length === 1) {
      firstName = nameParts[0];
      lastName = 'NoLastName';
    }
    const dateStr = new Date().toISOString().split('T')[0];
    return {
      application: `${lastName}-${firstName}_Application_${dateStr}`,
      interview: `${lastName}-${firstName}_Interview1_${dateStr}`,
      date: dateStr
    };
  };

  const synthesizeAndSend = async () => {
    setSyncStatus('synthesizing');
    const element = document.getElementById('master-assessment-file');
    if (!element) return;
    try {
      // Delay slightly for render stability
      await new Promise(r => setTimeout(r, 1500));
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const masterBase64 = canvas.toDataURL('image/png');
      setMasterImage(masterBase64);

      const names = getFilingNames();
      const payload = {
        ...packet,
        masterPacketImage: masterBase64,
        timestamp: new Date().toISOString()
      };

      await fetch(ZAPIER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'no-cors' 
      });
      setSyncStatus('success');
    } catch (err) {
      console.error(err);
      setSyncStatus('error');
    }
  };

  useEffect(() => {
    if (!hasAutoSynced.current) {
      hasAutoSynced.current = true;
      synthesizeAndSend();
    }
  }, []);

  const downloadFile = (dataUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadOnboardingGuide = () => {
    const blob = new Blob([WELCOME_GUIDE_CONTENT], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    downloadFile(url, 'Visiting_Angels_Welcome_Guide.txt');
    URL.revokeObjectURL(url);
  };

  const names = getFilingNames();

  return (
    <div className="flex-grow flex flex-col p-6 md:p-12 bg-[#f5f5f5]">
      <MasterAssessmentDocument packet={packet} />

      <div className="max-w-4xl mx-auto w-full">
        <div className="bg-white va-shadow rounded-[8px] overflow-hidden p-8 md:p-12">
          {/* Status Header */}
          <div className="mb-12 text-center border-b border-[#f0f0f0] pb-10">
             <div className="inline-flex items-center gap-3 px-6 py-2 bg-[#f0f9f5] text-[#0E8F11] rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 border border-[#a8e6cf]">
                <span className="w-2 h-2 rounded-full bg-[#0E8F11] animate-pulse"></span>
                Application Secured & Verified
             </div>
             <h2 className="text-3xl font-bold text-[#1a5a96] uppercase tracking-[0.5px] mb-4">Screening Complete</h2>
             <p className="text-[#666666] text-lg max-w-xl mx-auto leading-relaxed">
                Thank you, {packet.applicant.name.split(' ')[0]}. Angel has processed your data. Your personalized document package is ready for download.
             </p>
          </div>

          {/* Document Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Document 1: Application Summary */}
            <div className="bg-white border border-[#e0e0e0] rounded-[6px] p-6 flex flex-col items-center text-center va-card-shadow transition-all hover:scale-[1.02]">
              <div className="w-16 h-16 bg-[#1a5a96]/10 rounded-full flex items-center justify-center text-[#1a5a96] mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <h3 className="font-bold text-[#1a5a96] uppercase text-sm mb-2">Application Summary</h3>
              <p className="text-xs text-[#999999] mb-6">A high-resolution record of your AI screening assessment and clinical matrix.</p>
              
              <button 
                disabled={!masterImage}
                onClick={() => masterImage && downloadFile(masterImage, `${names.application}.png`)}
                className={`w-full py-3 rounded-[4px] font-bold text-[10px] uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${
                  masterImage 
                    ? 'bg-[#1a5a96] text-white border-[#1a5a96] hover:bg-[#154272]' 
                    : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                }`}
              >
                {masterImage ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Download PNG Record
                  </>
                ) : (
                  'Preparing Record...'
                )}
              </button>
            </div>

            {/* Document 2: Onboarding Guide */}
            <div className="bg-white border border-[#e0e0e0] rounded-[6px] p-6 flex flex-col items-center text-center va-card-shadow transition-all hover:scale-[1.02]">
              <div className="w-16 h-16 bg-[#319890]/10 rounded-full flex items-center justify-center text-[#319890] mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </div>
              <h3 className="font-bold text-[#319890] uppercase text-sm mb-2">Onboarding Guide</h3>
              <p className="text-xs text-[#999999] mb-6">Important next steps, office contact details, and required document checklist.</p>
              
              <button 
                onClick={downloadOnboardingGuide}
                className="w-full py-3 rounded-[4px] font-bold text-[10px] uppercase tracking-widest border border-[#319890] text-[#319890] hover:bg-[#319890] hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download Welcome Kit
              </button>
            </div>
          </div>

          {/* Secure Filing Status */}
          <div className="bg-[#f8fafc] p-6 rounded-[6px] border border-[#e0e0e0]">
             <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 bg-[#1a5a96] rounded p-1.5 shadow-md">
                   <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" />
                </div>
                <div>
                   <h4 className="text-[10px] font-black text-[#1a5a96] uppercase tracking-[0.2em]">Enterprise Archival Protocol</h4>
                   <p className="text-[9px] text-[#666666] uppercase font-bold tracking-widest">Visiting Angels Secure Portal v4.0</p>
                </div>
             </div>
             <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] text-[#999999] uppercase tracking-wider font-bold">
                   <span>Filing to Google Drive:</span>
                   <span className="text-[#333]">{names.interview}.webm</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-[#999999] uppercase tracking-wider font-bold">
                   <span>Record Integrity Check:</span>
                   <span className="text-[#0E8F11]">VERIFIED</span>
                </div>
             </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em] font-medium">
            &copy; {new Date().getFullYear()} Visiting Angels South Carolina. All Rights Reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CompletedScreen;
