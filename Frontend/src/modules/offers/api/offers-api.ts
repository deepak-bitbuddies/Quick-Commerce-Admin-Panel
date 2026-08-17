import { api } from "@/lib/axios"
import type {
  Offer,
  OfferListParams,
  OfferListResult,
} from "../types/offer"
import type { OfferFormValues } from "../schema/offer-schema"
import type { CampaignStatus } from "../../campaigns/enums/campaign"

export async function getOffers(params: OfferListParams = {}): Promise<OfferListResult> {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.set("page", String(params.page))
  if (params.limit) queryParams.set("limit", String(params.limit))
  if (params.search) queryParams.set("search", params.search)
  if (params.status) queryParams.set("status", params.status)
  if (params.offerType) queryParams.set("offerType", params.offerType)
  if (params.deleted) queryParams.set("deleted", "true")
  if (params.sortBy) queryParams.set("sortBy", params.sortBy)
  if (params.sortOrder) queryParams.set("sortOrder", params.sortOrder)

  const response = await api.get<{
    success: boolean
    data: Offer[]
    total: number
    page: number
    limit: number
    totalPages: number
  }>(`/offers?${queryParams.toString()}`)

  return {
    offers: response.data.data,
    total: response.data.total,
    page: response.data.page,
    limit: response.data.limit,
    totalPages: response.data.totalPages,
  }
}

export async function getOffer(id: string): Promise<Offer> {
  const response = await api.get<{ success: boolean; data: Offer }>(`/offers/${id}`)
  return response.data.data
}

export async function createOffer(input: OfferFormValues): Promise<Offer> {
  const response = await api.post<{ success: boolean; data: Offer }>("/offers", input)
  return response.data.data
}

export async function updateOffer(id: string, input: Partial<OfferFormValues>): Promise<Offer> {
  const response = await api.put<{ success: boolean; data: Offer }>(`/offers/${id}`, input)
  return response.data.data
}

export async function patchOfferStatus(id: string, status: CampaignStatus): Promise<Offer> {
  const response = await api.patch<{ success: boolean; data: Offer }>(`/offers/${id}/status`, { status })
  return response.data.data
}

export async function deleteOffer(id: string): Promise<Offer> {
  const response = await api.delete<{ success: boolean; data: Offer }>(`/offers/${id}`)
  return response.data.data
}

export async function restoreOffer(id: string): Promise<Offer> {
  const response = await api.post<{ success: boolean; data: Offer }>(`/offers/${id}/restore`)
  return response.data.data
}

export async function permanentlyDeleteOffer(id: string): Promise<{ id: string }> {
  const response = await api.delete<{ success: boolean; data: { id: string } }>(`/offers/${id}/permanent`)
  return response.data.data
}
