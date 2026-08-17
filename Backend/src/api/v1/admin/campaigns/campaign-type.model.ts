import { Schema, model, type Document } from "mongoose"

export interface ICampaignTypeDocument extends Document {
  name: string
  slug: string
  description?: string
  isSystem: boolean
  isActive: boolean
  sortOrder: number
  deletedAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

const CampaignTypeSchema = new Schema<ICampaignTypeDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true },
    isSystem: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null, index: true },
  },
  {
    timestamps: true,
  },
)

export const CampaignTypeModel = model<ICampaignTypeDocument>("CampaignType", CampaignTypeSchema)
