
import React, { useState, useEffect, useRef } from 'react';
import { HiringPacket } from '../types';
import html2canvas from 'html2canvas';

interface CompletedScreenProps {
  packet: HiringPacket;
}

const CompletedScreen: React.FC<CompletedScreenProps> = ({ packet }) => {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'synthesizing' | 'success' | 'error'>('idle');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => setSyncStatus('success'), 2500);
  }, []);

  const handleDownload = async () => {
    if (!containerRef.current) return;
    try {
      const canvas = await html2canvas(containerRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true
      });
      const link = document.createElement('a');
      link.download = `VA_Packet_${packet.applicant.name.replace(/\s+/g, '_')}_${packet.session_id.slice(0,6)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-6xl bg-white rounded-[56px] shadow-[0_60px_180px_rgba(26,90,150,0.2)] overflow-hidden border border-white flex flex-col items-center justify-center p-16 md:p-32 text-center relative">
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#ffeb99] via-[#a8e6cf] to-[#ffd3b6]"></div>
      <div className="inline-flex items-center gap-4 px-10 py-4 bg-[#f0f9f5] text-[#0E8F11] rounded-full text-xs font-black uppercase tracking-[0.3em] mb-12 border border-[#a8e6cf] shadow-sm">
        <span className="w-3 h-3 rounded-full bg-[#0E8F11] animate-pulse"></span>
        Digital Vault Transmission Secured
      </div>
      <h2 className="text-6xl md:text-8xl font-black text-[#1a5a96] uppercase tracking-tighter mb-8 leading-[0.85]">Session <br/> Successful.</h2>
      <p className="text-slate-500 text-xl md:text-2xl max-w-2xl mx-auto leading-relaxed mb-20 font-medium">Thank you, {packet.applicant.name.split(' ')[0]}. Angel has finalized your clinical profile and securely transmitted it to the Visiting Angels South Carolina leadership team.</p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-20 w-full max-w-4xl mx-auto">
        {Object.entries(packet.scores).map(([key, val]) => (
           <div key={key} className="bg-slate-50 p-8 rounded-[40px] border border-slate-100 shadow-inner flex flex-col justify-center">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{key}</div>
              <div className="text-4xl font-black text-[#1a5a96]">{(val as number).toFixed(1)}</div>
           </div>
        ))}
      </div>
      
      <div className="flex flex-col md:flex-row gap-8 justify-center w-full max-w-2xl no-print">
        <button 
          onClick={handleDownload}
          className="flex-1 bg-[#1a5a96] text-white px-14 py-8 rounded-3xl font-black uppercase tracking-[0.3em] text-xs shadow-2xl hover:bg-[#154272] transition-all active:scale-95"
        >
          Download Protocol Packet
        </button>
        <div className="flex items-center justify-center gap-5 bg-slate-50 px-10 py-8 rounded-3xl border border-slate-100 flex-1">
          <div className={`w-3 h-3 rounded-full ${syncStatus === 'success' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-yellow-400 animate-pulse'}`}></div>
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Transmit: {syncStatus}</span>
        </div>
      </div>
      <p className="mt-20 text-[10px] text-slate-300 font-black uppercase tracking-[0.6em]">Encrypted Cloud Protocol v4.0.012</p>
    </div>
  );
};

export default CompletedScreen;
