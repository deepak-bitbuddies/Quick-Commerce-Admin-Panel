"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import {
  CaretLeftIcon,
  PlusIcon,
  PencilSimpleIcon,
  TrashIcon,
  TagIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  DotsThreeIcon,
  CopyIcon,
  NotebookIcon,
  InfoIcon,
  CircleNotchIcon,
} from "@phosphor-icons/react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { ImageUploader } from "@/components/ui/image-uploader"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { PageHeader } from "@/components/layout/page-header"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { ReasonInputDialog, StockOperationsDialog } from "@/components/feedback"

import {
  useProductQuery,
  useProductFaqsQuery,
  useCreateFaqMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  useProductReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useBadgesQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useRestoreProductMutation,
  usePermanentlyDeleteProductMutation,
  useAddVariantMutation,
  useUpdateVariantMutation,
  useDeleteVariantMutation,
  useDuplicateVariantMutation,
  useAdjustStockMutation,
  useTransferStockMutation,
  useStockHistoryQuery,
} from "@/modules/products/hooks/use-products"
import { useCategoriesQuery } from "@/modules/categories/hooks/use-categories"
import { useBrandsQuery, BrandFormDialog } from "@/modules/brands"
import { useTaxRatesQuery } from "@/modules/tax-rates/hooks/use-tax-rates"
import type { ProductFaq, ProductReview, ProductVariant } from "@/modules/products/types/product"
import { ProductStatus } from "@/modules/products/enums/product-status"
import { VariantStatus } from "@/modules/products/enums/variant-status"
import { FoodType } from "@/modules/products/enums/food-type"
import { ProductFaqStatus } from "@/modules/products/enums/faq-status"
import { ProductReviewStatus } from "@/modules/products/enums/review-status"
import type { ApiErrorPayload } from "@/lib/axios"

interface ProductDetailPageProps {
  productId: string
}

type TabType = "overview" | "variants" | "inventory" | "activity" | "faqs" | "reviews" | "settings"

const getVariantLabel = (unit: string, value: number) => {
  const u = unit.toUpperCase()
  if (u === "PCS") {
    return value > 1 ? `Pack of ${value}` : `1 PCS`
  }
  return `${value} ${u}`
}

export function ProductDetailPage({ productId }: ProductDetailPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Active tab state: defaults to overview, but respects query param or URL hash
  const [activeTab, setActiveTab] = useState<TabType>("overview")

  useEffect(() => {
    const editParam = searchParams.get("edit")
    if (editParam === "true") {
      setActiveTab("overview")
      setIsEditingOverview(true)
    }
    const tabParam = searchParams.get("tab")
    if (tabParam && ["overview", "variants", "inventory", "activity", "faqs", "reviews", "settings"].includes(tabParam)) {
      setActiveTab(tabParam as TabType)
    }
  }, [searchParams])

  // Queries
  const { data: product, isLoading: isProductLoading } = useProductQuery(productId)
  const { data: faqs, isLoading: isFaqsLoading } = useProductFaqsQuery(productId)
  const { data: reviews, isLoading: isReviewsLoading } = useProductReviewsQuery(productId)
  const { data: categoriesData } = useCategoriesQuery({ page: 1, pageSize: 100 })
  const { data: brandsData } = useBrandsQuery({ page: 1, pageSize: 100 })
  const { data: taxRatesData } = useTaxRatesQuery({ page: 1, pageSize: 100 })
  const { data: badgesData } = useBadgesQuery({ page: 1, pageSize: 100 })

  // Variant Stock History selection
  const [selectedVariantIdForHistory, setSelectedVariantIdForHistory] = useState<string>("")
  const [showArchivedVariants, setShowArchivedVariants] = useState(false)
  const { data: stockHistory, isLoading: isHistoryLoading } = useStockHistoryQuery(selectedVariantIdForHistory)

  const activeVariants = (product?.variants || []).filter(v => !v.isDeleted)
  const displayedVariants = (product?.variants || []).filter((v) =>
    showArchivedVariants ? v.isDeleted === true : !v.isDeleted
  )

  useEffect(() => {
    if (displayedVariants.length > 0) {
      const isSelectedStillDisplayed = displayedVariants.some(v => v.id === selectedVariantIdForHistory)
      if (!isSelectedStillDisplayed) {
        setSelectedVariantIdForHistory(displayedVariants[0].id)
      }
    } else {
      setSelectedVariantIdForHistory("")
    }
  }, [displayedVariants, selectedVariantIdForHistory])

  const updateProductMutation = useUpdateProductMutation()
  const deleteProductMutation = useDeleteProductMutation()
  const restoreProductMutation = useRestoreProductMutation()
  const permanentlyDeleteProductMutation = usePermanentlyDeleteProductMutation()
  const addVariantMutation = useAddVariantMutation()
  const updateVariantMutation = useUpdateVariantMutation()
  const deleteVariantMutation = useDeleteVariantMutation()
  const duplicateVariantMutation = useDuplicateVariantMutation()
  const adjustStockMutation = useAdjustStockMutation()
  const transferStockMutation = useTransferStockMutation()

  const createFaqMutation = useCreateFaqMutation()
  const updateFaqMutation = useUpdateFaqMutation()
  const deleteFaqMutation = useDeleteFaqMutation()

  const createReviewMutation = useCreateReviewMutation()
  const updateReviewMutation = useUpdateReviewMutation()
  const deleteReviewMutation = useDeleteReviewMutation()

  // Reusable Dialog visibility states
  const [archiveReasonOpen, setArchiveReasonOpen] = useState(false)
  const [stockOpOpen, setStockOpOpen] = useState(false)
  const [stockOpMode, setStockOpMode] = useState<"adjust" | "transfer">("adjust")
  const [selectedVariantForOp, setSelectedVariantForOp] = useState<ProductVariant | null>(null)

  // Overview edit modal/states
  const [isEditingOverview, setIsEditingOverview] = useState(false)
  const [editName, setEditName] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editCategoryId, setEditCategoryId] = useState("")
  const [editSubCategoryId, setEditSubCategoryId] = useState("")
  const [editBrandId, setEditBrandId] = useState("")
  const [isCreateBrandOpen, setIsCreateBrandOpen] = useState(false)
  const [editTaxId, setEditTaxId] = useState("")
  const [editBadgeIds, setEditBadgeIds] = useState<string[]>([])
  const [editHasFssaiLicense, setEditHasFssaiLicense] = useState(false)
  const [editPrimaryImage, setEditPrimaryImage] = useState("")
  const [editGalleryImages, setEditGalleryImages] = useState<string[]>([])
  const [uploadsInProgress, setUploadsInProgress] = useState<Record<string, boolean>>({})
  const isImageUploading = Object.values(uploadsInProgress).some(Boolean)
  const [variantImageUploading, setVariantImageUploading] = useState(false)
  const [editFoodType, setEditFoodType] = useState<FoodType>(FoodType.NOT_APPLICABLE)
  const [editFssaiLicenseNo, setEditFssaiLicenseNo] = useState("")
  const [editIsReturnable, setEditIsReturnable] = useState(false)
  const [editIsCancelable, setEditIsCancelable] = useState(true)
  const [editIsCodAllowed, setEditIsCodAllowed] = useState(true)

  const handleRemoveEditGalleryUrl = (idx: number) => {
    const updated = [...editGalleryImages]
    updated.splice(idx, 1)
    setEditGalleryImages(updated)
  }

  // SEO Tab edit states
  const [seoMetaTitle, setSeoMetaTitle] = useState("")
  const [seoMetaDescription, setSeoMetaDescription] = useState("")
  const [seoSlug, setSeoSlug] = useState("")

  // Tags edit states
  const [tagsInput, setTagsInput] = useState("")

  // Variant Modal states
  const [variantModalOpen, setVariantModalOpen] = useState(false)
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null)
  const [variantUnit, setVariantUnit] = useState("gm")
  const [variantUnitValue, setVariantUnitValue] = useState("500")
  const [variantSku, setVariantSku] = useState("")
  const [variantMrp, setVariantMrp] = useState("")
  const [variantSellingPrice, setVariantSellingPrice] = useState("")
  const [variantOfferPrice, setVariantOfferPrice] = useState("")
  const [variantCostPrice, setVariantCostPrice] = useState("")
  const [variantPrimaryImage, setVariantPrimaryImage] = useState("")
  const [variantIsDefault, setVariantIsDefault] = useState(false)
  const [variantSortOrder, setVariantSortOrder] = useState("0")
  const [variantMinStock, setVariantMinStock] = useState("0")
  const [variantReorderLevel, setVariantReorderLevel] = useState("0")

  // FAQ Modal states
  const [faqModalOpen, setFaqModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<ProductFaq | null>(null)
  const [faqQuestion, setFaqQuestion] = useState("")
  const [faqAnswer, setFaqAnswer] = useState("")
  const [faqSortOrder, setFaqSortOrder] = useState("0")
  const [faqStatus, setFaqStatus] = useState<ProductFaqStatus>(ProductFaqStatus.ACTIVE)

  // Review Modal states
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [editingReview, setEditingReview] = useState<ProductReview | null>(null)
  const [reviewCustomerName, setReviewCustomerName] = useState("")
  const [reviewRating, setReviewRating] = useState("5")
  const [reviewText, setReviewText] = useState("")
  const [reviewStatus, setReviewStatus] = useState<ProductReviewStatus>(ProductReviewStatus.APPROVED)
  const [reviewVerified, setReviewVerified] = useState(false)
  const [reviewAdminReply, setReviewAdminReply] = useState("")
  const [reviewImagesList, setReviewImagesList] = useState<string[]>([])

  // Sync state values when product query completes
  useEffect(() => {
    if (product) {
      setEditName(product.name)
      setEditDescription(product.description || "")
      setEditCategoryId(product.categoryId)
      setEditSubCategoryId(product.subCategoryId || "")
      setEditBrandId(product.brandId)
      setEditTaxId(product.taxId)
      setEditBadgeIds(product.badgeIds || [])
      setEditPrimaryImage(product.primaryImage || "")
      setEditGalleryImages(product.galleryImages || [])
      setSeoMetaTitle(product.seo?.metaTitle || "")
      setSeoMetaDescription(product.seo?.metaDescription || "")
      setSeoSlug(product.seo?.slug || "")
      setTagsInput(product.tags?.join(", ") || "")
      setEditFoodType(product.foodType || FoodType.NOT_APPLICABLE)
      setEditFssaiLicenseNo(product.fssaiLicenseNo || "")
      setEditHasFssaiLicense(Boolean(product.fssaiLicenseNo))
      setEditIsReturnable(product.isReturnable ?? false)
      setEditIsCancelable(product.isCancelable ?? true)
      setEditIsCodAllowed(product.isCodAllowed ?? true)
    }
  }, [product])

  if (isProductLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-sm font-semibold text-muted-foreground animate-pulse flex items-center gap-2">
          <CircleNotchIcon className="size-4 animate-spin text-amber-500" />
          Loading product catalog details...
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={() => router.push("/products")} className="cursor-pointer">
          <CaretLeftIcon className="size-4 mr-1.5" /> Back to Products Catalog
        </Button>
        <div className="p-12 text-center border rounded-lg bg-zinc-50 dark:bg-zinc-900/50">
          <span className="text-sm font-semibold text-red-500">Product details not found or archived.</span>
        </div>
      </div>
    )
  }

  const category = categoriesData?.nodes?.find((c) => c.id === product.categoryId)
  const subCategory = categoriesData?.nodes?.find((c) => c.id === product.subCategoryId)
  const brand = brandsData?.brands?.find((b) => b.id === product.brandId)
  const activeBadges = badgesData?.badges || []
  const productBadges = product.badgeIds ? activeBadges.filter((b) => product.badgeIds.includes(b.id)) : []

  // FAQ CRUD handlers
  const handleOpenFaqModal = (faq?: ProductFaq) => {
    if (faq) {
      setEditingFaq(faq)
      setFaqQuestion(faq.question)
      setFaqAnswer(faq.answer)
      setFaqSortOrder(String(faq.sortOrder))
      setFaqStatus(faq.status)
    } else {
      setEditingFaq(null)
      setFaqQuestion("")
      setFaqAnswer("")
      setFaqSortOrder("0")
      setFaqStatus(ProductFaqStatus.ACTIVE)
    }
    setFaqModalOpen(true)
  }

  const handleSaveFaq = () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      toast.error("Please fill in both question and answer")
      return
    }

    const payload = {
      question: faqQuestion.trim(),
      answer: faqAnswer.trim(),
      sortOrder: parseInt(faqSortOrder) || 0,
      status: faqStatus,
    }

    if (editingFaq) {
      updateFaqMutation.mutate(
        { faqId: editingFaq._id, productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("FAQ updated successfully")
            setFaqModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to update FAQ")
          },
        }
      )
    } else {
      createFaqMutation.mutate(
        { productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("FAQ added successfully")
            setFaqModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to add FAQ")
          },
        }
      )
    }
  }

  const handleDeleteFaq = (faqId: string) => {
    if (confirm("Are you sure you want to delete this FAQ?")) {
      deleteFaqMutation.mutate(
        { faqId, productId: product.id },
        {
          onSuccess: () => {
            toast.success("FAQ deleted successfully")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to delete FAQ")
          },
        }
      )
    }
  }

  // Review CRUD handlers
  const handleOpenReviewModal = (review?: ProductReview) => {
    if (review) {
      setEditingReview(review)
      setReviewCustomerName(review.customerName)
      setReviewRating(String(review.rating))
      setReviewText(review.reviewText)
      setReviewStatus(review.status)
      setReviewVerified(review.isVerifiedPurchase || false)
      setReviewAdminReply(review.adminReply || "")
      setReviewImagesList(review.reviewImages || [])
    } else {
      setEditingReview(null)
      setReviewCustomerName("")
      setReviewRating("5")
      setReviewText("")
      setReviewStatus(ProductReviewStatus.APPROVED)
      setReviewVerified(false)
      setReviewAdminReply("")
      setReviewImagesList([])
    }
    setReviewModalOpen(true)
  }

  const handleSaveReview = () => {
    if (!reviewCustomerName.trim()) {
      toast.error("Please enter a customer name")
      return
    }

    const payload = {
      customerName: reviewCustomerName.trim(),
      rating: parseInt(reviewRating) || 5,
      reviewText: reviewText.trim(),
      status: reviewStatus,
      isVerifiedPurchase: reviewVerified,
      adminReply: reviewAdminReply.trim(),
      reviewImages: reviewImagesList,
    }

    if (editingReview) {
      updateReviewMutation.mutate(
        { reviewId: editingReview._id, productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("Review updated successfully")
            setReviewModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to update review")
          },
        }
      )
    } else {
      createReviewMutation.mutate(
        { productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("Review added successfully")
            setReviewModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to add review")
          },
        }
      )
    }
  }

  const handleDeleteReview = (reviewId: string) => {
    if (confirm("Are you sure you want to delete this review?")) {
      deleteReviewMutation.mutate(
        { reviewId, productId: product.id },
        {
          onSuccess: () => {
            toast.success("Review deleted successfully")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to delete review")
          },
        }
      )
    }
  }

  // Stock operations triggering
  const triggerStockOp = (variant: ProductVariant, mode: "adjust" | "transfer") => {
    setSelectedVariantForOp(variant)
    setStockOpMode(mode)
    setStockOpOpen(true)
  }

  const handleStockOpConfirm = async (values: any) => {
    if (!selectedVariantForOp) return

    if (stockOpMode === "adjust") {
      adjustStockMutation.mutate(
        {
          variantId: selectedVariantForOp.id,
          qtyChanged: values.qtyChanged,
          type: values.type,
          poolAffected: values.poolAffected,
          reason: values.reason || undefined,
          reference: values.reference || "MANUAL_ADJUSTMENT",
        },
        {
          onSuccess: () => {
            toast.success("Inventory stock adjusted successfully")
            setStockOpOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to adjust stock balance")
          },
        }
      )
    } else {
      // Transfer app <-> local
      transferStockMutation.mutate(
        {
          variantId: selectedVariantForOp.id,
          qty: Math.abs(values.qtyChanged),
          direction: values.transferDirection,
          reason: values.reason || undefined,
          reference: "TRANSFER",
        },
        {
          onSuccess: () => {
            toast.success("Stock transferred successfully between pools")
            setStockOpOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to transfer inventory stock")
          },
        }
      )
    }
  }

  // Archive trigger
  const handleArchiveProductClick = () => {
    setArchiveReasonOpen(true)
  }

  const handleArchiveConfirm = async (reason: string) => {
    deleteProductMutation.mutate(
      { productId: product.id, reason },
      {
        onSuccess: () => {
          toast.success("Product successfully soft-deleted and archived")
          setArchiveReasonOpen(false)
          router.push("/products")
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to archive product master")
        },
      }
    )
  }

  const handleRestoreProductClick = () => {
    if (confirm(`Are you sure you want to restore "${product.name}"? It will be reset to Draft status.`)) {
      restoreProductMutation.mutate(product.id, {
        onSuccess: () => {
          toast.success(`"${product.name}" restored successfully to Draft products.`)
          router.push("/products")
        },
        onError: (err: any) => {
          toast.error(err.message || "Failed to restore product")
        }
      })
    }
  }

  const handlePermanentDeleteProductClick = () => {
    if (confirm(`WARNING: Are you sure you want to PERMANENTLY delete "${product.name}"? This action CANNOT be undone and will delete all variants and stock data.`)) {
      permanentlyDeleteProductMutation.mutate(product.id, {
        onSuccess: () => {
          toast.success(`"${product.name}" permanently deleted.`)
          router.push("/products")
        },
        onError: (err: any) => {
          toast.error(err.message || "Failed to delete product permanently")
        }
      })
    }
  }

  // Overview form update handler
  const handleUpdateOverview = () => {
    if (!editName.trim()) {
      toast.error("Product name is required")
      return
    }

    if (editHasFssaiLicense && editFssaiLicenseNo.trim() && !/^\d{14}$/.test(editFssaiLicenseNo.trim())) {
      toast.error("FSSAI License number must be exactly 14 digits")
      return
    }

    const payload = {
      name: editName.trim(),
      description: editDescription.trim(),
      categoryId: editCategoryId,
      subCategoryId: editSubCategoryId || null,
      brandId: editBrandId,
      taxId: editTaxId,
      badgeIds: editBadgeIds,
      primaryImage: editPrimaryImage.trim() || null,
      galleryImages: editGalleryImages,
      foodType: editFoodType,
      fssaiLicenseNo: editHasFssaiLicense && editFssaiLicenseNo.trim() ? editFssaiLicenseNo.trim() : "",
      isReturnable: editIsReturnable,
      isCancelable: editIsCancelable,
      isCodAllowed: editIsCodAllowed,
    }

    updateProductMutation.mutate(
      { productId: product.id, input: payload as any },
      {
        onSuccess: () => {
          toast.success("Basic details updated successfully")
          setIsEditingOverview(false)
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to update product details")
        },
      }
    )
  }

  // Update Settings values (SEO, status, tags)
  const handleSaveSettings = () => {
    const tags = tagsInput
      ? tagsInput.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
      : []

    const payload = {
      status: product.status, // updated dynamically or explicitly
      tags,
      seo: {
        metaTitle: seoMetaTitle.trim() || undefined,
        metaDescription: seoMetaDescription.trim() || undefined,
        slug: seoSlug.trim() || product.seo.slug,
        keywords: tags,
      },
    }

    updateProductMutation.mutate(
      { productId: product.id, input: payload },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully")
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to update product settings")
        },
      }
    )
  }

  const handleStatusUpdate = (status: ProductStatus) => {
    updateProductMutation.mutate(
      { productId: product.id, input: { status } },
      {
        onSuccess: () => {
          toast.success(`Product status set to: ${status.toUpperCase()}`)
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to change product status")
        },
      }
    )
  }

  // Variant CRUD modal triggers
  const handleOpenVariantModal = (v?: ProductVariant) => {
    if (v) {
      setEditingVariant(v)
      setVariantUnit(v.unit)
      setVariantUnitValue(String(v.unitValue))
      setVariantSku(v.sku)
      setVariantMrp(String(v.mrp / 100))
      setVariantSellingPrice(String(v.sellingPrice / 100))
      setVariantOfferPrice(v.offerPrice ? String(v.offerPrice / 100) : "")
      setVariantCostPrice(String(v.costPrice / 100))
      setVariantPrimaryImage(v.primaryImage || "")
      setVariantIsDefault(v.isDefault)
      setVariantSortOrder(String(v.sortOrder))
      setVariantMinStock(String(v.inventory?.minStock ?? 0))
      setVariantReorderLevel(String(v.inventory?.reorderLevel ?? 0))
    } else {
      setEditingVariant(null)
      setVariantUnit("gm")
      setVariantUnitValue("500")
      // Auto build SKU base
      const cleanName = product.name.toUpperCase().replace(/[^A-Z0-9]/g, "")
      const prefix = cleanName.slice(0, 6) || "SKU"
      setVariantSku(`${prefix}-500GM-${String((product.variants?.length || 0) + 1).padStart(4, "0")}`)
      setVariantMrp("")
      setVariantSellingPrice("")
      setVariantOfferPrice("")
      setVariantCostPrice("")
      setVariantPrimaryImage("")
      setVariantIsDefault(false)
      setVariantSortOrder(String(product.variants?.length || 0))
      setVariantMinStock("0")
      setVariantReorderLevel("0")
    }
    setVariantModalOpen(true)
  }

  // Handle Save Variant (Create or Edit)
  const handleSaveVariant = () => {
    if (!variantSku.trim() || !variantUnitValue) {
      toast.error("SKU and Unit value are required")
      return
    }

    const mrpVal = parseFloat(variantMrp) || 0
    const sellingVal = parseFloat(variantSellingPrice) || 0
    const offerVal = parseFloat(variantOfferPrice) || 0
    const costVal = parseFloat(variantCostPrice) || 0

    if (mrpVal <= 0 || sellingVal <= 0) {
      toast.error("MRP and Selling prices must be positive numbers")
      return
    }
    if (mrpVal < sellingVal) {
      toast.error("MRP cannot be less than Selling Price")
      return
    }
    if (variantOfferPrice && sellingVal < offerVal) {
      toast.error("Selling Price cannot be less than Offer Price")
      return
    }

    const payload = {
      unit: variantUnit,
      unitValue: parseFloat(variantUnitValue) || 1,
      sku: variantSku.toUpperCase().trim(),
      mrp: Math.round(mrpVal * 100),
      sellingPrice: Math.round(sellingVal * 100),
      offerPrice: variantOfferPrice ? Math.round(offerVal * 100) : undefined,
      costPrice: Math.round(costVal * 100),
      primaryImage: variantPrimaryImage.trim() || undefined,
      isDefault: variantIsDefault,
      sortOrder: parseInt(variantSortOrder) || 0,
      minStock: parseInt(variantMinStock) || 0,
      reorderLevel: parseInt(variantReorderLevel) || 0,
    }

    if (editingVariant) {
      updateVariantMutation.mutate(
        { variantId: editingVariant.id, productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("Variant specification updated successfully")
            setVariantModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to update variant SKU")
          },
        }
      )
    } else {
      addVariantMutation.mutate(
        { productId: product.id, input: payload },
        {
          onSuccess: () => {
            toast.success("New variant SKU created successfully")
            setVariantModalOpen(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to create variant SKU")
          },
        }
      )
    }
  }

  // Duplicate Variant
  const handleDuplicateVariant = (v: ProductVariant) => {
    duplicateVariantMutation.mutate(
      { variantId: v.id, productId: product.id },
      {
        onSuccess: () => {
          toast.success("Variant duplicated successfully")
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to duplicate variant")
        },
      }
    )
  }

  // Archive Variant
  const handleDeleteVariant = (v: ProductVariant) => {
    if (confirm(`Are you sure you want to archive variant SKU: ${v.sku}?`)) {
      deleteVariantMutation.mutate(
        { variantId: v.id, productId: product.id },
        {
          onSuccess: () => {
            toast.success("Variant SKU archived successfully")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to archive variant")
          },
        }
      )
    }
  }

  // Permanently Delete Variant
  const handlePermanentlyDeleteVariant = (v: ProductVariant) => {
    if (confirm(`CRITICAL WARNING: Are you sure you want to PERMANENTLY delete variant SKU: ${v.sku}? This action CANNOT be undone and will erase all data for this SKU.`)) {
      deleteVariantMutation.mutate(
        { variantId: v.id, productId: product.id, permanent: true },
        {
          onSuccess: () => {
            toast.success("Variant SKU permanently deleted")
          },
          onError: (err: ApiErrorPayload) => {
            toast.error(err.message || "Failed to permanently delete variant")
          },
        }
      )
    }
  }

  // Restore Variant
  const handleRestoreVariant = (v: ProductVariant) => {
    updateVariantMutation.mutate(
      { variantId: v.id, productId: product.id, input: { isDeleted: false, status: VariantStatus.ACTIVE } },
      {
        onSuccess: () => {
          toast.success("Variant SKU restored successfully")
        },
        onError: (err: ApiErrorPayload) => {
          toast.error(err.message || "Failed to restore variant")
        },
      }
    )
  }

  // Auto SKU trigger when unit or value changes in modal
  const handleModalUnitChange = (unit: string, value: string) => {
    setVariantUnit(unit)
    setVariantUnitValue(value)
    const cleanName = product.name.toUpperCase().replace(/[^A-Z0-9]/g, "")
    const prefix = cleanName.slice(0, 6) || "SKU"
    let suffix = unit.toUpperCase()
    if (suffix === "LITRE") suffix = "L"
    const autoSku = `${prefix}-${value}${suffix}-${String((product.variants?.length || 0) + 1).padStart(4, "0")}`
    setVariantSku(autoSku)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/products")} className="cursor-pointer">
          <CaretLeftIcon className="size-5" />
        </Button>
        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{product.name}</h1>
            <Badge
              variant={
                product.status === ProductStatus.ACTIVE
                  ? "default"
                  : product.status === ProductStatus.DRAFT
                  ? "secondary"
                  : "destructive"
              }
              className="capitalize"
            >
              {product.status}
            </Badge>
            {productBadges.map((badge) => (
              <span
                key={badge.id}
                className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide shadow-sm"
                style={{
                  backgroundColor: badge.color,
                  color: badge.textColor,
                }}
              >
                {badge.name}
              </span>
            ))}
          </div>
          <span className="text-xs text-muted-foreground mt-0.5">
            Category: <span className="text-foreground font-semibold">{category?.name || "N/A"}</span> &bull; 
            Brand: <span className="text-foreground font-semibold">{brand?.name || "N/A"}</span>
          </span>
        </div>
      </div>

      {/* Detail Tabs menu bar */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabType)}>
        <TabsList
          variant="line"
          className="h-auto w-full flex-nowrap justify-start gap-0 overflow-x-auto rounded-none border-b border-zinc-200 bg-transparent p-0 dark:border-zinc-800"
        >
          {(["overview", "variants", "inventory", "activity", "faqs", "reviews", "settings"] as TabType[]).map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="h-auto flex-none rounded-none border-x-0 border-t-0 border-b-2 border-transparent px-4 py-2.5 text-xs font-bold capitalize whitespace-nowrap text-zinc-500 shadow-none transition-all hover:text-zinc-700 data-active:border-amber-500 data-active:bg-transparent data-active:font-extrabold data-active:text-amber-600 data-active:shadow-none dark:hover:text-zinc-300 dark:data-active:text-amber-400"
            >
              {tab}
              {tab === "variants" && ` (${displayedVariants.length})`}
              {tab === "faqs" && ` (${faqs?.length ?? 0})`}
              {tab === "reviews" && ` (${reviews?.length ?? 0})`}
            </TabsTrigger>
          ))}
        </TabsList>

      {/* Overview tab */}
      <TabsContent value="overview" className="mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">Catalog details</CardTitle>
                {!isEditingOverview && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingOverview(true)} className="cursor-pointer">
                    <PencilSimpleIcon className="mr-1.5 size-3.5" /> Edit Basic Details
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditingOverview ? (
                  <div className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-name" className="text-xs font-bold">Product Name</Label>
                      <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="edit-cat" className="text-xs font-bold">Category</Label>
                        <Select
                          value={editCategoryId}
                          onValueChange={(val) => setEditCategoryId(val ?? "")}
                          items={categoriesData?.nodes?.map((c: any) => ({ value: c.id, label: c.name })) ?? []}
                        >
                          <SelectTrigger id="edit-cat" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categoriesData?.nodes?.map((c: any) => (
                              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="edit-brand" className="text-xs font-bold">Brand</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 gap-1 px-1.5 text-xs text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-medium cursor-pointer"
                            onClick={() => setIsCreateBrandOpen(true)}
                            title="Create new brand"
                          >
                            <PlusIcon className="size-3.5" />
                            <span>Add Brand</span>
                          </Button>
                        </div>
                        <Select
                          value={editBrandId}
                          onValueChange={(val) => setEditBrandId(val ?? "")}
                          items={brandsData?.brands?.map((b: any) => ({ value: b.id, label: b.name })) ?? []}
                        >
                          <SelectTrigger id="edit-brand" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {brandsData?.brands?.map((b: any) => (
                              <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="edit-tax" className="text-xs font-bold">Tax Rate</Label>
                        <Select
                          value={editTaxId}
                          onValueChange={(val) => setEditTaxId(val ?? "")}
                          items={taxRatesData?.nodes?.map((t: any) => ({ value: t.id, label: `${t.name} (${t.igst}%)` })) ?? []}
                        >
                          <SelectTrigger id="edit-tax" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {taxRatesData?.nodes?.map((t: any) => (
                              <SelectItem key={t.id} value={t.id}>{t.name} ({t.igst}%)</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="edit-subcat" className="text-xs font-bold">Sub Category</Label>
                        <Select
                          value={editSubCategoryId || "none"}
                          onValueChange={(val) => setEditSubCategoryId(!val || val === "none" ? "" : val)}
                          items={[
                            { value: "none", label: "None" },
                            ...(categoriesData?.nodes
                              .filter((c: any) => c.parentId === editCategoryId && editCategoryId !== "")
                              .map((c: any) => ({ value: c.id, label: c.name })) ?? []),
                          ]}
                        >
                          <SelectTrigger id="edit-subcat" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {categoriesData?.nodes
                              .filter((c: any) => c.parentId === editCategoryId && editCategoryId !== "")
                              .map((c: any) => (
                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <ImageUploader
                          label="Primary Image"
                          value={editPrimaryImage}
                          onChange={(url) => setEditPrimaryImage(url)}
                          placeholder="Drop Primary Image here or click to upload"
                          onUploadStateChange={(isUploading) => setUploadsInProgress(prev => ({ ...prev, primary: isUploading }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Gallery Images</Label>
                        <ImageUploader
                          value=""
                          onChange={(url) => {
                            if (url) {
                              setEditGalleryImages([...editGalleryImages, url])
                            }
                          }}
                          placeholder="Drop Gallery Image here or click to upload"
                          onUploadStateChange={(isUploading) => setUploadsInProgress(prev => ({ ...prev, gallery: isUploading }))}
                        />
                        <div className="grid grid-cols-4 gap-2 mt-2">
                          {editGalleryImages.map((url, idx) => (
                            <div key={idx} className="relative group border rounded overflow-hidden h-12">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={url} alt="" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleRemoveEditGalleryUrl(idx)}
                                className="absolute top-0.5 right-0.5 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer hover:bg-red-700"
                              >
                                <TrashIcon className="size-2.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 dark:border-zinc-800">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold block">Requires FSSAI License?</Label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={editHasFssaiLicense ? "default" : "outline"}
                            onClick={() => setEditHasFssaiLicense(true)}
                            className={cn(
                              "w-20 font-bold transition-all cursor-pointer",
                              editHasFssaiLicense ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500" : ""
                            )}
                          >
                            Yes
                          </Button>
                          <Button
                            type="button"
                            variant={!editHasFssaiLicense ? "default" : "outline"}
                            onClick={() => {
                              setEditHasFssaiLicense(false)
                              setEditFssaiLicenseNo("")
                            }}
                            className={cn(
                              "w-20 font-bold transition-all cursor-pointer",
                              !editHasFssaiLicense ? "bg-zinc-600 hover:bg-zinc-700 text-white border-zinc-600" : ""
                            )}
                          >
                            No
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {editHasFssaiLicense && (
                          <div className="animate-in fade-in duration-200 space-y-1.5">
                            <Label htmlFor="edit-fssai" className="text-xs font-bold">FSSAI License No. (14-digit) *</Label>
                            <Input
                              id="edit-fssai"
                              value={editFssaiLicenseNo}
                              onChange={(e) => setEditFssaiLicenseNo(e.target.value)}
                              placeholder="Enter 14-digit FSSAI number"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 dark:border-zinc-800">
                      <div className="space-y-1.5">
                        <Label htmlFor="edit-foodtype" className="text-xs font-bold">Food Classification</Label>
                        <Select
                          value={editFoodType}
                          onValueChange={(val) => setEditFoodType((val ?? editFoodType) as FoodType)}
                          items={[
                            { value: FoodType.VEG, label: "Veg" },
                            { value: FoodType.NON_VEG, label: "Non-Veg" },
                            { value: FoodType.EGG, label: "Contains Egg" },
                            { value: FoodType.NOT_APPLICABLE, label: "N/A (General)" },
                          ]}
                        >
                          <SelectTrigger id="edit-foodtype" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={FoodType.VEG}>Veg</SelectItem>
                            <SelectItem value={FoodType.NON_VEG}>Non-Veg</SelectItem>
                            <SelectItem value={FoodType.EGG}>Contains Egg</SelectItem>
                            <SelectItem value={FoodType.NOT_APPLICABLE}>N/A (General)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 border-t pt-4 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="edit-returnable"
                          checked={editIsReturnable}
                          onCheckedChange={(checked) => setEditIsReturnable(checked === true)}
                        />
                        <Label htmlFor="edit-returnable" className="text-xs font-bold cursor-pointer select-none">Is Returnable?</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="edit-cancelable"
                          checked={editIsCancelable}
                          onCheckedChange={(checked) => setEditIsCancelable(checked === true)}
                        />
                        <Label htmlFor="edit-cancelable" className="text-xs font-bold cursor-pointer select-none">Is Cancelable?</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="edit-cod"
                          checked={editIsCodAllowed}
                          onCheckedChange={(checked) => setEditIsCodAllowed(checked === true)}
                        />
                        <Label htmlFor="edit-cod" className="text-xs font-bold cursor-pointer select-none">COD Allowed?</Label>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t pt-4 dark:border-zinc-800">
                      <Label className="text-xs font-bold">Product Badges</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 border rounded-lg bg-zinc-50 dark:bg-zinc-900/50">
                        {badgesData?.badges?.map((badge: any) => (
                          <label key={badge.id} className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
                            <Checkbox
                              checked={editBadgeIds.includes(badge.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setEditBadgeIds([...editBadgeIds, badge.id])
                                } else {
                                  setEditBadgeIds(editBadgeIds.filter((id) => id !== badge.id))
                                }
                              }}
                            />
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border"
                              style={{
                                backgroundColor: badge.bgColor,
                                borderColor: badge.borderColor,
                                color: badge.textColor,
                              }}
                            >
                              {badge.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t pt-4 dark:border-zinc-800">
                      <Label htmlFor="edit-desc" className="text-xs font-bold">Description</Label>
                      <Textarea id="edit-desc" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={4} />
                    </div>

                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => setIsEditingOverview(false)} className="cursor-pointer">Cancel</Button>
                      <Button size="sm" onClick={handleUpdateOverview} disabled={updateProductMutation.isPending || isImageUploading} className="cursor-pointer bg-amber-500 text-white">
                        {updateProductMutation.isPending && <CircleNotchIcon className="size-3 animate-spin mr-1" />}
                        Save Changes
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Product Name</Label>
                        <div className="text-sm font-semibold text-foreground">{product.name}</div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Availability Status</Label>
                        <div className="text-sm font-semibold text-foreground capitalize">{product.availability.replace("_", " ")}</div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Category</Label>
                        <div className="text-sm font-semibold text-foreground">{category?.name || "N/A"}</div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Sub Category</Label>
                        <div className="text-sm font-semibold text-foreground">{subCategory?.name || "None"}</div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Brand</Label>
                        <div className="text-sm font-semibold text-foreground">{brand?.name || "N/A"}</div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Tax Rate</Label>
                        <div className="text-sm font-semibold text-foreground">
                          {taxRatesData?.nodes?.find((t: any) => t.id === product.taxId)?.name || "N/A"}
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Food Classification</Label>
                        <div className="text-sm font-semibold text-foreground">
                          {product.foodType === FoodType.VEG && <span className="text-emerald-600 font-bold">Veg</span>}
                          {product.foodType === FoodType.NON_VEG && <span className="text-red-600 font-bold">Non-Veg</span>}
                          {product.foodType === FoodType.EGG && <span className="text-amber-600 font-bold">Egg</span>}
                          {(product.foodType === FoodType.NOT_APPLICABLE || !product.foodType) && <span className="text-zinc-500">N/A</span>}
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">FSSAI License No.</Label>
                        <div className="text-sm font-semibold text-foreground">{product.fssaiLicenseNo || "Not Required"}</div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Return Policy</Label>
                        <div className="text-sm font-semibold text-foreground">
                          {product.isReturnable ? <span className="text-emerald-600 font-semibold">Returnable</span> : <span className="text-red-500">Non-Returnable</span>}
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">Cancellation Policy</Label>
                        <div className="text-sm font-semibold text-foreground">
                          {product.isCancelable ? <span className="text-emerald-600 font-semibold">Cancelable</span> : <span className="text-red-500">Non-Cancelable</span>}
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground block mb-0.5">COD Status</Label>
                        <div className="text-sm font-semibold text-foreground">
                          {product.isCodAllowed ? <span className="text-emerald-600 font-semibold">COD Allowed</span> : <span className="text-red-500">COD Disabled</span>}
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <Label className="text-xs text-muted-foreground block mb-0.5">Product Description</Label>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
                        {product.description || "No description provided."}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: Media display */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500">Catalog Media</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center p-6">
                {product.primaryImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.primaryImage}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-lg border ring-1 ring-foreground/5 shadow-sm"
                  />
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center rounded-lg bg-muted text-muted-foreground border border-dashed">
                    <TagIcon className="size-10 stroke-1 mb-2" />
                    <span className="text-xs">No media configured</span>
                  </div>
                )}
                {product.galleryImages && product.galleryImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 mt-3 w-full">
                    {product.galleryImages.map((img, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className="aspect-square object-cover rounded-md border"
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* Variants tab */}
      <TabsContent value="variants" className="mt-6">
        <Card className="animate-in fade-in duration-200 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4 flex-wrap gap-2">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Variant SKU Sizing Matrix</CardTitle>
              <p className="text-[10px] text-muted-foreground">Define custom size parameters, cost rates, default SKU toggles, and images.</p>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2 mr-2">
                <input
                  type="checkbox"
                  id="show-archived-variants"
                  checked={showArchivedVariants}
                  onChange={(e) => setShowArchivedVariants(e.target.checked)}
                  className="rounded border-zinc-350 dark:border-zinc-700 text-amber-500 focus:ring-amber-500 cursor-pointer size-4"
                />
                <Label htmlFor="show-archived-variants" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                  Show Archived
                </Label>
              </div>
              <Button size="sm" onClick={() => handleOpenVariantModal()} className="cursor-pointer bg-amber-500 text-white">
                <PlusIcon className="mr-1.5 size-4" /> Create Variant SKU
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!product.variants || product.variants.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-xs">
                No SKU variants configured for this product master catalog.
              </div>
            ) : displayedVariants.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-xs">
                No active SKU variants configured.
                {(product.variants || []).some((v) => v.isDeleted) && !showArchivedVariants && (
                  <p className="mt-1 text-[10px] text-amber-500">
                    Note: There are archived variants. Check "Show Archived" to view or restore them.
                  </p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-zinc-50 dark:bg-zinc-900 font-semibold text-muted-foreground uppercase text-[10px] tracking-wider">
                      <TableHead className="p-4">SKU / Size Label</TableHead>
                      <TableHead className="p-4 text-right">Cost Price</TableHead>
                      <TableHead className="p-4 text-right">MRP</TableHead>
                      <TableHead className="p-4 text-right">Selling Price</TableHead>
                      <TableHead className="p-4 text-center">Default Status</TableHead>
                      <TableHead className="p-4 text-center">Display Order</TableHead>
                      <TableHead className="p-4 text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedVariants.map((v) => (
                      <TableRow key={v.id} className={v.isDeleted ? "opacity-60" : ""}>
                        <TableCell className="p-4 flex items-center gap-3">
                          {/* Fallback image check */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={v.primaryImage || product.primaryImage || ""}
                            alt=""
                            className="size-10 object-cover rounded border"
                          />
                          <div>
                            <span className="font-bold text-foreground block">
                              {getVariantLabel(v.unit, v.unitValue)}
                              {v.isDeleted && (
                                <Badge variant="destructive" className="ml-2 text-[9px] uppercase font-bold py-0 h-4 leading-none select-none">
                                  Archived
                                </Badge>
                              )}
                            </span>
                            <code className="text-[10px] text-muted-foreground font-mono">{v.sku}</code>
                          </div>
                        </TableCell>
                        <TableCell className="p-4 text-right font-mono text-zinc-500">₹{(v.costPrice / 100).toFixed(2)}</TableCell>
                        <TableCell className="p-4 text-right font-mono text-zinc-500">₹{(v.mrp / 100).toFixed(2)}</TableCell>
                        <TableCell className="p-4 text-right font-mono font-semibold text-emerald-600">₹{(v.sellingPrice / 100).toFixed(2)}</TableCell>
                        <TableCell className="p-4 text-center">
                          {v.isDeleted ? (
                            <Badge variant="destructive" className="text-[9px] uppercase font-bold py-0 h-4 leading-none select-none">
                              Archived
                            </Badge>
                          ) : v.isDefault ? (
                            <Badge variant="default" className="text-[9px] uppercase">Default</Badge>
                          ) : (
                            <span className="text-[10px] text-muted-foreground">Secondary</span>
                          )}
                        </TableCell>
                        <TableCell className="p-4 text-center font-mono text-muted-foreground">{v.sortOrder}</TableCell>
                        <TableCell className="p-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button variant="ghost" size="icon-sm" className="cursor-pointer">
                                  <DotsThreeIcon weight="bold" className="size-4" />
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end">
                              {!v.isDeleted ? (
                                <>
                                  <DropdownMenuItem onClick={() => handleOpenVariantModal(v)} className="cursor-pointer">
                                    <PencilSimpleIcon className="mr-2 size-4" />
                                    Edit Variant
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDuplicateVariant(v)} className="cursor-pointer">
                                    <CopyIcon className="mr-2 size-4" />
                                    Duplicate SKU
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDeleteVariant(v)} className="text-rose-600 cursor-pointer">
                                    <TrashIcon className="mr-2 size-4" />
                                    Archive Variant
                                  </DropdownMenuItem>
                                </>
                              ) : (
                                <>
                                  <DropdownMenuItem onClick={() => handleRestoreVariant(v)} className="text-emerald-600 cursor-pointer">
                                    <ClockIcon className="mr-2 size-4" />
                                    Restore Variant
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handlePermanentlyDeleteVariant(v)} className="text-rose-600 focus:text-rose-700 dark:text-rose-400 dark:focus:text-rose-300 focus:bg-rose-50 dark:focus:bg-rose-950/20 cursor-pointer">
                                    <TrashIcon className="mr-2 size-4" />
                                    Delete Permanently
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Inventory tab */}
      <TabsContent value="inventory" className="mt-6">
        <Card className="animate-in fade-in duration-200 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4 flex-wrap gap-2">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Inventory allocations</CardTitle>
              <p className="text-[10px] text-muted-foreground">Adjust stock levels or transfer units between digital stores and local shelf pools.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="show-archived-variants-inv"
                checked={showArchivedVariants}
                onChange={(e) => setShowArchivedVariants(e.target.checked)}
                className="rounded border-zinc-350 dark:border-zinc-700 text-amber-500 focus:ring-amber-500 cursor-pointer size-4"
              />
              <Label htmlFor="show-archived-variants-inv" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                Show Archived
              </Label>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!product.variants || product.variants.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-xs">
                No variants configured to assign inventory stock levels.
              </div>
            ) : displayedVariants.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-xs">
                No active variants configured to assign inventory stock levels.
                {(product.variants || []).some((v) => v.isDeleted) && !showArchivedVariants && (
                  <p className="mt-1 text-[10px] text-amber-500">
                    Note: There are archived variants. Check "Show Archived" to view them.
                  </p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-zinc-50 dark:bg-zinc-900 font-semibold text-muted-foreground uppercase text-[10px] tracking-wider">
                      <TableHead className="p-4">Variant Details</TableHead>
                      <TableHead className="p-4 text-center">App Stock</TableHead>
                      <TableHead className="p-4 text-center">Local Stock</TableHead>
                      <TableHead className="p-4 text-center">Reserved Stock</TableHead>
                      <TableHead className="p-4 text-center font-bold">Available Stock (Calculated)</TableHead>
                      <TableHead className="p-4 text-center">Thresholds (Min / Reorder)</TableHead>
                      <TableHead className="p-4 text-center">Inventory Adjustments</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="font-medium">
                    {displayedVariants.map((v) => {
                      const avStock = v.inventory?.availableStock ?? 0
                      const minStock = v.inventory?.minStock ?? 0
                      const reorder = v.inventory?.reorderLevel ?? 0
                      const isLowStock = avStock <= minStock

                      return (
                        <TableRow key={v.id} className={v.isDeleted ? "opacity-60" : ""}>
                          <TableCell className="p-4">
                            <span className="font-bold text-foreground block">
                              {getVariantLabel(v.unit, v.unitValue)}
                              {v.isDeleted && (
                                <Badge variant="destructive" className="ml-2 text-[9px] uppercase font-bold py-0 h-4 leading-none select-none">
                                  Archived
                                </Badge>
                              )}
                            </span>
                            <code className="text-[10px] font-mono text-muted-foreground">{v.sku}</code>
                          </TableCell>
                          <TableCell className="p-4 text-center font-mono">{v.inventory?.appStock ?? 0}</TableCell>
                          <TableCell className="p-4 text-center font-mono">{v.inventory?.localStock ?? 0}</TableCell>
                          <TableCell className="p-4 text-center font-mono text-zinc-500">{v.inventory?.reservedStock ?? 0}</TableCell>
                          <TableCell className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <Badge variant={isLowStock ? "destructive" : "secondary"} className="font-mono font-bold">
                                {avStock} Units
                              </Badge>
                              {isLowStock && (
                                <span className="inline-flex text-[9px] uppercase font-bold text-rose-500">Low Stock</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="p-4 text-center text-zinc-500 font-mono">
                            {minStock} Min / {reorder} Reorder
                          </TableCell>
                          <TableCell className="p-4 text-center">
                            <Button
                              size="sm"
                              className="text-[10px] h-7 px-2.5 cursor-pointer bg-amber-500 text-white"
                              onClick={() => router.push(`/products/inventory/${v.id}`)}
                            >
                              Manage Stock
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Activity Stock history tab */}
      <TabsContent value="activity" className="mt-6">
        <Card className="animate-in fade-in duration-200 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4 flex-wrap gap-2">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Variant Stock Ledger logs</CardTitle>
              <p className="text-[10px] text-muted-foreground">Chronological audit ledger log history for inventory allocations.</p>
            </div>
            {displayedVariants && displayedVariants.length > 0 && (
              <div className="flex items-center gap-2">
                <Label htmlFor="hist-var" className="text-xs font-bold shrink-0">Variant SKU:</Label>
                <Select
                  value={selectedVariantIdForHistory}
                  onValueChange={(val) => setSelectedVariantIdForHistory(val ?? "")}
                  items={displayedVariants.map((v) => ({ value: v.id, label: `${getVariantLabel(v.unit, v.unitValue)} (${v.sku})` }))}
                >
                  <SelectTrigger id="hist-var" className="h-9 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {displayedVariants.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {getVariantLabel(v.unit, v.unitValue)} ({v.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {isHistoryLoading ? (
              <div className="text-center p-12 text-muted-foreground animate-pulse text-xs">Loading ledger transaction list...</div>
            ) : !stockHistory || stockHistory.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground text-xs">
                No inventory ledger activity recorded for this variant SKU yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-zinc-50 dark:bg-zinc-900 font-semibold text-muted-foreground uppercase text-[10px] tracking-wider">
                      <TableHead className="p-4">Date Time</TableHead>
                      <TableHead className="p-4">Action Type</TableHead>
                      <TableHead className="p-4 text-center">Change Qty</TableHead>
                      <TableHead className="p-4 text-center">Ledger Balance (Prev &rarr; New)</TableHead>
                      <TableHead className="p-4">Remarks / Reason</TableHead>
                      <TableHead className="p-4">Actor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="font-mono">
                    {stockHistory.map((tx) => {
                      const isAddition = tx.qtyChanged > 0
                      return (
                        <TableRow key={tx.id}>
                          <TableCell className="p-4 text-zinc-500 font-sans">{new Date(tx.createdAt).toLocaleString()}</TableCell>
                          <TableCell className="p-4">
                            <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wide">
                              {tx.type}
                            </Badge>
                          </TableCell>
                          <TableCell className={`p-4 text-center font-bold ${isAddition ? "text-emerald-600" : "text-rose-500"}`}>
                            {isAddition ? "+" : ""}{tx.qtyChanged} Units
                          </TableCell>
                          <TableCell className="p-4 text-center text-zinc-600 dark:text-zinc-400">
                            {tx.previousStock} &rarr; {tx.newStock}
                          </TableCell>
                          <TableCell className="p-4 text-zinc-600 dark:text-zinc-400 font-sans italic">{tx.reason || tx.reference || "Manual Adjustment"}</TableCell>
                          <TableCell className="p-4 text-zinc-500 font-sans">{tx.createdBy}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* FAQs tab */}
      <TabsContent value="faqs" className="mt-6">
        <Card className="animate-in fade-in duration-200 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Product FAQs</CardTitle>
              <p className="text-[10px] text-muted-foreground">Manage frequently asked questions that display on customer detail screens.</p>
            </div>
            <Button size="sm" onClick={() => handleOpenFaqModal()} className="cursor-pointer bg-amber-500 text-white">
              <PlusIcon className="mr-1.5 size-4" /> Add FAQ
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            {isFaqsLoading ? (
              <div className="text-center p-6 text-muted-foreground text-xs animate-pulse">Loading FAQs...</div>
            ) : !faqs || faqs.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground text-xs">
                No FAQs added for this product yet. Click &quot;Add FAQ&quot; to define questions.
              </div>
            ) : (
              <div className="space-y-4">
                {[...(faqs || [])].sort((a, b) => a.sortOrder - b.sortOrder).map((faq) => (
                  <div key={faq._id} className="p-4 border rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 flex justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">Q: {faq.question}</span>
                        <Badge variant={faq.status === ProductFaqStatus.ACTIVE ? "default" : "outline"} className="text-[9px] uppercase px-1.5 h-4">
                          {faq.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">A: {faq.answer}</p>
                      <div className="text-[9px] text-zinc-400 font-mono">Display Order: {faq.sortOrder}</div>
                    </div>
                    <div className="flex gap-2 items-start shrink-0">
                      <Button variant="ghost" size="icon-sm" onClick={() => handleOpenFaqModal(faq)} className="cursor-pointer">
                        <PencilSimpleIcon className="size-4 text-zinc-500" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleDeleteFaq(faq._id)} className="cursor-pointer">
                        <TrashIcon className="size-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Reviews tab */}
      <TabsContent value="reviews" className="mt-6">
        <Card className="animate-in fade-in duration-200 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Customer Reviews & Ratings</CardTitle>
              <p className="text-[10px] text-muted-foreground">Approve, reject, or reply to customer testimonial feedback logs.</p>
            </div>
            <Button size="sm" onClick={() => handleOpenReviewModal()} className="cursor-pointer bg-amber-500 text-white">
              <PlusIcon className="mr-1.5 size-4" /> Add Review
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            {isReviewsLoading ? (
              <div className="text-center p-6 text-muted-foreground text-xs animate-pulse">Loading reviews...</div>
            ) : !reviews || reviews.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground text-xs">
                No reviews added for this product yet. Click &quot;Add Review&quot; to configure testimonials.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="p-4 border rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 space-y-3">
                    <div className="flex justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-foreground">{rev.customerName}</span>
                          <div className="flex text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <StarIcon key={i} weight="fill" className="size-3.5" />
                            ))}
                          </div>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-100 dark:border-emerald-900/50">
                              Verified Purchase
                            </span>
                          )}
                          <Badge
                            variant={
                              rev.status === ProductReviewStatus.APPROVED
                                ? "default"
                                : rev.status === ProductReviewStatus.PENDING
                                ? "secondary"
                                : "destructive"
                            }
                            className="text-[9px] uppercase px-1.5 h-4"
                          >
                            {rev.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground italic mt-1 leading-relaxed">
                          &ldquo;{rev.reviewText || "No comment content"}&rdquo;
                        </p>
                        {rev.reviewImages && rev.reviewImages.length > 0 && (
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            {rev.reviewImages.map((imgUrl, i) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img key={i} src={imgUrl} alt="" className="size-12 rounded object-cover border" />
                            ))}
                          </div>
                        )}
                        {rev.adminReply && (
                          <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 p-2.5 rounded-lg text-xs mt-2 pl-3">
                            <span className="font-bold text-amber-700 dark:text-amber-400 block mb-0.5">Admin Response:</span>
                            <span className="text-muted-foreground leading-relaxed">{rev.adminReply}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 items-start shrink-0">
                        <Button variant="ghost" size="icon-sm" onClick={() => handleOpenReviewModal(rev)} className="cursor-pointer">
                          <PencilSimpleIcon className="size-4 text-zinc-500" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => handleDeleteReview(rev._id)} className="cursor-pointer">
                          <TrashIcon className="size-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Settings tab */}
      <TabsContent value="settings" className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-200">
          {/* Settings Left side: Status, SEO, Tags */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-sans">Visibility & Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <Label className="text-xs font-bold block">Current State visibility</Label>
                    <span className="text-xs text-muted-foreground mt-0.5 block">
                      Toggle active status visible to the customer apps.
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={product.status === ProductStatus.DRAFT ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStatusUpdate(ProductStatus.DRAFT)}
                      className="cursor-pointer"
                    >
                      Draft
                    </Button>
                    <Button
                      variant={product.status === ProductStatus.ACTIVE ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStatusUpdate(ProductStatus.ACTIVE)}
                      className="cursor-pointer"
                    >
                      Active
                    </Button>
                    <Button
                      variant={product.status === ProductStatus.INACTIVE ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStatusUpdate(ProductStatus.INACTIVE)}
                      className="cursor-pointer"
                    >
                      Inactive
                    </Button>
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  <h3 className="text-xs font-bold text-amber-500 font-mono">SEO Configurations</h3>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="seo-slug" className="text-xs font-bold">Slug URL Path *</Label>
                      <Input id="seo-slug" value={seoSlug} onChange={(e) => setSeoSlug(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="seo-title" className="text-xs font-bold">Meta Title</Label>
                      <Input id="seo-title" value={seoMetaTitle} onChange={(e) => setSeoMetaTitle(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="seo-desc" className="text-xs font-bold">Meta Description</Label>
                      <Textarea id="seo-desc" value={seoMetaDescription} onChange={(e) => setSeoMetaDescription(e.target.value)} rows={3} />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t">
                  <h3 className="text-xs font-bold text-amber-500 font-mono">Catalog search tags</h3>
                  <div className="space-y-1.5">
                    <Label htmlFor="tagsInput" className="text-xs font-bold">Tags / Keywords (Comma-separated)</Label>
                    <Input id="tagsInput" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="organic, fresh, milk" />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t">
                  <Button onClick={handleSaveSettings} disabled={updateProductMutation.isPending} className="cursor-pointer bg-amber-500 text-white font-bold">
                    {updateProductMutation.isPending && <CircleNotchIcon className="size-3 animate-spin mr-1" />}
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Settings Right side: Archive Panel */}
          <div className="space-y-6">
            <Card className="border-red-200 dark:border-red-900 bg-red-50/10">
              <CardHeader>
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-rose-500">Danger Zone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {product.status === ProductStatus.ARCHIVED ? (
                  <>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-foreground block">Restore Product Master</span>
                        <p className="text-[11px] text-muted-foreground leading-normal">
                          This will restore the product and reset its status to Draft. The product and its variants will be visible in the catalog again.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full font-bold cursor-pointer border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                        onClick={handleRestoreProductClick}
                      >
                        Restore Product
                      </Button>
                    </div>

                    <div className="space-y-3 border-t pt-4">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-rose-600 block">Permanently Delete Product</span>
                        <p className="text-[11px] text-muted-foreground leading-normal">
                          Permanently delete this product from the database along with all variants and transaction ledger history records. **This cannot be undone.**
                        </p>
                      </div>
                      <Button
                        variant="destructive"
                        className="w-full font-bold cursor-pointer"
                        onClick={handlePermanentDeleteProductClick}
                      >
                        Permanently Delete
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-foreground block">Archive Product Master</span>
                      <p className="text-[11px] text-muted-foreground leading-normal">
                        This will soft-delete the product and archive all sizes and variants, hiding them permanently from delivery and customer apps.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      className="w-full font-bold cursor-pointer"
                      onClick={handleArchiveProductClick}
                    >
                      Archive Product
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>
      </Tabs>

      {/* Reusable Dialog: ReasonInputDialog for Product Archival */}
      <ReasonInputDialog
        open={archiveReasonOpen}
        onOpenChange={setArchiveReasonOpen}
        title="Archive Product Master?"
        description={`Confirming will soft-delete and archive "${product.name}" and all of its Associated SKUs. Please specify a reason code below.`}
        placeholder="e.g. Discontinued by supplier, Expiry date, low sales..."
        confirmLabel="Archive catalog item"
        onConfirm={handleArchiveConfirm}
        isLoading={deleteProductMutation.isPending}
      />

      {/* Reusable Dialog: StockOperationsDialog for Variant Adjust/Transfer */}
      {selectedVariantForOp && (
        <StockOperationsDialog
          open={stockOpOpen}
          onOpenChange={setStockOpOpen}
          mode={stockOpMode}
          variantName={getVariantLabel(selectedVariantForOp.unit, selectedVariantForOp.unitValue)}
          sku={selectedVariantForOp.sku}
          appStock={selectedVariantForOp.inventory?.appStock ?? 0}
          localStock={selectedVariantForOp.inventory?.localStock ?? 0}
          availableStock={selectedVariantForOp.inventory?.availableStock ?? 0}
          reservedStock={selectedVariantForOp.inventory?.reservedStock ?? 0}
          onConfirm={handleStockOpConfirm}
          isLoading={adjustStockMutation.isPending || transferStockMutation.isPending}
        />
      )}

      {/* Custom Variant Edit Modal */}
      <Dialog open={variantModalOpen} onOpenChange={setVariantModalOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] flex flex-col p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {editingVariant ? "Modify SKU Sizing Variant" : "Add SKU Sizing Variant"}
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4 my-2 py-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="var-unit" className="text-xs font-bold">Unit Type *</Label>
                <Select
                  value={variantUnit}
                  onValueChange={(val) => handleModalUnitChange(val ?? "", variantUnitValue)}
                  items={[
                    { value: "gm", label: "Grams (GM)" },
                    { value: "kg", label: "Kilograms (KG)" },
                    { value: "litre", label: "Litres (LITRE)" },
                    { value: "ml", label: "Millilitres (ML)" },
                    { value: "pcs", label: "Pieces (PCS)" },
                    { value: "dozen", label: "Dozen (DOZEN)" },
                    { value: "pack", label: "Pack (PACK)" },
                  ]}
                >
                  <SelectTrigger id="var-unit" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gm">Grams (GM)</SelectItem>
                    <SelectItem value="kg">Kilograms (KG)</SelectItem>
                    <SelectItem value="litre">Litres (LITRE)</SelectItem>
                    <SelectItem value="ml">Millilitres (ML)</SelectItem>
                    <SelectItem value="pcs">Pieces (PCS)</SelectItem>
                    <SelectItem value="dozen">Dozen (DOZEN)</SelectItem>
                    <SelectItem value="pack">Pack (PACK)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="var-value" className="text-xs font-bold">Unit Value *</Label>
                <Input
                  id="var-value"
                  type="number"
                  step="any"
                  value={variantUnitValue}
                  onChange={(e) => handleModalUnitChange(variantUnit, e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="var-sku" className="text-xs font-bold">SKU String *</Label>
              <Input
                id="var-sku"
                value={variantSku}
                onChange={(e) => setVariantSku(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="var-mrp" className="text-xs font-bold">MRP (₹) *</Label>
                <Input
                  id="var-mrp"
                  type="number"
                  step="any"
                  placeholder="0.00"
                  value={variantMrp}
                  onChange={(e) => setVariantMrp(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="var-price" className="text-xs font-bold">Selling Price (₹) *</Label>
                <Input
                  id="var-price"
                  type="number"
                  step="any"
                  placeholder="0.00"
                  value={variantSellingPrice}
                  onChange={(e) => setVariantSellingPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="var-offer" className="text-xs font-bold">Offer Price (₹)</Label>
                <Input
                  id="var-offer"
                  type="number"
                  step="any"
                  placeholder="0.00"
                  value={variantOfferPrice}
                  onChange={(e) => setVariantOfferPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="var-cost" className="text-xs font-bold">Cost Price (₹)</Label>
                <Input
                  id="var-cost"
                  type="number"
                  step="any"
                  placeholder="0.00"
                  value={variantCostPrice}
                  onChange={(e) => setVariantCostPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <ImageUploader
                label="Variant Image (Falls back to product if empty)"
                value={variantPrimaryImage}
                onChange={(url) => setVariantPrimaryImage(url)}
                placeholder="Drop Variant Image here or click to upload"
                onUploadStateChange={setVariantImageUploading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t pt-4 dark:border-zinc-800">
              <div className="space-y-1.5">
                <Label htmlFor="var-minstock" className="text-xs font-bold">Minimum Stock Alert Level</Label>
                <Input
                  id="var-minstock"
                  type="number"
                  value={variantMinStock}
                  onChange={(e) => setVariantMinStock(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="var-reorder" className="text-xs font-bold">Reorder Stock Level Threshold</Label>
                <Input
                  id="var-reorder"
                  type="number"
                  value={variantReorderLevel}
                  onChange={(e) => setVariantReorderLevel(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t pt-4 dark:border-zinc-800">
              <div className="space-y-1.5">
                <Label htmlFor="var-sort" className="text-xs font-bold">Sort Order</Label>
                <Input
                  id="var-sort"
                  type="number"
                  value={variantSortOrder}
                  onChange={(e) => setVariantSortOrder(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <Checkbox
                  id="var-default"
                  checked={variantIsDefault}
                  onCheckedChange={(checked) => setVariantIsDefault(checked === true)}
                />
                <Label htmlFor="var-default" className="text-xs font-bold cursor-pointer">Set as Default variant SKU</Label>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setVariantModalOpen(false)} className="cursor-pointer">Cancel</Button>
            <Button onClick={handleSaveVariant} disabled={addVariantMutation.isPending || updateVariantMutation.isPending || variantImageUploading} className="cursor-pointer bg-amber-500 text-white font-bold">
              {(addVariantMutation.isPending || updateVariantMutation.isPending) && (
                <CircleNotchIcon className="size-3 animate-spin mr-1" />
              )}
              Save SKU Specifications
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* FAQ modal form detail */}
      <Dialog open={faqModalOpen} onOpenChange={setFaqModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {editingFaq ? "Modify FAQ Entry" : "Create FAQ Entry"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="qText" className="text-xs font-bold">Question String *</Label>
              <Input
                id="qText"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="e.g. Is this product organic?"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="aText" className="text-xs font-bold">Answer Text *</Label>
              <Textarea
                id="aText"
                rows={3}
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Provide accurate specifications answer..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="sort" className="text-xs font-bold">Sort Order</Label>
                <Input
                  id="sort"
                  type="number"
                  value={faqSortOrder}
                  onChange={(e) => setFaqSortOrder(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="faqStatus" className="text-xs font-bold">Status</Label>
                <Select
                  value={faqStatus}
                  onValueChange={(val) => setFaqStatus((val ?? faqStatus) as ProductFaqStatus)}
                  items={[
                    { value: ProductFaqStatus.ACTIVE, label: "Active" },
                    { value: ProductFaqStatus.INACTIVE, label: "Inactive" },
                  ]}
                >
                  <SelectTrigger id="faqStatus" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ProductFaqStatus.ACTIVE}>Active</SelectItem>
                    <SelectItem value={ProductFaqStatus.INACTIVE}>Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setFaqModalOpen(false)} className="cursor-pointer">Cancel</Button>
            <Button onClick={handleSaveFaq} className="cursor-pointer bg-amber-500 text-white font-bold">Save FAQ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review details modal form */}
      <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {editingReview ? "Moderate & Reply to Review" : "Create Review Testimonial"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="customer" className="text-xs font-bold">Customer Name *</Label>
              <Input
                id="customer"
                value={reviewCustomerName}
                onChange={(e) => setReviewCustomerName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                disabled={!!editingReview} // keep client name locked for verification audit if moderating
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="rating" className="text-xs font-bold">Rating Stars (1-5)</Label>
                <Select
                  value={reviewRating}
                  onValueChange={(val) => setReviewRating(val ?? reviewRating)}
                  disabled={!!editingReview}
                  items={[
                    { value: "5", label: "5 Stars" },
                    { value: "4", label: "4 Stars" },
                    { value: "3", label: "3 Stars" },
                    { value: "2", label: "2 Stars" },
                    { value: "1", label: "1 Star" },
                  ]}
                >
                  <SelectTrigger id="rating" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Stars</SelectItem>
                    <SelectItem value="4">4 Stars</SelectItem>
                    <SelectItem value="3">3 Stars</SelectItem>
                    <SelectItem value="2">2 Stars</SelectItem>
                    <SelectItem value="1">1 Star</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="revStatus" className="text-xs font-bold">Approval Status</Label>
                <Select
                  value={reviewStatus}
                  onValueChange={(val) => setReviewStatus((val ?? reviewStatus) as ProductReviewStatus)}
                  items={[
                    { value: ProductReviewStatus.APPROVED, label: "Approved" },
                    { value: ProductReviewStatus.PENDING, label: "Pending" },
                    { value: ProductReviewStatus.REJECTED, label: "Rejected" },
                  ]}
                >
                  <SelectTrigger id="revStatus" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ProductReviewStatus.APPROVED}>Approved</SelectItem>
                    <SelectItem value={ProductReviewStatus.PENDING}>Pending</SelectItem>
                    <SelectItem value={ProductReviewStatus.REJECTED}>Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="rText" className="text-xs font-bold">Comment Feedback</Label>
              <Textarea
                id="rText"
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Describe user testimony feedback details..."
                disabled={!!editingReview}
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="is-verified"
                checked={reviewVerified}
                onCheckedChange={(checked) => setReviewVerified(checked === true)}
              />
              <Label htmlFor="is-verified" className="text-xs font-bold cursor-pointer">Verified Purchase Indicator</Label>
            </div>

            <div className="space-y-1.5 pt-2 border-t">
              <Label htmlFor="replyText" className="text-xs font-bold">Admin Response Reply</Label>
              <Textarea
                id="replyText"
                rows={3}
                value={reviewAdminReply}
                onChange={(e) => setReviewAdminReply(e.target.value)}
                placeholder="Write response reply back to customer app..."
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setReviewModalOpen(false)} className="cursor-pointer">Cancel</Button>
            <Button onClick={handleSaveReview} className="cursor-pointer bg-amber-500 text-white font-bold">Save Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BrandFormDialog
        open={isCreateBrandOpen}
        onOpenChange={setIsCreateBrandOpen}
        onSuccess={(createdBrand) => {
          setEditBrandId(createdBrand.id)
        }}
      />
    </div>
  )
}
