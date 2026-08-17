import { CampaignEditorPage } from "@/modules/campaigns"

interface EditCampaignPageProps {
  params: Promise<{ id: string }>
}

export default async function EditCampaignPage({ params }: EditCampaignPageProps) {
  const { id } = await params
  return <CampaignEditorPage campaignId={id} />
}
