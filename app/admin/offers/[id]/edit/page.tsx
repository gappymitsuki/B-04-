import { OfferEditClient } from '@/components/offers/OfferEditClient';

export default async function EditOfferPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OfferEditClient offerId={id} />;
}
