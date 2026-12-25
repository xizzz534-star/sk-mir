'use client';

import type { ReactNode } from 'react';
import { useLead } from './LeadProvider';
import type { LeadRequest } from './LeadModal';

interface LeadButtonProps {
  request: LeadRequest;
  children: ReactNode;
  className?: string;
}

export default function LeadButton({ request, children, className = 'btn btn-dark' }: LeadButtonProps) {
  const { openLead } = useLead();

  return (
    <button type="button" className={className} onClick={() => openLead(request)}>
      {children}
    </button>
  );
}
