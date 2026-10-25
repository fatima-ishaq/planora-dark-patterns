import React from 'react';
import { AlertTriangle, Key } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

export const EnvWarningBanner: React.FC = () => {
  if (isSupabaseConfigured) return null;

  return (
    <div 
      id="supabase-env-warning-banner"
      data-testid="supabase-env-warning-banner"
      className="bg-[#FFF4E5] border-b border-[#F5D8B3] px-4 py-2.5 text-xs text-[#8F4F00] flex items-center justify-between z-50 sticky top-0 shadow-sm"
    >
      <div className="flex items-center gap-2 max-w-4xl mx-auto">
        <AlertTriangle className="w-4 h-4 shrink-0 text-[#D97706]" />
        <span>
          <strong>Supabase Not Connected:</strong> Set <code className="bg-[#FFE8CC] px-1 py-0.5 rounded font-mono text-[11px]">VITE_SUPABASE_URL</code> and <code className="bg-[#FFE8CC] px-1 py-0.5 rounded font-mono text-[11px]">VITE_SUPABASE_ANON_KEY</code> in <code className="bg-[#FFE8CC] px-1 py-0.5 rounded font-mono text-[11px]">.env</code> to store recordings, metrics, and survey data. (Prototype running in offline test mode).
        </span>
      </div>
      <a 
        href="/admin" 
        className="hidden md:flex items-center gap-1 text-[11px] font-semibold text-[#8F4F00] underline ml-4 hover:text-[#5C3200]"
      >
        <Key className="w-3 h-3" />
        Admin Portal
      </a>
    </div>
  );
};
