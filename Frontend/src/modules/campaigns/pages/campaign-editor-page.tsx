"use client"

import React, { useEffect, useState } from "react"
import { useForm, FormProvider, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  CircleNotchIcon,
  CheckIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  PlusIcon,
  TicketIcon,
  TagIcon,
} from "@phosphor-icons/react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { ImageUploader } from "@/components/ui/image-uploader"
import { CampaignThemeEditor } from "../components/campaign-theme-editor"
import { CampaignPreviewCard } from "../components/campaign-preview-card"
import { CampaignTypeFormDialog } from "../components/campaign-type-form-dialog"
import { campaignFormSchema, type CampaignFormValues } from "../schema/campaign-schema"
import {
  useCampaignQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
} from "../hooks/use-campaigns"
import { useCampaignTypesQuery } from "../hooks/use-campaign-types"
import { useOffersQuery } from "@/modules/offers/hooks/use-offers"
import {
  CampaignType,
  CampaignStatus,
  RecurrenceType,
  ApplicabilityType,
  DiscountType,
} from "../enums/campaign"
import type { ApiErrorPayload } from "@/lib/axios"

interface CampaignEditorPageProps {
  campaignId?: string
}

const STEPS = [
  { number: 1, label: "Basic Details", desc: "Identity & Type" },
  { number: 2, label: "Schedule", desc: "Time & Availability" },
  { number: 3, label: "Linked Offers", desc: "Associate Deals" },
  { number: 4, label: "Content & Banners", desc: "Media & CTA" },
  { number: 5, label: "Dynamic Theme", desc: "Customer UI Colors" },
  { number: 6, label: "Review & Preview", desc: "Live Storefront" },
]

function defaultValuesFor(campaign?: any): CampaignFormValues {
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const defaultStart = campaign?.startAt
    ? new Date(campaign.startAt).toISOString().slice(0, 16)
    : now.toISOString().slice(0, 16)

  const defaultEnd = campaign?.endAt
    ? new Date(campaign.endAt).toISOString().slice(0, 16)
    : tomorrow.toISOString().slice(0, 16)

  return {
    name: campaign?.name ?? "",
    type: campaign?.type ?? CampaignType.GENERAL_PROMOTION,
    shortDescription: campaign?.shortDescription ?? "",
    fullDescription: campaign?.fullDescription ?? "",
    adminNotes: campaign?.adminNotes ?? "",
    status: campaign?.status ?? CampaignStatus.DRAFT,
    startAt: defaultStart,
    endAt: defaultEnd,
    timezone: campaign?.timezone ?? "Asia/Kolkata",
    recurrence: {
      type: campaign?.recurrence?.type ?? RecurrenceType.NONE,
      daysOfWeek: campaign?.recurrence?.daysOfWeek ?? [],
    },
    priority: campaign?.priority ?? 0,
    offerIds: campaign?.offerIds ?? [],
    applicability: {
      type: campaign?.applicability?.type ?? ApplicabilityType.ENTIRE_STORE,
      categoryIds: campaign?.applicability?.categoryIds ?? [],
      productIds: campaign?.applicability?.productIds ?? [],
    },
    discountConfig: {
      discountType: campaign?.discountConfig?.discountType ?? DiscountType.PERCENTAGE,
      discountPercentage: campaign?.discountConfig?.discountPercentage ?? 10,
      flatDiscountAmount: campaign?.discountConfig?.flatDiscountAmount ?? 50,
      minOrderAmount: campaign?.discountConfig?.minOrderAmount ?? 0,
      maxDiscountAmount: campaign?.discountConfig?.maxDiscountAmount ?? 500,
      minQuantity: campaign?.discountConfig?.minQuantity ?? 1,
      maxQuantity: campaign?.discountConfig?.maxQuantity ?? undefined,
      buyQuantity: campaign?.discountConfig?.buyQuantity ?? 2,
      getQuantity: campaign?.discountConfig?.getQuantity ?? 1,
      freeProductId: campaign?.discountConfig?.freeProductId ?? "",
      usageLimitTotal: campaign?.discountConfig?.usageLimitTotal ?? undefined,
      usageLimitPerCustomer: campaign?.discountConfig?.usageLimitPerCustomer ?? undefined,
      couponCode: campaign?.discountConfig?.couponCode ?? "",
      couponRequired: campaign?.discountConfig?.couponRequired ?? false,
    },
    content: {
      headline: campaign?.content?.headline ?? "",
      subtitle: campaign?.content?.subtitle ?? "",
      description: campaign?.content?.description ?? "",
      ctaText: campaign?.content?.ctaText ?? "Shop Now",
      ctaUrl: campaign?.content?.ctaUrl ?? "/products",
      promoBadge: campaign?.content?.promoBadge ?? "",
      promoLabel: campaign?.content?.promoLabel ?? "",
      desktopBanner: campaign?.content?.desktopBanner ?? "",
      mobileBanner: campaign?.content?.mobileBanner ?? "",
      backgroundImage: campaign?.content?.backgroundImage ?? "",
      campaignIcon: campaign?.content?.campaignIcon ?? "",
    },
    theme: {
      primaryColor: campaign?.theme?.primaryColor ?? "#F59E0B",
      secondaryColor: campaign?.theme?.secondaryColor ?? "#D97706",
      backgroundColor: campaign?.theme?.backgroundColor ?? "#FFFBEB",
      textColor: campaign?.theme?.textColor ?? "#1F2937",
      buttonColor: campaign?.theme?.buttonColor ?? "#F59E0B",
      buttonTextColor: campaign?.theme?.buttonTextColor ?? "#FFFFFF",
      gradient: campaign?.theme?.gradient ?? "",
      borderRadius: campaign?.theme?.borderRadius ?? "0.5rem",
      animationsEnabled: campaign?.theme?.animationsEnabled ?? true,
    },
  }
}

export function CampaignEditorPage({ campaignId }: CampaignEditorPageProps) {
  const router = useRouter()
  const isEditMode = Boolean(campaignId)

  const { data: campaign, isLoading: isFetchingCampaign } = useCampaignQuery(
    campaignId || "",
    isEditMode,
  )

  const { data: dbCampaignTypes = [] } = useCampaignTypesQuery()
  const { data: offersResult } = useOffersQuery({ limit: 100 })
  const masterOffers = offersResult?.offers || []

  const [currentStep, setCurrentStep] = useState(1)
  const [createTypeOpen, setCreateTypeOpen] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  const methods = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema) as any,
    defaultValues: defaultValuesFor(campaign),
  })

  const {
    handleSubmit,
    reset,
    watch,
    control,
    trigger,
    setValue,
    formState: { errors },
  } = methods

  const createMutation = useCreateCampaignMutation()
  const updateMutation = useUpdateCampaignMutation()
  const isPending = createMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (campaign) {
      reset(defaultValuesFor(campaign))
    }
  }, [campaign, reset])

  const selectedOfferIds = watch("offerIds") || []

  const toggleOfferSelection = (offerIdToToggle: string) => {
    const exists = selectedOfferIds.includes(offerIdToToggle)
    if (exists) {
      setValue(
        "offerIds",
        selectedOfferIds.filter((id) => id !== offerIdToToggle),
        { shouldValidate: true },
      )
    } else {
      setValue("offerIds", [...selectedOfferIds, offerIdToToggle], {
        shouldValidate: true,
      })
    }
  }

  const validateStep = async (stepNumber: number) => {
    if (stepNumber === 1) {
      return await trigger(["name", "type"])
    }
    if (stepNumber === 2) {
      return await trigger(["startAt", "endAt"])
    }
    if (stepNumber === 4) {
      return await trigger(["content.headline"])
    }
    return true
  }

  const handleStepClick = async (targetStep: number) => {
    if (targetStep <= currentStep) {
      setCurrentStep(targetStep)
      return
    }
    const isValid = await validateStep(currentStep)
    if (isValid) {
      setCurrentStep(targetStep)
    }
  }

  const handleNext = async () => {
    const isValid = await validateStep(currentStep)
    if (isValid) {
      setCurrentStep((prev) => Math.min(STEPS.length, prev + 1))
    }
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1))
  }

  const saveCampaignWithStatus = (targetStatus?: CampaignStatus) => {
    handleSubmit((values) => {
      const payload = {
        ...values,
        status: targetStatus || values.status || CampaignStatus.DRAFT,
      }

      if (isEditMode && campaignId) {
        updateMutation.mutate(
          { id: campaignId, input: payload },
          {
            onSuccess: (updated) => {
              toast.success("Campaign Updated", {
                description: `${updated.name} updated successfully.`,
              })
              router.push("/campaigns")
            },
            onError: (err: ApiErrorPayload) => {
              toast.error("Failed to update campaign", { description: err.message })
            },
          },
        )
      } else {
        createMutation.mutate(payload, {
          onSuccess: (created) => {
            toast.success("Campaign Created", {
              description: `${created.name} created successfully.`,
            })
            router.push("/campaigns")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error("Failed to create campaign", { description: err.message })
          },
        })
      }
    })()
  }

  const watchContent = watch("content")
  const watchTheme = watch("theme")
  const watchBadge = watch("content.promoBadge")

  if (isEditMode && isFetchingCampaign) {
    return (
      <div className="flex h-[400px] items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground animate-pulse">
          <CircleNotchIcon className="size-5 animate-spin text-primary" />
          Loading campaign details...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={isEditMode ? `Edit Campaign: ${campaign?.name || ""}` : "Create Campaign Wizard"}
        description="Configure campaign identity, schedule, linked master offers, display media, and dynamic customer UI theme."
        backHref="/campaigns"
      />

      {/* Progress indicators bar */}
      <div className="bg-zinc-50 dark:bg-zinc-900 border rounded-lg p-4 grid grid-cols-2 md:grid-cols-6 gap-2">
        {STEPS.map((step) => {
          const isActive = currentStep === step.number
          const isCompleted = currentStep > step.number
          return (
            <div key={step.number} className="flex flex-col gap-1 items-start relative">
              <div className="flex items-center gap-2">
                <span
                  className={`size-6 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-all ${
                    isActive
                      ? "bg-amber-500 text-white shadow ring-2 ring-amber-500/20"
                      : isCompleted
                      ? "bg-emerald-500 text-white"
                      : "bg-zinc-200 dark:bg-zinc-800 text-muted-foreground"
                  }`}
                >
                  {isCompleted ? <CheckIcon className="size-3.5" /> : step.number}
                </span>
                <span className={`text-xs font-bold ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                  {step.label}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground pl-8 hidden md:inline">
                {step.desc}
              </span>
            </div>
          )
        })}
      </div>

      <FormProvider {...methods}>
        <form onSubmit={(e) => e.preventDefault()}>
          <Card>
            <CardContent className="p-6">
              {/* STEP 1: BASIC DETAILS */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Step 1: Campaign Identity & Basic Details
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="name"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="name">Campaign Name *</FieldLabel>
                          <Input {...field} id="name" placeholder="e.g. Diwali Dhamaka 2026" />
                          <FieldError errors={[{ message: fieldState.error?.message }]} />
                        </Field>
                      )}
                    />

                    <Controller
                      name="type"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <div className="flex items-center justify-between">
                            <FieldLabel htmlFor="type">Campaign Type *</FieldLabel>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 gap-1 px-1.5 text-xs text-primary font-medium cursor-pointer"
                              onClick={() => setCreateTypeOpen(true)}
                              title="Create new campaign type"
                            >
                              <PlusIcon className="size-3.5" />
                              <span>Add Type</span>
                            </Button>
                          </div>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id="type" className="w-full">
                              <SelectValue placeholder="Select Campaign Type..." />
                            </SelectTrigger>
                            <SelectContent>
                              {dbCampaignTypes.map((t) => (
                                <SelectItem key={t.id} value={t.name}>
                                  {t.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FieldError errors={[{ message: fieldState.error?.message }]} />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="priority"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="priority">Campaign Priority</FieldLabel>
                          <Input
                            id="priority"
                            type="number"
                            value={field.value}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            placeholder="e.g. 10 (Higher = priority execution)"
                          />
                        </Field>
                      )}
                    />

                  </div>

                  <Controller
                    name="shortDescription"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="shortDescription">Short Summary Description</FieldLabel>
                        <Input
                          {...field}
                          id="shortDescription"
                          placeholder="e.g. Celebrate Diwali with up to 30% OFF on grocery & sweets!"
                        />
                      </Field>
                    )}
                  />

                  <Controller
                    name="fullDescription"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="fullDescription">Full Terms & Details</FieldLabel>
                        <Textarea
                          {...field}
                          id="fullDescription"
                          placeholder="Detailed terms and conditions for customers..."
                          rows={4}
                        />
                      </Field>
                    )}
                  />

                  <Controller
                    name="adminNotes"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="adminNotes">Internal Admin Notes</FieldLabel>
                        <Input
                          {...field}
                          id="adminNotes"
                          placeholder="e.g. Approved by Marketing Lead on Oct 5"
                        />
                      </Field>
                    )}
                  />
                </div>
              )}

              {/* STEP 2: SCHEDULE */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Step 2: Campaign Schedule & Timeframe
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="startAt"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="startAt">Start Date & Time *</FieldLabel>
                          <Input {...field} id="startAt" type="datetime-local" />
                          <FieldError errors={[{ message: fieldState.error?.message }]} />
                        </Field>
                      )}
                    />

                    <Controller
                      name="endAt"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="endAt">End Date & Time *</FieldLabel>
                          <Input {...field} id="endAt" type="datetime-local" />
                          <FieldError errors={[{ message: fieldState.error?.message }]} />
                        </Field>
                      )}
                    />
                  </div>

                  <Controller
                    name="timezone"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="timezone">Timezone</FieldLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger id="timezone">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</SelectItem>
                            <SelectItem value="UTC">UTC (+00:00)</SelectItem>
                            <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                    )}
                  />

                  <div className="rounded-md border p-4 bg-muted/50 text-foreground text-xs space-y-1">
                    <p className="font-bold text-sm">Automatic Status Resolution Engine</p>
                    <p className="opacity-90 leading-relaxed">
                      • Before start time → Automatically becomes <strong>Scheduled</strong>.<br />
                      • During campaign timeframe → Automatically becomes <strong>Active</strong>.<br />
                      • After end time → Automatically becomes <strong>Expired</strong>.<br />
                      • Admin can also manually toggle status to <strong>Paused</strong> at any moment.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 3: LINKED OFFERS */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                        Step 3: Linked Promotional Offers
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Select one or more master offers to run during this campaign event. Discount rules, product targeting, and promo codes are managed directly inside the Offer module.
                      </p>
                    </div>
                    <Link href="/offers/create" target="_blank">
                      <Button size="sm" variant="outline" className="text-xs gap-1 cursor-pointer">
                        <PlusIcon className="size-3.5 text-primary" /> Create New Offer
                      </Button>
                    </Link>
                  </div>

                  {masterOffers.length === 0 ? (
                    <div className="p-8 text-center text-xs text-muted-foreground border rounded-lg bg-muted/20 space-y-2">
                      <TicketIcon className="size-8 mx-auto text-muted-foreground/60" />
                      <p className="font-bold">No Master Offers Found</p>
                      <p>You haven't created any promotional offers yet.</p>
                      <Link href="/offers/create" target="_blank">
                        <Button size="sm" className="mt-2 text-xs cursor-pointer">
                          <PlusIcon className="size-3.5 mr-1" /> Create First Offer
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
                      {masterOffers.map((offer) => {
                        const isSelected = selectedOfferIds.includes(offer.id)
                        return (
                          <div
                            key={offer.id}
                            onClick={() => toggleOfferSelection(offer.id)}
                            className={`p-3 border rounded-lg flex items-start gap-3 cursor-pointer transition-all ${
                              isSelected
                                ? "border-primary bg-primary/5 shadow-sm"
                                : "hover:border-border/80 hover:bg-muted/30"
                            }`}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleOfferSelection(offer.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-xs truncate">{offer.name}</span>
                                <Badge variant="secondary" className="text-[9px] uppercase">
                                  {offer.offerType}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                <span>Target: {offer.applicability?.type || "ENTIRE_STORE"}</span>
                                {offer.promoCode?.code && (
                                  <span className="font-mono text-primary font-bold">
                                    • Code: {offer.promoCode.code}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  {selectedOfferIds.length > 0 && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      ✓ {selectedOfferIds.length} Offer(s) linked to this campaign.
                    </p>
                  )}
                </div>
              )}

              {/* STEP 4: CONTENT & BANNERS */}
              {currentStep === 4 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Step 4: Dynamic Display Content & Media Banners
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="content.headline"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="headline">Display Headline *</FieldLabel>
                          <Input {...field} id="headline" placeholder="e.g. Diwali Dhamaka Offers" />
                          <FieldError errors={[{ message: fieldState.error?.message }]} />
                        </Field>
                      )}
                    />

                    <Controller
                      name="content.subtitle"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="subtitle">Subtitle / Sub-headline</FieldLabel>
                          <Input {...field} id="subtitle" placeholder="e.g. Up to 30% OFF on Sweets & Dry Fruits" />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="content.ctaText"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="ctaText">CTA Button Text</FieldLabel>
                          <Input {...field} id="ctaText" placeholder="e.g. Shop Now" />
                        </Field>
                      )}
                    />

                    <Controller
                      name="content.ctaUrl"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="ctaUrl">CTA Target URL</FieldLabel>
                          <Input {...field} id="ctaUrl" placeholder="e.g. /category/fruits" />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Controller
                      name="content.promoBadge"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="promoBadge">Promotional Badge Text</FieldLabel>
                          <Input {...field} id="promoBadge" placeholder="e.g. FESTIVAL SPECIAL" />
                        </Field>
                      )}
                    />

                    <Controller
                      name="content.promoLabel"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="promoLabel">Promotional Label</FieldLabel>
                          <Input {...field} id="promoLabel" placeholder="e.g. Limited Time Offer" />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <Controller
                      name="content.desktopBanner"
                      control={control}
                      render={({ field }) => (
                        <ImageUploader
                          label="Desktop Banner Image"
                          value={field.value || ""}
                          onChange={field.onChange}
                          onUploadStateChange={setIsUploadingImage}
                          placeholder="Drop Desktop Banner or click to upload"
                        />
                      )}
                    />

                    <Controller
                      name="content.mobileBanner"
                      control={control}
                      render={({ field }) => (
                        <ImageUploader
                          label="Mobile Banner Image"
                          value={field.value || ""}
                          onChange={field.onChange}
                          onUploadStateChange={setIsUploadingImage}
                          placeholder="Drop Mobile Banner or click to upload"
                        />
                      )}
                    />
                  </div>
                </div>
              )}

              {/* STEP 5: DYNAMIC THEME */}
              {currentStep === 5 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Step 5: Dynamic Appearance & Colors
                  </h2>
                  <CampaignThemeEditor />
                </div>
              )}

              {/* STEP 6: REVIEW & PREVIEW */}
              {currentStep === 6 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Step 6: Final Review & Live Storefront Preview
                  </h2>
                  <CampaignPreviewCard
                    content={watchContent}
                    theme={watchTheme}
                    badgeText={watchBadge}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </form>
      </FormProvider>

      {/* Action navigation footer buttons matching global theme */}
      <div className="flex justify-between items-center pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1 || isPending}
          className="cursor-pointer"
        >
          <ArrowLeftIcon className="mr-1.5 size-4" /> Back
        </Button>

        {currentStep < 6 ? (
          <Button type="button" onClick={handleNext} disabled={isPending || isUploadingImage} className="cursor-pointer">
            Next step <ArrowRightIcon className="ml-1.5 size-4" />
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending || isUploadingImage}
              onClick={() => saveCampaignWithStatus(CampaignStatus.DRAFT)}
              className="cursor-pointer"
            >
              {isPending && <CircleNotchIcon className="size-4 mr-2 animate-spin" />}
              Save Draft
            </Button>
            <Button
              type="button"
              disabled={isPending || isUploadingImage}
              onClick={() => saveCampaignWithStatus(CampaignStatus.ACTIVE)}
              className="cursor-pointer"
            >
              {isPending && <CircleNotchIcon className="size-4 mr-2 animate-spin" />}
              Save & Publish (Active)
            </Button>
          </div>
        )}
      </div>

      <CampaignTypeFormDialog
        open={createTypeOpen}
        onOpenChange={setCreateTypeOpen}
        onSuccess={(created) => methods.setValue("type", created.name, { shouldValidate: true })}
      />
    </div>
  )
}
