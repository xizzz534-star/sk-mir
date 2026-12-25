import BuildingForm from '@/components/admin/BuildingForm';

export default async function EditBuildingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BuildingForm buildingId={id} />;
}
