/**
 * Mirrors `Backend/src/api/v1/admin/products/enums.ts`'s `ProductStatus`
 * exactly — these string values are sent to and received from the wire, so
 * they must stay byte-identical to the backend's.
 */
export enum ProductStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  INACTIVE = "inactive",
  ARCHIVED = "archived",
  // Kept for backend compatibility — see the backend enum's own comment.
  OUT_OF_STOCK = "out_of_stock",
}
