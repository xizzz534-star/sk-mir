import ProgressForm from '@/components/admin/ProgressForm';

export default async function EditProgressPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProgressForm updateId={id} />;
}
