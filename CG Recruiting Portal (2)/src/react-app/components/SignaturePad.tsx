import React, { useRef, useState, useEffect } from 'react';
import { Trash2, Check } from 'lucide-react';

interface SignaturePadProps {
  onSign: (signature: string) => void;
  value?: string;
}

/**
 * Enhanced signature pad with undo/redo and better UX
 */
export const SignaturePad: React.FC<SignaturePadProps> = ({ onSign, value }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [strokes, setStrokes] = useState<ImageData[]>([]);
  const [currentStroke, setCurrentStroke] = useState<{x: number, y: number}[]>([]);

  useEffect(() => {
    if (value && canvasRef.current) {
      const img = new Image();
      img.onload = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          setHasSigned(true);
        }
      };
      img.src = value;
    }
  }, [value]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setHasSigned(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    draw(e);
  };

  const stopDrawing = () => {
    if (isDrawing && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        const imageData = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
        setStrokes([...strokes, imageData]);
      }
    }
    setIsDrawing(false);
    setCurrentStroke([]);
    
    if (canvasRef.current) {
      const signatureBase64 = canvasRef.current.toDataURL('image/jpeg', 0.7);
      onSign(signatureBase64);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1a5a96';

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ((e as React.TouchEvent).touches) {
      clientX = (e as React.TouchEvent).touches[0].clientX;
      clientY = (e as React.TouchEvent).touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    setCurrentStroke([...currentStroke, {x, y}]);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSigned(false);
      setStrokes([]);
      setCurrentStroke([]);
      onSign('');
    }
  };

  const undoLastStroke = () => {
    if (strokes.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const newStrokes = strokes.slice(0, -1);
    setStrokes(newStrokes);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (newStrokes.length > 0) {
      ctx.putImageData(newStrokes[newStrokes.length - 1], 0, 0);
    } else {
      setHasSigned(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="
        relative bg-white border-2 border-slate-200 rounded-[24px] overflow-hidden
        transition-all duration-300
        hover:border-[#1a5a96] hover:shadow-lg hover:shadow-blue-100/50
        group
      ">
        <canvas
          ref={canvasRef}
          width={600}
          height={180}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-[180px] cursor-crosshair touch-none"
        />
        
        {/* Placeholder text */}
        {!hasSigned && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-slate-300 font-bold text-lg uppercase tracking-wider">
              Sign Here
            </span>
          </div>
        )}

        {/* Validation checkmark */}
        {hasSigned && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full border border-green-200 animate-in zoom-in duration-300">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Signed</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={undoLastStroke}
            disabled={strokes.length === 0}
            className="
              px-4 py-2 rounded-lg
              text-xs font-bold uppercase tracking-widest
              text-slate-400 hover:text-amber-600
              hover:bg-amber-50
              disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed
              transition-all
            "
          >
            Undo
          </button>
          
          <button
            onClick={clearSignature}
            disabled={!hasSigned}
            className="
              flex items-center gap-2 px-4 py-2 rounded-lg
              text-xs font-bold uppercase tracking-widest
              text-slate-400 hover:text-red-600
              hover:bg-red-50
              disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed
              transition-all
            "
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>

        <p className="text-[10px] text-slate-400 font-medium italic">
          By signing, I certify that my answers are true and complete.
        </p>
      </div>
    </div>
  );
};
