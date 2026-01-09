
import React, { useState } from 'react';
import { compressImage } from '../utils/imageCompression';

interface ResidencyUploadModalProps {
  firstName: string;
  lastName: string;
  onSuccess: (data: { type: string; url: string }) => void;
  onCancel: () => void;
}

const ZAPIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

const ResidencyUploadModal: React.FC<ResidencyUploadModalProps> = ({ firstName, lastName, onSuccess, onCancel }) => {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('DL');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<'idle' | 'compressing' | 'sending' | 'done'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [compressionStats, setCompressionStats] = useState<{ original: string; compressed: string } | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadStage('compressing');
    setErrorMsg('');
    setCompressionStats(null);
    
    try {
      let base64 = '';
      
      if (file.type.startsWith('image/')) {
        // Safe: Recursive Compression until < 1MB
        const startSize = file.size;
        base64 = await compressImage(file, 0.9); // Target 0.9 MB
        
        // Calculate approx size of base64 (3/4 of length)
        const endSize = Math.round((base64.length * 3) / 4);
        setCompressionStats({
          original: formatSize(startSize),
          compressed: formatSize(endSize)
        });
      } else {
        // Fallback for PDF/Docs
        if (file.size > 2 * 1024 * 1024) {
             throw new Error("PDF documents must be under 2MB. Please use an Image (Photo) instead.");
        }
        
        base64 = await new Promise((resolve) => {
           const reader = new FileReader();
           reader.onload = (e) => resolve(e.target?.result as string);
           reader.readAsDataURL(file);
        });
        setCompressionStats({
            original: formatSize(file.size),
            compressed: formatSize(file.size) // No compression for non-images
        });
      }

      setUploadStage('sending');

      const currentDate = new Date().toLocaleDateString('en-US', {
        month: '2-digit', day: '2-digit', year: 'numeric'
      }).replace(/\//g, '-');

      const formData = new FormData();
      formData.append('firstName', firstName);
      formData.append('lastName', lastName);
      formData.append('currentDate', currentDate);
      formData.append('documentType', docType);
      
      if (base64.length > 5 * 1024 * 1024) {
         throw new Error("File could not be compressed enough. Please try a different photo.");
      }

      formData.append('fileBase64', base64);
      formData.append('fileName', file.name);
      formData.append('source', 'Angel_AI_Upload');

      await fetch(ZAPIER_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: formData
      });

      setUploadStage('done');
      setTimeout(() => {
          onSuccess({ type: docType, url: `base64:${file.name}` });
      }, 500);

    } catch (err: any) {
      console.error("Upload failed", err);
      setErrorMsg(err.message || "Upload failed. Try a smaller photo.");
      setIsUploading(false);
      setUploadStage('idle');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white">
        <div className="bg-[#1a5a96] p-8 text-white text-center">
          <h3 className="text-xl font-black uppercase tracking-[0.2em]">Secure Upload</h3>
          <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest mt-2">Compliance Verification</p>
        </div>
        <div className="p-8 space-y-6">
          <select 
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-[#1a5a96]"
          >
            <option value="DL">Driver's License</option>
            <option value="POR">Proof of Residency</option>
            <option value="CERT">Certification/License</option>
            <option value="RESUME">Resume / CV</option>
          </select>
          <div className="border-2 border-dashed border-slate-200 rounded-[32px] p-10 flex flex-col items-center justify-center bg-slate-50 hover:border-[#1a5a96] transition-all relative">
            <input 
                type="file" 
                accept="image/*,application/pdf" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={(e) => { setFile(e.target.files?.[0] || null); setErrorMsg(''); setCompressionStats(null); }} 
            />
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-md mb-4">
              {uploadStage === 'compressing' ? (
                 <div className="w-6 h-6 border-2 border-[#1a5a96] border-t-transparent rounded-full animate-spin"></div>
              ) : uploadStage === 'sending' ? (
                 <svg className="w-6 h-6 text-[#1a5a96] animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              ) : (
                 <svg className="w-6 h-6 text-[#1a5a96]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0l-4 4m4-4v12" /></svg>
              )}
            </div>
            <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{file ? file.name : 'Choose Image File'}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-2">JPG, PNG, PDF (Max 10MB)</p>
          </div>
          
          {compressionStats && (
            <div className="flex items-center justify-center gap-4 text-[10px] font-bold uppercase tracking-widest bg-slate-50 p-3 rounded-xl border border-slate-100">
               <span className="text-slate-400 line-through">{compressionStats.original}</span>
               <svg className="w-3 h-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
               <span className="text-green-600">Optimized: {compressionStats.compressed}</span>
            </div>
          )}
          
          {errorMsg && (
             <div className="p-3 bg-red-50 text-red-500 text-[10px] font-bold uppercase tracking-widest rounded-xl text-center">
                {errorMsg}
             </div>
          )}

          <div className="flex gap-4">
            <button onClick={onCancel} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Cancel</button>
            <button disabled={!file || isUploading} onClick={handleUpload} className="flex-1 py-4 bg-[#1a5a96] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl disabled:bg-slate-100 disabled:text-slate-300 transition-all">
              {uploadStage === 'compressing' ? 'Optimizing...' : uploadStage === 'sending' ? 'Transmitting...' : 'Upload Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResidencyUploadModal;
