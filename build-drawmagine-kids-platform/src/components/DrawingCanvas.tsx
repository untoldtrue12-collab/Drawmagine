import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Palette, Trash2, CheckCircle, Undo } from 'lucide-react';

interface DrawingCanvasProps {
  onSave: (imageData: string) => void;
  onCancel: () => void;
  title?: string;
}

const COLORS = [
  '#FF5733', '#FFBD33', '#75FF33', '#33FFBD', 
  '#3357FF', '#9B33FF', '#FF33A1', '#000000', 
  '#FFFFFF' // Eraser essentially
];

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ onSave, onCancel, title = "My Awesome Drawing" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#FF5733');
  const [brushSize, setBrushSize] = useState(8);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set background to white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      setHistory([...history, canvas.toDataURL()]);
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveToHistory();

    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    if (canvas && rect) {
      ctx.moveTo(clientX - rect.left, clientY - rect.top);
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const undo = () => {
    if (history.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previous = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    setHistory(newHistory);

    const img = new Image();
    img.src = previous;
    img.onload = () => {
      if (canvas && ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    saveToHistory();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataURL = canvas.toDataURL('image/png');
    onSave(dataURL);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#FFFDF0] border-4 border-teal-500 rounded-3xl p-6 max-w-2xl w-full flex flex-col items-center gap-4 relative shadow-2xl"
      >
        <h2 className="text-2xl font-bold text-[#2C3E50]">{title} ✨</h2>
        
        {/* Canvas wrapper */}
        <div className="border-4 border-[#2C3E50] rounded-2xl bg-white overflow-hidden shadow-inner cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={500}
            height={350}
            className="max-w-full"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
        </div>

        {/* Color Palette */}
        <div className="flex flex-wrap justify-center gap-2 mt-2 bg-yellow-100 p-3 rounded-2xl border-2 border-yellow-200">
          <Palette className="text-yellow-600 mt-1" />
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full border-2 border-[#2C3E50] transition-transform ${color === c ? 'scale-125 ring-2 ring-orange-500' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }}
              title={c === '#FFFFFF' ? 'Eraser' : c}
            />
          ))}
        </div>

        {/* Brush Controls */}
        <div className="flex items-center gap-4 w-full justify-center">
          <label className="font-bold text-[#2C3E50] text-sm">Brush Size:</label>
          <input
            type="range"
            min="2"
            max="30"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-40 accent-teal-500 h-3 bg-teal-100 rounded-lg appearance-none cursor-pointer"
          />
          <span className="font-bold text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded border border-teal-200">{brushSize}px</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-2 w-full">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="flex-1 py-3 px-4 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 text-[#2C3E50] font-bold rounded-2xl border-2 border-gray-400 flex justify-center items-center gap-2 transition"
          >
            <Undo size={18} /> Undo
          </button>
          <button
            onClick={clearCanvas}
            className="flex-1 py-3 px-4 bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold rounded-2xl border-2 border-orange-300 flex justify-center items-center gap-2 transition"
          >
            <Trash2 size={18} /> Clear
          </button>
        </div>

        <div className="flex gap-4 w-full">
          <button
            onClick={onCancel}
            className="flex-1 py-4 font-bold text-gray-500 bg-white hover:bg-gray-50 border-2 border-gray-300 rounded-2xl transition"
          >
            Go Back
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-4 font-bold text-white bg-teal-500 hover:bg-teal-600 rounded-2xl shadow-md transform hover:scale-102 flex items-center justify-center gap-2 transition"
          >
            <CheckCircle /> Save & Share!
          </button>
        </div>
      </motion.div>
    </div>
  );
};
