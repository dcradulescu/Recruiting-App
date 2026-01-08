
import React, { useRef, useState } from 'react';

interface SignatureModalProps {
  firstName: string;
  lastName: string;
  onComplete: (signatureBase64: string) => void;
  onCancel: () => void;
}

const XAVIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

const SignatureModal: React.FC<SignatureModalProps> = ({ firstName, lastName, onComplete, onCancel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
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

  const handleConfirm = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsSaving(true);
    const base64 = canvas.toDataURL('image/png');
    
    const currentDate = new Date().toLocaleDateString('en-US', {
      month: '2-digit', day: '2-digit', year: 'numeric'
    }).replace(/\//g, '-');

    try {
      await fetch(XAVIER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          currentDate,
          documentType: 'Signature',
          fileBase64: base64,
          fileName: 'signature.png',
          source: 'Angel_AI_Signature'
        }),
        mode: 'no-cors'
      });
      onComplete(base64);
    } catch (err) {
      console.error("Signature upload failed", err);
      // Proceed even if webhook fails (no-cors limits)
      onComplete(base64);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <div className="bg-white w-full max-w-lg rounded-[48px] shadow-2xl overflow-hidden border border-white animate-in zoom-in duration-300">
        <div className="bg-[#1a5a96] p-10 text-white text-center">
          <h3 className="text-xl font-black uppercase tracking-[0.3em]">Sign Protocol</h3>
          <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest mt-2">Digital Legal Authorization</p>
        </div>
        <div className="p-10">
          <div className="bg-slate-50 border-2 border-slate-100 rounded-[32px] overflow-hidden mb-6">
            <canvas 
              ref={canvasRef} 
              width={500} 
              height={220} 
              onMouseDown={startDrawing} 
              onMouseMove={draw} 
              onMouseUp={stopDrawing} 
              onMouseOut={stopDrawing} 
              onTouchStart={startDrawing} 
              onTouchMove={draw} 
              onTouchEnd={stopDrawing} 
              className="w-full h-[220px] cursor-crosshair touch-none" 
            />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => { const ctx = canvasRef.current?.getContext('2d'); ctx?.clearRect(0,0,500,220); }} 
              className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400"
            >
              Clear
            </button>
            <button 
              disabled={isSaving} 
              onClick={handleConfirm} 
              className="flex-1 py-4 bg-[#1a5a96] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all"
            >
              {isSaving ? 'Securing...' : 'Verify & Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;
