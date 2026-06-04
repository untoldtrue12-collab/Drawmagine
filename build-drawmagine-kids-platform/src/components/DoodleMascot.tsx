import React from 'react';
import { motion } from 'framer-motion';

interface DoodleMascotProps {
  message?: string;
  className?: string;
  expression?: 'happy' | 'excited' | 'thinking';
}

export const DoodleMascot: React.FC<DoodleMascotProps> = ({ 
  message = "Let's draw something amazing!", 
  className = "",
  expression = 'happy' 
}) => {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <motion.div
        animate={{
          y: [0, -10, 0],
          rotate: expression === 'excited' ? [0, -15, 15, -15, 0] : [0, 5, -5, 0],
        }}
        transition={{
          duration: expression === 'excited' ? 0.5 : 2,
          repeat: Infinity,
          repeatType: "reverse",
        }}
        className="relative w-24 h-24 flex items-center justify-center cursor-pointer select-none"
      >
        {/* Cartoon Pencil "Doodle" */}
        <div className="absolute w-12 h-20 bg-orange-400 rounded-t-full rounded-b-md border-4 border-[#2C3E50] flex flex-col items-center justify-between shadow-lg overflow-hidden">
          {/* Eraser */}
          <div className="w-full h-4 bg-pink-400 border-b-4 border-[#2C3E50] flex items-center justify-center">
            <div className="w-10 h-1 bg-pink-300 rounded"></div>
          </div>
          {/* Pencil Body Stripe */}
          <div className="flex gap-1 h-10 w-full justify-center px-1">
            <div className="w-2 h-full bg-orange-500 opacity-50"></div>
            <div className="w-2 h-full bg-orange-300 opacity-50"></div>
          </div>
          {/* Eyes */}
          <div className="flex gap-3 mt-1">
            <div className="w-3 h-3 bg-white rounded-full border-2 border-[#2C3E50] relative">
              <div className="w-1 h-1 bg-[#2C3E50] rounded-full absolute top-0.5 left-0.5"></div>
            </div>
            <div className="w-3 h-3 bg-white rounded-full border-2 border-[#2C3E50] relative">
              <div className="w-1 h-1 bg-[#2C3E50] rounded-full absolute top-0.5 left-0.5"></div>
            </div>
          </div>
          {/* Smile */}
          <div className="w-4 h-2 border-b-4 border-[#2C3E50] rounded-full mb-3"></div>
          {/* Tip (Wood) */}
          <div className="w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-t-[20px] border-t-yellow-100 relative"></div>
          {/* Lead */}
          <div className="absolute bottom-0 w-3 h-3 bg-[#2C3E50] rounded-full"></div>
        </div>
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border-4 border-[#2C3E50] p-4 rounded-3xl shadow-lg relative max-w-xs text-[#2C3E50] font-bold text-base"
        >
          {message}
          {/* Speech Bubble Arrow */}
          <div className="absolute left-0 top-1/2 -translate-x-3 -translate-y-2 w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[12px] border-r-[#2C3E50]"></div>
          <div className="absolute left-0 top-1/2 -translate-x-2 -translate-y-2 w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[10px] border-r-white"></div>
        </motion.div>
      )}
    </div>
  );
};
