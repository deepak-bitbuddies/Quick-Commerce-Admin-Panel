import { z } from "zod"

import { FoodType } from "../enums/food-type"

/**
 * Variant sub-schema for the product creation wizard
 * (`ProductCreationWizard`). Every numeric field stays a `string` here
 * because the wizard's number inputs are plain `register(...)` calls
 * without `valueAsNumber` — the raw string values are only parsed and
 * converted to paise integers at submit time (see `saveProduct` in
 * `product-creation-wizard.tsx`), exactly as before this schema existed.
 *
 * The cross-field price rules (MRP >= Selling Price >= Offer Price) mirror
 * the wizard's previous inline `validate` rules, message-for-message, and
 * match the backend's `createVariantSchema`
 * (`Backend/src/api/v1/admin/products/schema.ts`) intent of MRP being the
 * price ceiling.
 */
const variantFormSchema = z
  .object({
    unit: z.string().min(1).default("gm"),
    unitValue: z.string().min(1, "Unit Value is required"),
    sku: z.string().min(1, "Variant SKU is required"),
    mrp: z.string().min(1, "MRP is required"),
    sellingPrice: z.string().min(1, "Selling Price is required"),
    offerPrice: z.string().optional().default(""),
    costPrice: z.string().optional().default(""),
    appStock: z.union([z.string(), z.number()]).optional().default(0),
    localStock: z.union([z.string(), z.number()]).optional().default(0),
    minStock: z.union([z.string(), z.number()]).optional().default(0),
    reorderLevel: z.union([z.string(), z.number()]).optional().default(0),
    reservedStock: z.union([z.string(), z.number()]).optional().default(0),
  })
  .superRefine((variant, ctx) => {
    const mrp = parseFloat(variant.mrp)
    if (isNaN(mrp) || mrp <= 0) {
      ctx.addIssue({ code: "custom", path: ["mrp"], message: "MRP must be positive" })
    }

    const sellingPrice = parseFloat(variant.sellingPrice)
    if (isNaN(sellingPrice) || sellingPrice <= 0) {
      ctx.addIssue({ code: "custom", path: ["sellingPrice"], message: "Selling Price must be positive" })
    } else if (!isNaN(mrp) && mrp < sellingPrice) {
      ctx.addIssue({ code: "custom", path: ["sellingPrice"], message: "MRP cannot be less than Selling Price" })
    }

    if (variant.offerPrice) {
      const offerPrice = parseFloat(variant.offerPrice)
      if (isNaN(offerPrice) || offerPrice < 0) {
        ctx.addIssue({ code: "custom", path: ["offerPrice"], message: "Offer Price must be positive" })
      } else if (!isNaN(sellingPrice) && sellingPrice < offerPrice) {
        ctx.addIssue({ code: "custom", path: ["offerPrice"], message: "Selling Price cannot be less than Offer Price" })
      }
    }
  })

/**
 * Top-level schema for the product creation wizard's form state. Field
 * names/shape match `ProductCreationWizard`'s `defaultValues` 1:1 so the
 * wizard's `trigger(fieldsToValidate)` step-gating keeps validating exactly
 * the same fields per step as it did before this schema existed.
 */
export const productCreationSchema = z
  .object({
    name: z.string().min(1, "Product Name is required"),
    description: z.string().optional().default(""),
    categoryId: z.string().min(1, "Category is required"),
    subCategoryId: z.string().optional().default(""),
    brandId: z.string().min(1, "Brand is required"),
    taxId: z.string().min(1, "Tax Rate Class is required"),
    badgeIds: z.array(z.string()).default([]),
    primaryImage: z.string().min(1, "Primary Image is required"),
    galleryImages: z.array(z.string()).default([]),
    tagsInput: z.string().optional().default(""),
    hasFssaiLicense: z.boolean().default(false),
    fssaiLicenseNo: z.string().optional().default(""),
    foodType: z.nativeEnum(FoodType).default(FoodType.NOT_APPLICABLE),
    isReturnable: z.boolean().default(false),
    isCancelable: z.boolean().default(true),
    isCodAllowed: z.boolean().default(true),
    variants: z.array(variantFormSchema).min(1, "At least one variant is required"),
  })
  .superRefine((data, ctx) => {
    // FSSAI license number is only required (and only pattern-checked) when
    // the wizard's "Requires FSSAI License?" toggle is Yes — mirrors the
    // original conditional `register("fssaiLicenseNo", { required, pattern })`
    // that only ever ran while that field was mounted.
    if (data.hasFssaiLicense) {
      const licenseNo = data.fssaiLicenseNo?.trim() ?? ""
      if (!licenseNo) {
        ctx.addIssue({
          code: "custom",
          path: ["fssaiLicenseNo"],
          message: "FSSAI License number is required when certified",
        })
      } else if (!/^\d{14}$/.test(licenseNo)) {
        ctx.addIssue({
          code: "custom",
          path: ["fssaiLicenseNo"],
          message: "License number must be exactly 14 digits",
        })
      }
    }
  })

export type ProductCreationFormValues = z.infer<typeof productCreationSchema>
