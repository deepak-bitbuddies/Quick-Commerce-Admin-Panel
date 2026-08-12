"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { ApiErrorPayload } from "@/lib/axios"
import {
  getTaxRates,
  getTaxRate,
  createTaxRate,
  updateTaxRate,
  updateTaxRateStatus,
  deleteTaxRate,
  restoreTaxRate,
  bulkDeleteTaxRates,
  bulkStatusTaxRates,
} from "../api/tax-rates-api"
import { taxRatesQueryKeys } from "../constants/query-keys"
import type { TaxRateStatus } from "../enums/tax-rate-status"
import type {
  TaxRate,
  TaxRatesListParams,
  TaxRatesListResult,
  CreateTaxRateInput,
  UpdateTaxRateInput,
  UpdateTaxRateStatusInput,
} from "../types/tax-rate"

/**
 * List query. `placeholderData: keepPreviousData` keeps the previously
 * fetched rows visible instead of tearing down to a full skeleton on every
 * page/search/status change — per `.claude/ui/playbooks/data-table.md`'s
 * Loading section. Explicitly typed against `ApiErrorPayload` so callers
 * can branch on `.status` without an `as` cast at every call site.
 */
export function useTaxRatesQuery(params: TaxRatesListParams = {}) {
  return useQuery<TaxRatesListResult, ApiErrorPayload>({
    queryKey: taxRatesQueryKeys.list(params),
    queryFn: () => getTaxRates(params),
    placeholderData: keepPreviousData,
  })
}

export function useTaxRateQuery(taxRateId: string) {
  return useQuery<TaxRate, ApiErrorPayload>({
    queryKey: taxRatesQueryKeys.detail(taxRateId),
    queryFn: () => getTaxRate(taxRateId),
    enabled: !!taxRateId,
  })
}

export function useCreateTaxRateMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateTaxRateInput) => createTaxRate(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}

export function useUpdateTaxRateMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      taxRateId,
      input,
    }: {
      taxRateId: string
      input: UpdateTaxRateInput
    }) => updateTaxRate(taxRateId, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.detail(variables.taxRateId) })
    },
  })
}

export function useUpdateTaxRateStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      taxRateId,
      input,
    }: {
      taxRateId: string
      input: UpdateTaxRateStatusInput
    }) => updateTaxRateStatus(taxRateId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}

export function useDeleteTaxRateMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taxRateId, reason }: { taxRateId: string; reason?: string }) =>
      deleteTaxRate(taxRateId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}

export function useRestoreTaxRateMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taxRateId: string) => restoreTaxRate(taxRateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}

export function useBulkDeleteTaxRatesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ids, reason }: { ids: string[]; reason?: string }) =>
      bulkDeleteTaxRates(ids, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}

export function useBulkStatusTaxRatesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: TaxRateStatus }) =>
      bulkStatusTaxRates(ids, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxRatesQueryKeys.lists() })
    },
  })
}
