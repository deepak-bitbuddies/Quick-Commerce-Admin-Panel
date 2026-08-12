// CSV header aliases accepted while syncing variant stock/pricing from an
// exported spreadsheet — keeps `syncStockFromCsv` tolerant of the varying
// column names different POS/ERP exports use for the same field.
// Not `as const` — these are consulted via `.includes(header)` against an
// arbitrary parsed CSV header string, so each list stays a plain `string[]`
// rather than narrowing to a literal union.
export const CSV_HEADER_ALIASES: Record<string, string[]> = {
  SKU: ["sku", "skucode", "itemcode", "code"],
  APP_STOCK: ["appstock", "onlinestock"],
  LOCAL_STOCK: ["localstock", "storestock", "posstock", "stock", "quantity", "qty"],
  MRP: ["mrp", "price", "mrpprice"],
  SELLING_PRICE: ["sellingprice", "rate", "apprate", "ratea"],
  COST_PRICE: ["costprice", "cost", "purchaseprice"],
  UNIT: ["unit"],
}

// `reference` values written onto `StockTransaction` audit log rows so the
// origin of a stock mutation can be traced back to the operation that
// caused it.
export const StockTransactionReference = {
  INITIAL_CREATION: "INITIAL_CREATION",
  VARIANT_CREATION: "VARIANT_CREATION",
  PRODUCT_DUPLICATION: "PRODUCT_DUPLICATION",
  VARIANT_DUPLICATION: "VARIANT_DUPLICATION",
  FORM_UPDATE: "FORM_UPDATE",
  CSV_SYNC: "CSV_SYNC",
  STOCK_TRANSFER: "STOCK_TRANSFER",
  MANUAL_ADJUSTMENT: "MANUAL_ADJUSTMENT",
} as const

export type StockTransactionReference =
  (typeof StockTransactionReference)[keyof typeof StockTransactionReference]

// CSV-supplied MRP/selling/cost prices are expressed in rupees; the DB
// stores integer paise, so every CSV-sourced price is multiplied by this
// before being persisted.
export const RUPEES_TO_PAISE_MULTIPLIER = 100
