import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getOffers,
  getOffer,
  createOffer,
  updateOffer,
  patchOfferStatus,
  deleteOffer,
  restoreOffer,
  permanentlyDeleteOffer,
} from "../api/offers-api"
import type { OfferListParams } from "../types/offer"
import type { OfferFormValues } from "../schema/offer-schema"
import type { CampaignStatus } from "../../campaigns/enums/campaign"

export const offersQueryKeys = {
  all: ["offers"] as const,
  list: (params: OfferListParams) => ["offers", "list", params] as const,
  detail: (id: string) => ["offers", "detail", id] as const,
}

export function useOffersQuery(params: OfferListParams = {}) {
  return useQuery({
    queryKey: offersQueryKeys.list(params),
    queryFn: () => getOffers(params),
  })
}

export function useOfferQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: offersQueryKeys.detail(id),
    queryFn: () => getOffer(id),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreateOfferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: OfferFormValues) => createOffer(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
    },
  })
}

export function useUpdateOfferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<OfferFormValues> }) =>
      updateOffer(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.detail(variables.id) })
    },
  })
}

export function usePatchOfferStatusMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CampaignStatus }) =>
      patchOfferStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.detail(variables.id) })
    },
  })
}

export function useDeleteOfferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
    },
  })
}

export function useRestoreOfferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => restoreOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
    },
  })
}

export function usePermanentlyDeleteOfferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => permanentlyDeleteOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: offersQueryKeys.all })
    },
  })
}
