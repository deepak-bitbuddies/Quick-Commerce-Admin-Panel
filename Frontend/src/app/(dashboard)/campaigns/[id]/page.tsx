import { CampaignDetailPage } from "@/modules/campaigns/pages/campaign-detail-page"

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const p = await params
  return <CampaignDetailPage campaignId={p.id} />
}
