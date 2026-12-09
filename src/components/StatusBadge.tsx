import React from 'react';
import { CheckCircle2, HelpCircle, MinusCircle, AlertTriangle, MessageSquare } from 'lucide-react';
import { FindingLabel } from '../types/brief';

interface StatusBadgeProps {
  label: FindingLabel | 'client_reply' | 'contradiction';
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, compact = false }) => {
  const styles: Record<
    FindingLabel | 'client_reply' | 'contradiction',
    { bg: string; border: string; text: string; textLabel: string; icon: React.ReactNode }
  > = {
    confirmed: {
      bg: 'bg-[#E6F3EB]',
      border: 'border-[#BDDCCB]',
      text: 'text-[#1C6443]',
      textLabel: 'CONFIRMED',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    unclear: {
      bg: 'bg-[#FDF2D9]',
      border: 'border-[#EED296]',
      text: 'text-[#895608]',
      textLabel: 'UNCLEAR',
      icon: <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    missing: {
      bg: 'bg-[#EFECE5]',
      border: 'border-[#D8D3C7]',
      text: 'text-[#5A574E]',
      textLabel: 'MISSING',
      icon: <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    client_reply: {
      bg: 'bg-[#E8F0FC]',
      border: 'border-[#C1D5F4]',
      text: 'text-[#214B8C]',
      textLabel: 'FROM CLIENT REPLY',
      icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    contradiction: {
      bg: 'bg-[#FCEAE6]',
      border: 'border-[#F0C1B7]',
      text: 'text-[#9E2F1E]',
      textLabel: 'CONTRADICTION',
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };

  const s = styles[label];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono-label tracking-[0.08em] font-medium whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
      } ${s.bg} ${s.border} ${s.text}`}
    >
      {s.icon}
      <span>{s.textLabel}</span>
    </span>
  );
};
