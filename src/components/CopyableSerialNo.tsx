import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableSerialNoProps {
  serialNo: string;
  size?: 'xs' | 'sm';
}

export const CopyableSerialNo: React.FC<CopyableSerialNoProps> = ({
  serialNo,
  size = 'sm'
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!serialNo || serialNo === '-' || serialNo.trim() === '') return;
    navigator.clipboard.writeText(serialNo.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const displayText = serialNo && serialNo.trim() !== '' ? serialNo.trim() : '-';
  const isCopyable = displayText !== '-';

  return (
    <button
      type="button"
      onClick={isCopyable ? handleCopy : undefined}
      title={isCopyable ? (copied ? 'Kopyalandı!' : 'Ruhsat Seri No kopyalamak için tıkla') : undefined}
      className={`group/serial inline-flex items-center gap-1 font-mono font-medium text-slate-700 bg-slate-100/70 hover:bg-slate-200/80 px-1.5 py-0.5 rounded-[3px] border border-slate-200/90 transition-all select-none ${
        isCopyable ? 'cursor-pointer active:scale-95' : 'cursor-default'
      } ${size === 'xs' ? 'text-[11px]' : 'text-xs'}`}
    >
      <span>{displayText}</span>
      {isCopyable && (
        <span className="text-slate-400 group-hover/serial:text-slate-700">
          {copied ? (
            <Check className="w-3 h-3 text-emerald-600 animate-in fade-in" />
          ) : (
            <Copy className="w-2.5 h-2.5 opacity-40 group-hover/serial:opacity-100 transition-opacity" />
          )}
        </span>
      )}
    </button>
  );
};
