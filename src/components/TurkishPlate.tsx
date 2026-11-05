import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface TurkishPlateProps {
  plate: string;
  size?: 'sm' | 'md' | 'lg';
  showCopy?: boolean;
}

export const TurkishPlate: React.FC<TurkishPlateProps> = ({
  plate,
  size = 'md',
  showCopy = true,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(plate);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formattedPlate = plate ? plate.toUpperCase().trim() : 'PLAKA';

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 min-w-[95px] h-6',
    md: 'text-xs sm:text-sm px-2 py-0.5 min-w-[110px] h-7',
    lg: 'text-base px-2.5 py-1 min-w-[130px] h-8',
  }[size];

  return (
    <div
      onClick={showCopy ? handleCopy : undefined}
      title={showCopy ? (copied ? 'Kopyalandı!' : 'Plakayı kopyalamak için tıkla') : undefined}
      className={`inline-flex items-center select-none font-bold tracking-wider font-mono border-2 border-slate-900 rounded-[3px] bg-white text-slate-950 shadow-2xs relative overflow-hidden transition-all duration-150 ${
        showCopy ? 'cursor-pointer hover:border-blue-600 active:scale-98' : ''
      } ${sizeClasses}`}
    >
      {/* TR Blue Bar */}
      <div className="absolute left-0 top-0 bottom-0 bg-[#003399] text-white flex flex-col items-center justify-center px-1 text-[8px] font-sans leading-none font-extrabold select-none">
        <span className="scale-75 mb-[1px]">★</span>
        <span>TR</span>
      </div>

      {/* Plate text */}
      <span className="pl-5 pr-1 font-mono tracking-widest uppercase">
        {formattedPlate}
      </span>

      {showCopy && copied && (
        <span className="absolute right-1 text-emerald-600 animate-in fade-in zoom-in-75">
          <Check className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
};
