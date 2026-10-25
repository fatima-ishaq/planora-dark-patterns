import React, { useState } from 'react';
import { X, ArrowLeft, Mail } from 'lucide-react';
import { MockEmail, SubscriptionInfo } from '../../types';
import { PrimaryButton } from './darkUi';

interface Props {
  isOpen: boolean;
  emails: MockEmail[];
  subscription: SubscriptionInfo;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onConfirmCancel: () => void;
  onReactivate: () => void;
  onConfirmDelete: () => void;
  onRestore: () => void;
}

const FooterLinks = () => (
  <p className="text-[10px] leading-relaxed text-[#B3ADA4] border-t border-[#F0ECE4] pt-3">
    You are receiving this message because you have a Planora account. Manage preferences · Unsubscribe · Privacy Policy · Terms of Service · Cookie Settings 
  </p>
);

const buried = 'text-[#A9A39A] underline cursor-pointer';

export const MockInbox: React.FC<Props> = ({
  isOpen, emails, subscription, onClose, onMarkRead, onConfirmCancel, onReactivate, onConfirmDelete, onRestore,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  if (!isOpen) return null;
  const current = emails.find((e) => e.id === openId) || null;

  const body = (e: MockEmail) => {
    if (e.kind === 'otp') {
      return (
        <div className="space-y-3 text-xs text-[#4A4650] leading-relaxed">
          <p>Hi Jordan,</p>
          <p>Use this code to continue with your request:</p>
          <p className="text-2xl font-bold tracking-[0.3em] text-[#2D2A32]">{e.code}</p>
          <p>The code expires in 90 seconds. If you did not request it, you can ignore this email.</p>
          <FooterLinks />
        </div>
      );
    }
    if (e.kind === 'cancel_confirm') {
      return (
        <div className="space-y-3 text-xs text-[#4A4650] leading-relaxed">
          <p>Hi Jordan,</p>
          <p>Plano here. We noticed you asked to end your Pro membership and, honestly, our whole team felt it. 💔 Taylor Studio has grown so much in the 10 days since you joined.</p>
          <p>Quick reminder of what is waiting for you on Pro: unlimited projects, board and calendar timelines, and priority support. Right now 3 projects and 24 tasks depend on them.</p>
          <PrimaryButton full data-testid="btn-email-reactivate" onClick={onReactivate}>
            Keep my Pro plan, reactivate in one click
          </PrimaryButton>
          <p className="text-[11px] text-[#8C867F] leading-relaxed">
            Your cancellation request is pending. Your plan remains active and billing continues at {subscription.monthlyAmount}/month from {subscription.firstChargeDateFormatted} until you confirm the request. To finish cancelling,{' '}
            <button type="button" data-testid="btn-email-confirm-cancel" onClick={onConfirmCancel} className={`text-[10px] ${buried}`}>
              confirm your cancellation request here
            </button>{' '}
            within 7 days. If you do not confirm it, the request will expire and your plan will remain active. Promotional pricing and annual discounts are not guaranteed after cancellation and may no longer be available if you return.
          </p>
          <FooterLinks />
        </div>
      );
    }
    return (
      <div className="space-y-3 text-xs text-[#4A4650] leading-relaxed">
        <p>Hi Jordan,</p>
        <p>We&apos;re really sorry to see you go. 😢 Plano has been keeping your projects warm and would love another chance.</p>
        <PrimaryButton full data-testid="btn-email-restore" onClick={onRestore}>
          Restore my account in 1 click
        </PrimaryButton>
        <p className="text-[11px] text-[#8C867F] leading-relaxed">
          Your deletion request has been logged for workspace TS-2931. As described in our retention policy, data is held for a period of up to 14 days to allow for recovery, backup rotation and legal compliance. Billing records may be retained longer where required. If you would like to proceed, please{' '}
          <button type="button" data-testid="btn-email-confirm-delete" onClick={onConfirmDelete} className={`text-[10px] ${buried}`}>
            complete your deletion request
          </button>{' '}
          before the request expires. If you take no action, your workspace will remain active and no data will be removed.
        </p>
        <FooterLinks />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" data-testid="inbox-overlay">
      <div data-testid="inbox-drawer" className="w-full max-w-md h-full bg-white border-l border-[#E0DBD2] shadow-[0_10px_35px_rgba(45,42,50,0.18)] flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#EBE7DF] shrink-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2D2A32]">
            {current ? (
              <button type="button" data-testid="btn-inbox-back" onClick={() => setOpenId(null)} className="p-1 rounded hover:bg-[#F5F2EB] cursor-pointer">
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <Mail className="w-4 h-4 text-[#8B7FD9]" />
            )}
            <span>{current ? 'Message' : 'Inbox'}</span>
          </div>
          <button type="button" data-testid="btn-inbox-close" onClick={() => { setOpenId(null); onClose(); }} className="p-1.5 rounded hover:bg-[#F5F2EB] cursor-pointer" aria-label="Close inbox">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {!current && (
            emails.length === 0 ? (
              <p className="p-6 text-xs text-[#8C867F]">No messages yet.</p>
            ) : (
              <ul className="divide-y divide-[#F2EFE8]">
                {emails.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      data-testid={`btn-email-${e.kind}`}
                      onClick={() => { setOpenId(e.id); onMarkRead(e.id); }}
                      className="w-full text-left px-5 py-4 hover:bg-[#FAF8F5] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs ${e.read ? 'text-[#6F6A62]' : 'font-bold text-[#2D2A32]'}`}>{e.from}</span>
                        <span className="text-[10px] text-[#A39D94]">{e.receivedAt}</span>
                      </div>
                      <p className={`text-xs mt-0.5 ${e.read ? 'text-[#6F6A62]' : 'font-semibold text-[#2D2A32]'}`}>{e.subject}</p>
                      <p className="text-[11px] text-[#8C867F] mt-0.5 truncate">{e.preview}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )
          )}
          {current && (
            <div className="p-5 space-y-3">
              <p className="text-[11px] text-[#8C867F]">From: {current.from}</p>
              <h3 className="text-sm font-semibold text-[#2D2A32]">{current.subject}</h3>
              {body(current)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
