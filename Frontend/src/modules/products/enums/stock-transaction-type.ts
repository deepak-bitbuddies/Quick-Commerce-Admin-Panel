/**
 * Mirrors `Backend/src/api/v1/admin/products/enums.ts`'s
 * `StockTransactionType` exactly.
 */
export enum StockTransactionType {
  INITIAL_STOCK = "INITIAL_STOCK",
  PURCHASE = "PURCHASE",
  RETURN = "RETURN",
  DAMAGE = "DAMAGE",
  EXPIRY = "EXPIRY",
  TRANSFER = "TRANSFER",
  MANUAL_ADJUSTMENT = "MANUAL_ADJUSTMENT",
  APP_SALE = "APP_SALE",
  LOCAL_SALE = "LOCAL_SALE",
  ORDER_CANCELLATION = "ORDER_CANCELLATION",
}
