export { CampaignsListPage } from "./pages/campaigns-list-page"
export { CampaignEditorPage } from "./pages/campaign-editor-page"
export { CampaignFormDialog } from "./components/campaign-form-dialog"
export { CampaignPreviewCard } from "./components/campaign-preview-card"
export { CampaignTargetingPicker } from "./components/campaign-targeting-picker"
export { CampaignThemeEditor } from "./components/campaign-theme-editor"
export { CampaignTypesManagerDialog } from "./components/campaign-types-manager-dialog"
export { CampaignTypeFormDialog } from "./components/campaign-type-form-dialog"

export {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  patchCampaignStatus,
  deleteCampaign,
  duplicateCampaign,
} from "./api/campaigns-api"

export {
  getCampaignTypes,
  createCampaignType,
  updateCampaignType,
  deleteCampaignType,
  type CampaignTypeItem,
} from "./api/campaign-types-api"

export {
  useCampaignsQuery,
  useCampaignQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  usePatchCampaignStatusMutation,
  useDeleteCampaignMutation,
  useDuplicateCampaignMutation,
} from "./hooks/use-campaigns"

export {
  useCampaignTypesQuery,
  useCreateCampaignTypeMutation,
  useUpdateCampaignTypeMutation,
  useDeleteCampaignTypeMutation,
} from "./hooks/use-campaign-types"

export { campaignsQueryKeys } from "./constants/query-keys"
export {
  CAMPAIGN_TYPE_LABELS,
  CAMPAIGN_STATUS_LABELS,
  APPLICABILITY_TYPE_LABELS,
  DISCOUNT_TYPE_LABELS,
} from "./constants/campaigns"

export { campaignFormSchema, type CampaignFormValues } from "./schema/campaign-schema"

export type {
  Campaign,
  CampaignListParams,
  CampaignListResult,
  CampaignContent,
  CampaignTheme,
  Applicability,
  DiscountConfig,
  Recurrence,
} from "./types/campaign"

export {
  CampaignStatus,
  CampaignType,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "./enums/campaign"
