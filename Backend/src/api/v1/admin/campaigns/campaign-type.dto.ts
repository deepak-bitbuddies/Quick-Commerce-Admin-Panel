import { z } from "zod"

export interface CampaignTypeResponseDto {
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

export interface CreateCampaignTypeDto {
  name: string
  description?: string
  sortOrder?: number
}

export interface UpdateCampaignTypeDto {
  name?: string
  description?: string
  isActive?: boolean
  sortOrder?: number
}

export const createCampaignTypeSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  sortOrder: z.number().default(0),
})

export const updateCampaignTypeSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().optional(),
})

export const campaignTypeIdParamsSchema = z.object({
  id: z.string().min(1, "Campaign Type ID is required"),
})
