import { z } from "zod"

import { StockPool } from "../enums/stock-pool"
import { StockTransactionType } from "../enums/stock-transaction-type"
import { StockTransferDirection } from "../enums/stock-transfer-direction"

export const adjustStockSchema = z.object({
  qtyChanged: z.coerce
    .number()
    .int("Quantity must be an integer")
    .refine((val) => val > 0, "Stock change quantity must be positive"),
  type: z.nativeEnum(StockTransactionType),
  poolAffected: z.nativeEnum(StockPool),
  reason: z.string().max(500).optional(),
})

export type AdjustStockValues = z.infer<typeof adjustStockSchema>

export const transferStockSchema = z.object({
  qty: z.coerce.number().int().positive("Transfer quantity must be positive"),
  direction: z.nativeEnum(StockTransferDirection),
  reason: z.string().max(200).optional(),
})

export type TransferStockValues = z.infer<typeof transferStockSchema>
