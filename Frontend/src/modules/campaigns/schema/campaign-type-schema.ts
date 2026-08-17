import { z } from "zod"

export const campaignTypeFormSchema = z.object({
  name: z.string().min(2, "Type name must be at least 2 characters"),
  description: z.string().optional(),
})

export type CampaignTypeFormInput = z.infer<typeof campaignTypeFormSchema>
