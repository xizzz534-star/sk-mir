import DocumentForm from '@/components/admin/DocumentForm';

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DocumentForm documentId={id} />;
}
