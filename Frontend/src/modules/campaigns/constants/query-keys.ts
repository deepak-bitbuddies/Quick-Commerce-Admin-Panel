import type { CampaignListParams } from "../types/campaign"

export const campaignsQueryKeys = {
  all: ["campaigns"] as const,
  lists: () => [...campaignsQueryKeys.all, "list"] as const,
  list: (params: CampaignListParams) => [...campaignsQueryKeys.lists(), params] as const,
  details: () => [...campaignsQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...campaignsQueryKeys.details(), id] as const,
  active: () => [...campaignsQueryKeys.all, "active"] as const,
}
