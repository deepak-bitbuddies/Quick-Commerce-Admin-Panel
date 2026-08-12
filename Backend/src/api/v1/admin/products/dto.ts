import type {
  ProductStatus,
  VariantStatus,
  ProductType,
  VariantUnit,
  StockTransactionType,
  ProductAvailability,
  StockPool,
  FoodType,
  ProductFaqStatus,
  ProductReviewStatus,
} from "./enums.js"

export interface VariantInventoryDto {
  availableStock: number
  appStock: number
  localStock: number
  minStock: number
  reorderLevel: number
  reservedStock: number
}

export interface CreateVariantDto {
  name?: string // generated if omitted
  unit: VariantUnit
  unitValue: number
  sku?: string // auto-generated if omitted
  mrp: number // in Paise
  sellingPrice: number // in Paise
  offerPrice?: number | null // in Paise, optional
  costPrice: number // in Paise
  primaryImage?: string
  galleryImages?: string[]
  appStock?: number
  localStock?: number
  minStock?: number
  reorderLevel?: number
  reservedStock?: number
  sortOrder?: number
  isDefault?: boolean
  availability?: ProductAvailability
  status?: VariantStatus
}

export interface ProductSeoDto {
  metaTitle?: string
  metaDescription?: string
  slug: string
  keywords?: string[]
}

export interface CreateProductDto {
  productType: ProductType
  name: string
  description?: string
  categoryId: string
  subCategoryId?: string
  brandId: string
  taxId: string
  badgeIds?: string[]
  primaryImage?: string
  galleryImages?: string[]
  tags?: string[]
  seo: ProductSeoDto
  sortOrder?: number
  availability?: ProductAvailability
  status?: ProductStatus
  variants?: CreateVariantDto[]
  fssaiLicenseNo?: string
  foodType?: FoodType
  isReturnable?: boolean
  isCancelable?: boolean
  isCodAllowed?: boolean
}

export interface UpdateProductDto {
  name?: string
  description?: string | null
  categoryId?: string
  subCategoryId?: string | null
  brandId?: string
  taxId?: string
  badgeIds?: string[]
  primaryImage?: string | null
  galleryImages?: string[]
  tags?: string[]
  seo?: Partial<ProductSeoDto>
  sortOrder?: number
  availability?: ProductAvailability
  status?: ProductStatus
  fssaiLicenseNo?: string | null
  foodType?: FoodType
  isReturnable?: boolean
  isCancelable?: boolean
  isCodAllowed?: boolean
}

export interface UpdateVariantDto {
  name?: string
  unit?: VariantUnit
  unitValue?: number
  sku?: string
  mrp?: number
  sellingPrice?: number
  offerPrice?: number | null
  costPrice?: number
  primaryImage?: string | null
  galleryImages?: string[]
  appStock?: number
  localStock?: number
  minStock?: number
  reorderLevel?: number
  reservedStock?: number
  sortOrder?: number
  isDefault?: boolean
  availability?: ProductAvailability
  status?: VariantStatus
  isDeleted?: boolean
}

export interface ProductListFilterDto {
  page?: number
  limit?: number
  categoryId?: string
  subCategoryId?: string
  brandId?: string
  status?: string
  availability?: string
  search?: string
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface VariantResponseDto {
  id: string
  productId: string
  name: string
  unit: VariantUnit
  unitValue: number
  sku: string
  mrp: number
  sellingPrice: number
  offerPrice?: number
  costPrice: number
  primaryImage?: string
  galleryImages: string[]
  inventory: VariantInventoryDto
  sortOrder: number
  isDefault: boolean
  availability: ProductAvailability
  status: VariantStatus
  isDeleted?: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string
  updatedBy: string
}

export interface ProductResponseDto {
  id: string
  productType: ProductType
  name: string
  description?: string
  categoryId: string
  subCategoryId?: string
  brandId: string
  taxId: string
  badgeIds: string[]
  primaryImage?: string
  galleryImages: string[]
  tags: string[]
  seo: ProductSeoDto
  sortOrder: number
  availability: ProductAvailability
  status: ProductStatus
  variants?: VariantResponseDto[]
  createdAt: Date
  updatedAt: Date
  createdBy: string
  updatedBy: string
  fssaiLicenseNo?: string
  foodType?: FoodType
  isReturnable?: boolean
  isCancelable?: boolean
  isCodAllowed?: boolean
}

export interface AdjustStockDto {
  qtyChanged: number
  type: StockTransactionType
  poolAffected: StockPool
  reason?: string
  reference?: string
}

export interface TransferStockDto {
  qty: number
  reason?: string
  reference?: string
}

export interface StockTransactionResponseDto {
  id: string
  variantId: string
  type: StockTransactionType
  qtyChanged: number
  previousStock: number
  newStock: number
  reason?: string
  reference?: string
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductsStatsDto {
  totalProducts: number
  activeProducts: number
  inactiveProducts: number
  draftProducts: number
  outOfStock: number
  lowStock: number
  archivedProducts: number
}

// --- Product FAQ DTOs ---

export interface CreateFaqDto {
  question: string
  answer: string
  sortOrder?: number
  status?: ProductFaqStatus
}

export interface UpdateFaqDto {
  question?: string
  answer?: string
  sortOrder?: number
  status?: ProductFaqStatus
}

export interface FaqResponseDto {
  id: string
  productId: string
  productName?: string
  question: string
  answer: string
  sortOrder: number
  status: ProductFaqStatus
  createdAt: Date
  updatedAt: Date
  createdBy: string
  updatedBy: string
}

// --- Product Review DTOs ---

export interface CreateReviewDto {
  customerName: string
  rating: number
  reviewText?: string
  reviewImages?: string[]
  adminReply?: string
  isVerifiedPurchase?: boolean
  status?: ProductReviewStatus
}

export interface UpdateReviewDto {
  customerName?: string
  rating?: number
  reviewText?: string
  reviewImages?: string[]
  adminReply?: string
  isVerifiedPurchase?: boolean
  status?: ProductReviewStatus
}

export interface ReviewResponseDto {
  id: string
  productId: string
  productName?: string
  customerName: string
  rating: number
  reviewText: string
  reviewImages: string[]
  adminReply?: string
  isVerifiedPurchase: boolean
  status: ProductReviewStatus
  createdAt: Date
  updatedAt: Date
  createdBy: string
  updatedBy: string
}
