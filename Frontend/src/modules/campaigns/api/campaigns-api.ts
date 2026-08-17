import { api } from "@/lib/axios"
import type {
  Campaign,
  CampaignListParams,
  CampaignListResult,
} from "../types/campaign"
import type { CampaignFormValues } from "../schema/campaign-schema"
import { CampaignStatus } from "../enums/campaign"

export async function getCampaigns(
  params: CampaignListParams = {},
): Promise<CampaignListResult> {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.set("page", String(params.page))
  if (params.limit) queryParams.set("limit", String(params.limit))
  if (params.search) queryParams.set("search", params.search)
  if (params.status) queryParams.set("status", params.status)
  if (params.type) queryParams.set("type", params.type)
  if (params.deleted) queryParams.set("deleted", "true")
  if (params.sortBy) queryParams.set("sortBy", params.sortBy)
  if (params.sortOrder) queryParams.set("sortOrder", params.sortOrder)

  const { data } = await api.get<{
    data: Campaign[]
    meta?: { total: number; page: number; pageSize: number }
    total?: number
    page?: number
    limit?: number
  }>(`/campaigns?${queryParams.toString()}`)
  return {
    campaigns: data.data,
    total: data.total ?? data.meta?.total ?? data.data.length,
    page: data.page ?? data.meta?.page ?? 1,
    pageSize: data.limit ?? data.meta?.pageSize ?? 10,
  }
}

export async function getCampaign(id: string): Promise<Campaign> {
  const { data } = await api.get<{ data: Campaign }>(`/campaigns/${id}`)
  return data.data
}

export async function createCampaign(input: CampaignFormValues): Promise<Campaign> {
  const { data } = await api.post<{ data: Campaign }>("/campaigns", input)
  return data.data
}

export async function updateCampaign(
  id: string,
  input: Partial<CampaignFormValues>,
): Promise<Campaign> {
  const { data } = await api.put<{ data: Campaign }>(`/campaigns/${id}`, input)
  return data.data
}

export async function patchCampaignStatus(
  id: string,
  status: CampaignStatus,
): Promise<Campaign> {
  const { data } = await api.patch<{ data: Campaign }>(`/campaigns/${id}/status`, {
    status,
  })
  return data.data
}

export async function deleteCampaign(id: string): Promise<Campaign> {
  const { data } = await api.delete<{ data: Campaign }>(`/campaigns/${id}`)
  return data.data
}

export async function restoreCampaign(id: string): Promise<Campaign> {
  const { data } = await api.post<{ data: Campaign }>(`/campaigns/${id}/restore`)
  return data.data
}

export async function permanentlyDeleteCampaign(id: string): Promise<{ id: string }> {
  const { data } = await api.delete<{ data: { id: string } }>(`/campaigns/${id}/permanent`)
  return data.data
}

export async function duplicateCampaign(id: string): Promise<Campaign> {
  const { data } = await api.post<{ data: Campaign }>(`/campaigns/${id}/duplicate`)
  return data.data
}
