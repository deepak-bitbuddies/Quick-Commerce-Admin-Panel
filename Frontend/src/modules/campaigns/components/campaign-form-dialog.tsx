"use client"

import React, { useEffect, useState } from "react"
import { useForm, FormProvider, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { CircleNotchIcon, SparkleIcon, CalendarIcon, TicketIcon, SlidersIcon, EyeIcon } from "@phosphor-icons/react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { ImageUploader } from "@/components/ui/image-uploader"
import { CampaignTargetingPicker } from "./campaign-targeting-picker"
import { CampaignThemeEditor } from "./campaign-theme-editor"
import { CampaignPreviewCard } from "./campaign-preview-card"
import { campaignFormSchema, type CampaignFormValues } from "../schema/campaign-schema"
import { useCreateCampaignMutation, useUpdateCampaignMutation } from "../hooks/use-campaigns"
import type { Campaign } from "../types/campaign"
import {
  CampaignType,
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "../enums/campaign"
import {
  CAMPAIGN_TYPE_LABELS,
  DISCOUNT_TYPE_LABELS,
} from "../constants/campaigns"
import type { ApiErrorPayload } from "@/lib/axios"

interface CampaignFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaign?: Campaign
}

function defaultValuesFor(campaign?: Campaign): CampaignFormValues {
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

export function CampaignFormDialog({
  open,
  onOpenChange,
  campaign,
}: CampaignFormDialogProps) {
  const isEditMode = Boolean(campaign)
  const [activeTab, setActiveTab] = useState<"basic" | "schedule" | "targeting" | "discount" | "content" | "theme" | "preview">("basic")

  const methods = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema) as any,
    defaultValues: defaultValuesFor(campaign),
  })

  const { handleSubmit, reset, watch, control, formState: { errors } } = methods
  const createMutation = useCreateCampaignMutation()
  const updateMutation = useUpdateCampaignMutation()
  const isPending = createMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (open) {
      reset(defaultValuesFor(campaign))
      setActiveTab("basic")
    }
  }, [open, campaign, reset])

  const onSubmit = handleSubmit((values) => {
    if (isEditMode && campaign) {
      updateMutation.mutate(
        { id: campaign.id, input: values },
        {
          onSuccess: (updated) => {
            toast.success("Campaign Updated", {
              description: `${updated.name} updated successfully.`,
            })
            onOpenChange(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error("Failed to update campaign", { description: err.message })
          },
        },
      )
    } else {
      createMutation.mutate(values, {
        onSuccess: (created) => {
          toast.success("Campaign Created", {
            description: `${created.name} created successfully.`,
          })
          onOpenChange(false)
        },
        onError: (err: ApiErrorPayload) => {
          toast.error("Failed to create campaign", { description: err.message })
        },
      })
    }
  })

  const watchContent = watch("content")
  const watchTheme = watch("theme")
  const watchBadge = watch("content.promoBadge")
  const discountType = watch("discountConfig.discountType")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b bg-zinc-50 dark:bg-zinc-900">
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <SparkleIcon className="size-5 text-amber-500" />
            {isEditMode ? "Edit Campaign" : "Create New Campaign"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Configure backend-driven offer details, target applicability, schedule, discount rules, and dynamic customer UI theme.
          </DialogDescription>
        </DialogHeader>

        {/* NAVIGATION TABS */}
        <div className="flex border-b overflow-x-auto bg-zinc-100/50 dark:bg-zinc-800/50 p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("basic")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "basic" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            1. Basic Info
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("schedule")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "schedule" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            2. Schedule
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("targeting")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "targeting" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            3. Targeting
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("discount")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "discount" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            4. Discount Rules
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("content")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "content" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            5. Content & Banners
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("theme")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "theme" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            6. Dynamic Theme
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "preview" ? "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            7. Live Preview
          </button>
        </div>

        <FormProvider {...methods}>
          <form id="campaign-form" onSubmit={onSubmit} className="flex-1 overflow-y-auto p-5">
            {/* TAB 1: BASIC INFO */}
            {activeTab === "basic" && (
              <div className="space-y-4">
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
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="type">Campaign Type *</FieldLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger id="type">
                            <SelectValue placeholder="Select Campaign Type" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(CAMPAIGN_TYPE_LABELS).map(([val, label]) => (
                              <SelectItem key={val} value={val}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                      <Input {...field} id="shortDescription" placeholder="e.g. Celebrate Diwali with up to 30% OFF on grocery & sweets!" />
                    </Field>
                  )}
                />

                <Controller
                  name="fullDescription"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="fullDescription">Full Terms & Details</FieldLabel>
                      <Textarea {...field} id="fullDescription" placeholder="Detailed terms and conditions for customers..." rows={3} />
                    </Field>
                  )}
                />

                <Controller
                  name="adminNotes"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="adminNotes">Internal Admin Notes</FieldLabel>
                      <Input {...field} id="adminNotes" placeholder="e.g. Approved by Marketing Lead on Oct 5" />
                    </Field>
                  )}
                />
              </div>
            )}

            {/* TAB 2: SCHEDULE */}
            {activeTab === "schedule" && (
              <div className="space-y-4">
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

                <div className="rounded-md border p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs">
                  <p className="font-semibold">Automatic Status Engine</p>
                  <p className="mt-0.5 opacity-90">
                    Before start time → Scheduled | During period → Active | After end time → Expired. Admin can also manually pause at any time.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: TARGETING */}
            {activeTab === "targeting" && <CampaignTargetingPicker />}

            {/* TAB 4: DISCOUNT RULES */}
            {activeTab === "discount" && (
              <div className="space-y-4">
                <Controller
                  name="discountConfig.discountType"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="discountType">Discount Type *</FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="discountType">
                          <SelectValue placeholder="Select discount rule" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(DISCOUNT_TYPE_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {discountType === DiscountType.PERCENTAGE && (
                    <Controller
                      name="discountConfig.discountPercentage"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="discountPercentage">Discount Percentage (%) *</FieldLabel>
                          <Input
                            id="discountPercentage"
                            type="number"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            placeholder="e.g. 20"
                          />
                        </Field>
                      )}
                    />
                  )}

                  {discountType === DiscountType.FLAT && (
                    <Controller
                      name="discountConfig.flatDiscountAmount"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="flatDiscountAmount">Flat Discount Amount (₹) *</FieldLabel>
                          <Input
                            id="flatDiscountAmount"
                            type="number"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            placeholder="e.g. 100"
                          />
                        </Field>
                      )}
                    />
                  )}

                  {(discountType === DiscountType.BUY_X_GET_Y || discountType === DiscountType.BUY_X_GET_X) && (
                    <>
                      <Controller
                        name="discountConfig.buyQuantity"
                        control={control}
                        render={({ field }) => (
                          <Field>
                            <FieldLabel htmlFor="buyQuantity">Buy Quantity (X) *</FieldLabel>
                            <Input
                              id="buyQuantity"
                              type="number"
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              placeholder="e.g. 2"
                            />
                          </Field>
                        )}
                      />
                      <Controller
                        name="discountConfig.getQuantity"
                        control={control}
                        render={({ field }) => (
                          <Field>
                            <FieldLabel htmlFor="getQuantity">Get Quantity (Y) *</FieldLabel>
                            <Input
                              id="getQuantity"
                              type="number"
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              placeholder="e.g. 1"
                            />
                          </Field>
                        )}
                      />
                    </>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="discountConfig.minOrderAmount"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="minOrderAmount">Minimum Order Amount (₹)</FieldLabel>
                        <Input
                          id="minOrderAmount"
                          type="number"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="e.g. 499"
                        />
                      </Field>
                    )}
                  />

                  <Controller
                    name="discountConfig.maxDiscountAmount"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="maxDiscountAmount">Max Discount Limit (₹)</FieldLabel>
                        <Input
                          id="maxDiscountAmount"
                          type="number"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="e.g. 300"
                        />
                      </Field>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="discountConfig.couponCode"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="couponCode">Coupon Code (Optional)</FieldLabel>
                        <Input {...field} id="couponCode" placeholder="e.g. DIWALI2026" className="uppercase" />
                      </Field>
                    )}
                  />

                  <Controller
                    name="discountConfig.couponRequired"
                    control={control}
                    render={({ field }) => (
                      <Field className="flex items-center justify-between pt-6">
                        <div>
                          <FieldLabel>Coupon Required</FieldLabel>
                          <p className="text-[11px] text-muted-foreground">User must enter coupon at checkout</p>
                        </div>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </Field>
                    )}
                  />
                </div>
              </div>
            )}

            {/* TAB 5: CONTENT & ASSETS */}
            {activeTab === "content" && (
              <div className="space-y-4">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="content.desktopBanner"
                    control={control}
                    render={({ field }) => (
                      <ImageUploader
                        label="Desktop Banner Image"
                        value={field.value || ""}
                        onChange={field.onChange}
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
                        placeholder="Drop Mobile Banner or click to upload"
                      />
                    )}
                  />
                </div>
              </div>
            )}

            {/* TAB 6: DYNAMIC THEME */}
            {activeTab === "theme" && <CampaignThemeEditor />}

            {/* TAB 7: LIVE PREVIEW */}
            {activeTab === "preview" && (
              <CampaignPreviewCard
                content={watchContent}
                theme={watchTheme}
                badgeText={watchBadge}
              />
            )}
          </form>
        </FormProvider>

        <DialogFooter className="p-4 border-t bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <div className="flex gap-2">
            {activeTab !== "preview" ? (
              <Button type="button" variant="outline" onClick={() => setActiveTab("preview")} className="cursor-pointer">
                <EyeIcon className="size-4 mr-1.5" /> Preview
              </Button>
            ) : null}
            <Button type="submit" form="campaign-form" disabled={isPending} className="cursor-pointer bg-amber-500 hover:bg-amber-600 text-white font-bold">
              {isPending && <CircleNotchIcon className="size-4 mr-1.5 animate-spin" />}
              {isPending ? "Saving..." : isEditMode ? "Save Changes" : "Create Campaign"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
