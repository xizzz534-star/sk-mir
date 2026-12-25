import UnitForm from '@/components/admin/UnitForm';

export default async function EditUnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UnitForm unitId={id} />;
}
