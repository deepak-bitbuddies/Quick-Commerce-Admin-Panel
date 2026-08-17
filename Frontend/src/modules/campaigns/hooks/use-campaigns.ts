"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ApiErrorPayload } from "@/lib/axios"
import {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  patchCampaignStatus,
  deleteCampaign,
  restoreCampaign,
  permanentlyDeleteCampaign,
  duplicateCampaign,
} from "../api/campaigns-api"
import { campaignsQueryKeys } from "../constants/query-keys"
import type {
  Campaign,
  CampaignListParams,
  CampaignListResult,
} from "../types/campaign"
import type { CampaignFormValues } from "../schema/campaign-schema"
import { CampaignStatus } from "../enums/campaign"

export function useCampaignsQuery(params: CampaignListParams) {
  return useQuery<CampaignListResult, ApiErrorPayload>({
    queryKey: campaignsQueryKeys.list(params),
    queryFn: () => getCampaigns(params),
    placeholderData: keepPreviousData,
  })
}

export function useCampaignQuery(id: string, enabled = true) {
  return useQuery<Campaign, ApiErrorPayload>({
    queryKey: campaignsQueryKeys.detail(id),
    queryFn: () => getCampaign(id),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreateCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<Campaign, ApiErrorPayload, CampaignFormValues>({
    mutationFn: (input) => createCampaign(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    },
  })
}

export function useUpdateCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<
    Campaign,
    ApiErrorPayload,
    { id: string; input: Partial<CampaignFormValues> }
  >({
    mutationFn: ({ id, input }) => updateCampaign(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.detail(variables.id) })
    },
  })
}

export function usePatchCampaignStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation<
    Campaign,
    ApiErrorPayload,
    { id: string; status: CampaignStatus }
  >({
    mutationFn: ({ id, status }) => patchCampaignStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.detail(variables.id) })
    },
  })
}

export function useDeleteCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<Campaign, ApiErrorPayload, string>({
    mutationFn: (id) => deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    },
  })
}

export function useRestoreCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<Campaign, ApiErrorPayload, string>({
    mutationFn: (id) => restoreCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    },
  })
}

export function usePermanentlyDeleteCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<{ id: string }, ApiErrorPayload, string>({
    mutationFn: (id) => permanentlyDeleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    },
  })
}

export function useDuplicateCampaignMutation() {
  const queryClient = useQueryClient()

  return useMutation<Campaign, ApiErrorPayload, string>({
    mutationFn: (id) => duplicateCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    },
  })
}
