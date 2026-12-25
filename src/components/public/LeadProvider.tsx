'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import LeadModal, { type LeadRequest } from './LeadModal';
import type { ProjectDTO } from '@/lib/types';

interface LeadContextValue {
  openLead: (request: LeadRequest) => void;
}

const LeadContext = createContext<LeadContextValue | null>(null);

export function useLead() {
  const context = useContext(LeadContext);
  if (!context) {
    throw new Error('useLead must be used inside LeadProvider');
  }
  return context;
}

export default function LeadProvider({
  project,
  children,
}: {
  project: ProjectDTO;
  children: React.ReactNode;
}) {
  const [request, setRequest] = useState<LeadRequest | null>(null);

  const openLead = useCallback((next: LeadRequest) => setRequest(next), []);
  const closeLead = useCallback(() => setRequest(null), []);
  const value = useMemo(() => ({ openLead }), [openLead]);

  return (
    <LeadContext.Provider value={value}>
      {children}
      {request ? (
        <LeadModal
          request={request}
          projectId={project.id}
          projectName={project.name}
          managerPhone={project.phoneSales || project.phone}
          onClose={closeLead}
        />
      ) : null}
    </LeadContext.Provider>
  );
}
