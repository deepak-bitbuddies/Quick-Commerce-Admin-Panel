"use client"

import React, { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  CircleNotchIcon,
  CheckIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  TagIcon,
  StorefrontIcon,
  PackageIcon,
  PercentIcon,
  TicketIcon,
} from "@phosphor-icons/react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { useCategoriesQuery } from "@/modules/categories"
import { OfferProductPicker } from "../components/offer-product-picker"
import { offerFormSchema, type OfferFormValues } from "../schema/offer-schema"
import {
  useOfferQuery,
  useCreateOfferMutation,
  useUpdateOfferMutation,
} from "../hooks/use-offers"
import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../../campaigns/enums/campaign"
import type { Offer } from "../types/offer"
import type { ApiErrorPayload } from "@/lib/axios"

interface OfferWizardPageProps {
  offerId?: string
}

const STEPS = [
  { number: 1, label: "Basic Info", desc: "Offer Identity" },
  { number: 2, label: "Offer Type", desc: "Discount Rule Setup" },
  { number: 3, label: "Target Scope", desc: "Store / Category / Product" },
  { number: 4, label: "Eligibility", desc: "Min Order & Caps" },
  { number: 5, label: "Promo Code", desc: "Optional Coupon" },
  { number: 6, label: "Preview & Save", desc: "Review & Publish" },
]

function defaultValuesFor(offer?: Offer): OfferFormValues {
  return {
    name: offer?.name ?? "",
    offerType: offer?.offerType ?? DiscountType.PERCENTAGE,
    priority: offer?.priority ?? 0,
    allowStacking: offer?.allowStacking ?? false,
    status: offer?.status ?? CampaignStatus.DRAFT,
    startAt: offer?.startAt ?? "",
    endAt: offer?.endAt ?? "",
    discountConfig: {
      discountType: offer?.discountConfig?.discountType ?? DiscountType.PERCENTAGE,
      discountPercentage: offer?.discountConfig?.discountPercentage ?? 10,
      flatDiscountAmount: offer?.discountConfig?.flatDiscountAmount ?? 50,
      buyQuantity: offer?.discountConfig?.buyQuantity ?? 2,
      getQuantity: offer?.discountConfig?.getQuantity ?? 1,
      freeProductId: offer?.discountConfig?.freeProductId ?? "",
      minOrderAmount: offer?.discountConfig?.minOrderAmount ?? 0,
      maxDiscountAmount: offer?.discountConfig?.maxDiscountAmount ?? undefined,
      minQuantity: offer?.discountConfig?.minQuantity ?? undefined,
      maxQuantity: offer?.discountConfig?.maxQuantity ?? undefined,
    },
    applicability: {
      type: offer?.applicability?.type ?? ApplicabilityType.ENTIRE_STORE,
      categoryIds: offer?.applicability?.categoryIds ?? [],
      productIds: offer?.applicability?.productIds ?? [],
    },
    promoCode: {
      code: offer?.promoCode?.code ?? "",
      usageLimitTotal: offer?.promoCode?.usageLimitTotal ?? undefined,
      usageLimitPerCustomer: offer?.promoCode?.usageLimitPerCustomer ?? undefined,
      couponRequired: offer?.promoCode?.couponRequired ?? false,
    },
  }
}

export function OfferWizardPage({ offerId }: OfferWizardPageProps) {
  const router = useRouter()
  const isEditMode = Boolean(offerId)

  const { data: offer, isLoading: isFetchingOffer } = useOfferQuery(
    offerId || "",
    isEditMode,
  )

  const { data: categoriesData } = useCategoriesQuery({ page: 1, pageSize: 100 })
  const categories = categoriesData?.nodes || []

  const [currentStep, setCurrentStep] = useState(1)

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerFormSchema) as any,
    defaultValues: defaultValuesFor(offer),
  })

  const createMutation = useCreateOfferMutation()
  const updateMutation = useUpdateOfferMutation()
  const isPending = createMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (offer) {
      reset(defaultValuesFor(offer))
    }
  }, [offer, reset])

  const offerType = watch("offerType")
  const applicabilityType = watch("applicability.type")
  const selectedCategoryIds = watch("applicability.categoryIds") || []
  const selectedProductIds = watch("applicability.productIds") || []
  const hasPromoCode = Boolean(watch("promoCode.code")?.trim())

  // Keep discountConfig.discountType in sync with offerType
  useEffect(() => {
    setValue("discountConfig.discountType", offerType)
  }, [offerType, setValue])

  const validateStep = async (stepNumber: number) => {
    if (stepNumber === 1) return await trigger(["name"])
    if (stepNumber === 2) {
      if (offerType === DiscountType.PERCENTAGE) return await trigger(["discountConfig.discountPercentage"])
      if (offerType === DiscountType.FLAT) return await trigger(["discountConfig.flatDiscountAmount"])
      if (offerType === DiscountType.BUY_X_GET_Y) return await trigger(["discountConfig.buyQuantity", "discountConfig.getQuantity"])
    }
    return true
  }

  const handleStepClick = async (targetStep: number) => {
    if (targetStep <= currentStep) {
      setCurrentStep(targetStep)
    } else {
      const isValid = await validateStep(currentStep)
      if (isValid) setCurrentStep(targetStep)
    }
  }

  const handleNext = async () => {
    const isValid = await validateStep(currentStep)
    if (isValid) setCurrentStep((prev) => Math.min(6, prev + 1))
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1))
  }

  const saveOfferWithStatus = (targetStatus: CampaignStatus) => {
    handleSubmit((values) => {
      const payload: OfferFormValues = {
        ...values,
        status: targetStatus,
        promoCode: values.promoCode?.code?.trim()
          ? {
              ...values.promoCode,
              code: values.promoCode.code.trim().toUpperCase(),
              couponRequired: true,
            }
          : undefined,
      }

      if (isEditMode && offerId) {
        updateMutation.mutate(
          { id: offerId, input: payload },
          {
            onSuccess: (updated) => {
              toast.success("Offer Updated", {
                description: `${updated.name} updated successfully.`,
              })
              router.push("/offers")
            },
            onError: (err: ApiErrorPayload) => {
              toast.error("Failed to update offer", { description: err.message })
            },
          },
        )
      } else {
        createMutation.mutate(payload, {
          onSuccess: (created) => {
            toast.success("Offer Created", {
              description: `${created.name} created successfully.`,
            })
            router.push("/offers")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error("Failed to create offer", { description: err.message })
          },
        })
      }
    })()
  }

  if (isEditMode && isFetchingOffer) {
    return (
      <div className="flex h-[400px] items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground animate-pulse">
          <CircleNotchIcon className="size-5 animate-spin text-primary" />
          Loading offer details...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={isEditMode ? `Edit Offer: ${offer?.name || ""}` : "Create Offer Wizard"}
        description="Configure discount rules, store/category/product targeting, min order caps, and optional promo codes."
        backHref="/offers"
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

      {/* STEP CONTENT CARDS */}
      <Card>
        <CardContent className="pt-6 space-y-6">
          {/* STEP 1: BASIC INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 1: Basic Information</h3>
                <p className="text-xs text-muted-foreground">Specify offer name, priority execution rank, and schedule.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Controller
                  name="name"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="name">Offer Name *</FieldLabel>
                      <Input {...field} id="name" placeholder="e.g. First Order 20% OFF" />
                      <FieldError errors={[{ message: fieldState.error?.message }]} />
                    </Field>
                  )}
                />

                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="priority">Offer Priority</FieldLabel>
                      <Input
                        id="priority"
                        type="number"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        placeholder="e.g. 10 (Higher = takes priority)"
                      />
                    </Field>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Controller
                  name="startAt"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="startAt">Start Date & Time (Optional)</FieldLabel>
                      <Input {...field} id="startAt" type="datetime-local" />
                    </Field>
                  )}
                />

                <Controller
                  name="endAt"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="endAt">End Date & Time (Optional)</FieldLabel>
                      <Input {...field} id="endAt" type="datetime-local" />
                    </Field>
                  )}
                />
              </div>
            </div>
          )}

          {/* STEP 2: OFFER TYPE & DISCOUNT */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 2: Offer Type & Discount Rules</h3>
                <p className="text-xs text-muted-foreground">Select reusable offer mechanism. Relevant input fields update dynamically.</p>
              </div>

              <Controller
                name="offerType"
                control={control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="offerType">Select Offer Type *</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="offerType">
                        <SelectValue placeholder="Select Offer Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={DiscountType.PERCENTAGE}>Percentage Discount (%)</SelectItem>
                        <SelectItem value={DiscountType.FLAT}>Flat Amount Discount (₹)</SelectItem>
                        <SelectItem value={DiscountType.BUY_X_GET_Y}>Buy X Get Y Free</SelectItem>
                        <SelectItem value={DiscountType.FREE_DELIVERY}>Free Delivery / Shipping</SelectItem>
                        <SelectItem value={DiscountType.FREE_PRODUCT}>Free Gift Product</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />

              {/* DYNAMIC FIELDS BASED ON OFFER TYPE */}
              {offerType === DiscountType.PERCENTAGE && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/30">
                  <Controller
                    name="discountConfig.discountPercentage"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="pct">Discount Percentage (%) *</FieldLabel>
                        <Input
                          id="pct"
                          type="number"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="e.g. 20"
                        />
                        <FieldError errors={[{ message: fieldState.error?.message }]} />
                      </Field>
                    )}
                  />

                  <Controller
                    name="discountConfig.maxDiscountAmount"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="maxDisc">Maximum Discount Cap (₹ Optional)</FieldLabel>
                        <Input
                          id="maxDisc"
                          type="number"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="e.g. 200 (Limits max savings)"
                        />
                      </Field>
                    )}
                  />
                </div>
              )}

              {offerType === DiscountType.FLAT && (
                <div className="p-4 border rounded-lg bg-muted/30 max-w-md">
                  <Controller
                    name="discountConfig.flatDiscountAmount"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="flat">Flat Discount Amount (₹) *</FieldLabel>
                        <Input
                          id="flat"
                          type="number"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="e.g. 100"
                        />
                        <FieldError errors={[{ message: fieldState.error?.message }]} />
                      </Field>
                    )}
                  />
                </div>
              )}

              {offerType === DiscountType.BUY_X_GET_Y && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/30">
                  <Controller
                    name="discountConfig.buyQuantity"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="buyQty">Buy Quantity (X)</FieldLabel>
                        <Input
                          id="buyQty"
                          type="number"
                          value={field.value ?? 2}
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
                        <FieldLabel htmlFor="getQty">Get Quantity Free (Y)</FieldLabel>
                        <Input
                          id="getQty"
                          type="number"
                          value={field.value ?? 1}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="e.g. 1"
                        />
                      </Field>
                    )}
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 3: TARGET SCOPE */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 3: Target Scope</h3>
                <p className="text-xs text-muted-foreground">
                  Apply offer to Entire Store, Selected Categories, or specific Individual Products.
                </p>
              </div>

              <Controller
                name="applicability.type"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => field.onChange(ApplicabilityType.ENTIRE_STORE)}
                      className={`p-4 border rounded-lg text-left transition-all cursor-pointer ${
                        field.value === ApplicabilityType.ENTIRE_STORE
                          ? "border-primary bg-primary/5 font-bold shadow-sm"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <StorefrontIcon className="size-5 text-primary mb-2" />
                      <div className="text-xs font-bold">Entire Store</div>
                      <div className="text-[11px] text-muted-foreground">Applies to all eligible products storewide.</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => field.onChange(ApplicabilityType.SELECTED_CATEGORIES)}
                      className={`p-4 border rounded-lg text-left transition-all cursor-pointer ${
                        field.value === ApplicabilityType.SELECTED_CATEGORIES
                          ? "border-primary bg-primary/5 font-bold shadow-sm"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <TagIcon className="size-5 text-primary mb-2" />
                      <div className="text-xs font-bold">Selected Categories</div>
                      <div className="text-[11px] text-muted-foreground">Select one or multiple category trees.</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => field.onChange(ApplicabilityType.SELECTED_PRODUCTS)}
                      className={`p-4 border rounded-lg text-left transition-all cursor-pointer ${
                        field.value === ApplicabilityType.SELECTED_PRODUCTS
                          ? "border-primary bg-primary/5 font-bold shadow-sm"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <PackageIcon className="size-5 text-primary mb-2" />
                      <div className="text-xs font-bold">Selected Products</div>
                      <div className="text-[11px] text-muted-foreground">Pick specific products with paginated search.</div>
                    </button>
                  </div>
                )}
              />

              {/* CATEGORIES PICKER */}
              {applicabilityType === ApplicabilityType.SELECTED_CATEGORIES && (
                <div className="p-4 border rounded-lg bg-muted/20 space-y-3">
                  <h4 className="text-xs font-bold text-foreground">Select Target Categories:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
                    {categories.map((cat) => {
                      const isChecked = selectedCategoryIds.includes(cat.id)
                      return (
                        <label
                          key={cat.id}
                          className={`flex items-center gap-2 p-2 border rounded text-xs cursor-pointer ${
                            isChecked ? "bg-primary/10 border-primary font-bold" : "bg-background"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setValue("applicability.categoryIds", [...selectedCategoryIds, cat.id])
                              } else {
                                setValue("applicability.categoryIds", selectedCategoryIds.filter((id) => id !== cat.id))
                              }
                            }}
                            className="rounded border-input"
                          />
                          <span className="truncate">{cat.name}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* PAGINATED PRODUCT PICKER */}
              {applicabilityType === ApplicabilityType.SELECTED_PRODUCTS && (
                <OfferProductPicker
                  selectedProductIds={selectedProductIds}
                  onChange={(ids) => setValue("applicability.productIds", ids)}
                />
              )}
            </div>
          )}

          {/* STEP 4: ELIGIBILITY & CONDITIONS */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 4: Eligibility & Conditions</h3>
                <p className="text-xs text-muted-foreground">Define order spend threshold and item quantity rules.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Controller
                  name="discountConfig.minOrderAmount"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="minOrder">Minimum Order Amount (₹)</FieldLabel>
                      <Input
                        id="minOrder"
                        type="number"
                        value={field.value ?? 0}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        placeholder="e.g. 499 (0 = no minimum)"
                      />
                    </Field>
                  )}
                />

                <Controller
                  name="discountConfig.minQuantity"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="minQty">Minimum Item Quantity</FieldLabel>
                      <Input
                        id="minQty"
                        type="number"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="e.g. 2 (Requires at least 2 items)"
                      />
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="allowStacking"
                control={control}
                render={({ field }) => (
                  <Field className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                    <div>
                      <FieldLabel>Allow Offer Stacking</FieldLabel>
                      <p className="text-[11px] text-muted-foreground">
                        Allow customers to combine this discount with other active promotional offers or coupon codes in the same order.
                      </p>
                    </div>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </Field>
                )}
              />
            </div>
          )}

          {/* STEP 5: PROMO CODE (OPTIONAL) */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 5: Promo Code (Optional)</h3>
                <p className="text-xs text-muted-foreground">
                  If left blank, the offer is <strong>automatically applied</strong> when criteria are met.
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-muted/20 space-y-4">
                <Controller
                  name="promoCode.code"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="promoCode">Promo Code (Uppercase)</FieldLabel>
                      <Input
                        {...field}
                        id="promoCode"
                        placeholder="e.g. WELCOME20, DIWALI100"
                        className="uppercase font-bold tracking-wider"
                      />
                    </Field>
                  )}
                />

                {hasPromoCode && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <Controller
                      name="promoCode.usageLimitTotal"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="usageTotal">Total Usage Limit</FieldLabel>
                          <Input
                            id="usageTotal"
                            type="number"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                            placeholder="e.g. 500 total redemptions"
                          />
                        </Field>
                      )}
                    />

                    <Controller
                      name="promoCode.usageLimitPerCustomer"
                      control={control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel htmlFor="usageCust">Per Customer Usage Limit</FieldLabel>
                          <Input
                            id="usageCust"
                            type="number"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                            placeholder="e.g. 1 per user"
                          />
                        </Field>
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: PREVIEW & SAVE */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-sm font-bold text-foreground">Step 6: Preview & Save</h3>
                <p className="text-xs text-muted-foreground">Review configured offer rules before saving.</p>
              </div>

              <div className="p-4 border rounded-lg bg-muted/30 space-y-3 text-xs">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Offer Name:</span>
                  <span className="font-bold text-foreground">{watch("name")}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Offer Type:</span>
                  <span className="font-bold text-primary">{offerType}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Target Scope:</span>
                  <span className="font-bold">{applicabilityType}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Min Order Threshold:</span>
                  <span className="font-bold">₹{watch("discountConfig.minOrderAmount") || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-semibold">Promo Code Requirement:</span>
                  <span className="font-bold">
                    {hasPromoCode ? `Coupon Code Required (${watch("promoCode.code")})` : "Auto-applied (No Coupon)"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* FOOTER WIZARD ACTIONS */}
      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={currentStep === 1 || isPending}
          onClick={handleBack}
          className="cursor-pointer"
        >
          <ArrowLeftIcon className="mr-1.5 size-4" /> Back
        </Button>

        {currentStep < 6 ? (
          <Button type="button" onClick={handleNext} disabled={isPending} className="cursor-pointer">
            Next step <ArrowRightIcon className="ml-1.5 size-4" />
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => saveOfferWithStatus(CampaignStatus.DRAFT)}
              className="cursor-pointer"
            >
              {isPending && <CircleNotchIcon className="size-4 mr-2 animate-spin" />}
              Save Draft
            </Button>
            <Button
              type="button"
              disabled={isPending}
              onClick={() => saveOfferWithStatus(CampaignStatus.ACTIVE)}
              className="cursor-pointer"
            >
              {isPending && <CircleNotchIcon className="size-4 mr-2 animate-spin" />}
              Save & Publish (Active)
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
