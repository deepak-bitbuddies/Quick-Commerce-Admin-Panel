import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getCampaignTypes,
  createCampaignType,
  updateCampaignType,
  deleteCampaignType,
  restoreCampaignType,
  permanentlyDeleteCampaignType,
  type CreateCampaignTypeInput,
  type UpdateCampaignTypeInput,
} from "../api/campaign-types-api"

export const campaignTypesQueryKeys = {
  all: ["campaign-types"] as const,
  list: (params?: { deleted?: boolean }) => [...campaignTypesQueryKeys.all, params] as const,
}

export function useCampaignTypesQuery(params: { deleted?: boolean } = {}) {
  return useQuery({
    queryKey: campaignTypesQueryKeys.list(params),
    queryFn: () => getCampaignTypes(params),
  })
}

export function useCreateCampaignTypeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCampaignTypeInput) => createCampaignType(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignTypesQueryKeys.all })
    },
  })
}

export function useUpdateCampaignTypeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCampaignTypeInput }) =>
      updateCampaignType(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignTypesQueryKeys.all })
    },
  })
}

export function useDeleteCampaignTypeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCampaignType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignTypesQueryKeys.all })
    },
  })
}

export function useRestoreCampaignTypeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => restoreCampaignType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignTypesQueryKeys.all })
    },
  })
}

export function usePermanentlyDeleteCampaignTypeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => permanentlyDeleteCampaignType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignTypesQueryKeys.all })
    },
  })
}
