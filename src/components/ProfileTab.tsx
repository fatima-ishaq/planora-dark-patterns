import React from 'react';
import { User, Mail, Briefcase, Building } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  user: UserProfile;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ user }) => {
  return (
    <div 
      id="tab-content-profile"
      data-testid="tab-content-profile"
      className="space-y-6"
    >
      <div 
        id="card-profile-details"
        data-testid="card-profile-details"
        className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-6"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-[#F0ECE4]">
          <div 
            id="profile-avatar-large"
            data-testid="profile-avatar-large"
            className="w-16 h-16 rounded-full bg-[#E5E0F7] text-[#4E3E9F] font-bold text-lg flex items-center justify-center shrink-0 border border-[#D7CEF2]"
          >
            {user.avatarInitials}
          </div>
          <div>
            <h3 id="text-user-name" data-testid="text-user-name" className="text-lg font-bold text-[#2D2A32]">
              {user.name}
            </h3>
            <p id="text-user-email" data-testid="text-user-email" className="text-xs text-[#7A746B]">
              {user.email}
            </p>
            <span className="inline-block mt-1 text-[11px] font-medium text-[#594BA4] bg-[#F2EFFB] px-2 py-0.5 rounded-full">
              Workspace Administrator
            </span>
          </div>
        </div>

        {/* Profile Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="space-y-1.5">
            <label className="font-medium text-[#4B4741] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Full Name</span>
            </label>
            <input 
              type="text" 
              readOnly 
              value={user.name} 
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E0DBD2] text-[#2D2A32] font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-[#4B4741] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Email Address</span>
            </label>
            <input 
              type="email" 
              readOnly 
              value={user.email} 
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E0DBD2] text-[#2D2A32] font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-[#4B4741] flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Workspace Name</span>
            </label>
            <input 
              type="text" 
              readOnly 
              value={user.workspaceName} 
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E0DBD2] text-[#2D2A32] font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-[#4B4741] flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Job Role</span>
            </label>
            <input 
              type="text" 
              readOnly 
              value={user.role} 
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E0DBD2] text-[#2D2A32] font-medium focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
