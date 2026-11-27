import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

export default function EbookToast() {
  const { toast } = useEbooks();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-4 duration-200">
      <div className="bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center gap-2.5 text-xs font-medium max-w-sm">
        {toast.type === 'info' ? (
          <Info className="w-4 h-4 text-amber-300 flex-shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
