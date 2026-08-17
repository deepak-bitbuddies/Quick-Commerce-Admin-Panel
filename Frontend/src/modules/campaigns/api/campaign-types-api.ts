import { api } from "@/lib/axios"

export interface CampaignTypeItem {
  id: string
  name: string
  slug: string
  description?: string
  isSystem: boolean
  isActive: boolean
  sortOrder: number
  isDeleted?: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateCampaignTypeInput {
  name: string
  description?: string
  sortOrder?: number
}

export interface UpdateCampaignTypeInput {
  name?: string
  description?: string
  isActive?: boolean
  sortOrder?: number
}

export async function getCampaignTypes(params: { deleted?: boolean } = {}): Promise<CampaignTypeItem[]> {
  const queryParams = new URLSearchParams()
  if (params.deleted) queryParams.set("deleted", "true")

  const response = await api.get<{ success: boolean; data: CampaignTypeItem[] }>(
    `/campaign-types${queryParams.toString() ? `?${queryParams.toString()}` : ""}`,
  )
  return response.data.data
}

export async function createCampaignType(input: CreateCampaignTypeInput): Promise<CampaignTypeItem> {
  const response = await api.post<{ success: boolean; data: CampaignTypeItem }>("/campaign-types", input)
  return response.data.data
}

export async function updateCampaignType(id: string, input: UpdateCampaignTypeInput): Promise<CampaignTypeItem> {
  const response = await api.put<{ success: boolean; data: CampaignTypeItem }>(`/campaign-types/${id}`, input)
  return response.data.data
}

export async function deleteCampaignType(id: string): Promise<CampaignTypeItem> {
  const response = await api.delete<{ success: boolean; data: CampaignTypeItem }>(`/campaign-types/${id}`)
  return response.data.data
}

export async function restoreCampaignType(id: string): Promise<CampaignTypeItem> {
  const response = await api.post<{ success: boolean; data: CampaignTypeItem }>(`/campaign-types/${id}/restore`)
  return response.data.data
}

export async function permanentlyDeleteCampaignType(id: string): Promise<{ id: string }> {
  const response = await api.delete<{ success: boolean; data: { id: string } }>(`/campaign-types/${id}/permanent`)
  return response.data.data
}
