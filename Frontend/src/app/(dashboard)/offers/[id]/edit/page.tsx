import { OfferWizardPage } from "@/modules/offers/pages/offer-wizard-page"

export default async function EditOfferPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const p = await params
  return <OfferWizardPage offerId={p.id} />
}
