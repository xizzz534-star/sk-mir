'use client';

import LeadForm from './LeadForm';

export default function ContactForm({ projectId, buildingId }: { projectId: string; buildingId?: string }) {
  return (
    <LeadForm
      type="CONTACT"
      projectId={projectId}
      buildingId={buildingId}
      source="contacts_section"
      defaultMessage="Здравствуйте! Хочу узнать подробнее о доме и свободных квартирах."
      submitLabel="Отправить заявку"
      compact
    />
  );
}
