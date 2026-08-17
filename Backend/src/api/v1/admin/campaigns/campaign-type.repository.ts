import { Types } from "mongoose"
import { CampaignTypeModel, type ICampaignTypeDocument } from "./campaign-type.model.js"

const DEFAULT_TYPES = [
  { name: "Festival Sale", slug: "festival-sale", description: "Diwali, Holi, Christmas & Major Festivals", isSystem: true, sortOrder: 1 },
  { name: "Flash Sale", slug: "flash-sale", description: "Time-limited mega discount blitz", isSystem: true, sortOrder: 2 },
  { name: "Weekend Offer", slug: "weekend-offer", description: "Special Saturday & Sunday deals", isSystem: true, sortOrder: 3 },
  { name: "Seasonal Sale", slug: "seasonal-sale", description: "Summer, Winter & Monsoon specials", isSystem: true, sortOrder: 4 },
  { name: "Clearance Sale", slug: "clearance-sale", description: "Excess stock clearance", isSystem: true, sortOrder: 5 },
  { name: "New Customer Offer", slug: "new-customer-offer", description: "First time purchase bonuses", isSystem: true, sortOrder: 6 },
  { name: "General Promotion", slug: "general-promotion", description: "Everyday storewide promotions", isSystem: true, sortOrder: 7 },
]

export async function ensureDefaultCampaignTypes(): Promise<void> {
  const count = await CampaignTypeModel.countDocuments()
  if (count === 0) {
    await CampaignTypeModel.insertMany(DEFAULT_TYPES)
  }
}

export async function findAllCampaignTypes(includeDeleted = false): Promise<ICampaignTypeDocument[]> {
  await ensureDefaultCampaignTypes()
  const filter = includeDeleted ? { deletedAt: { $ne: null } } : { deletedAt: null }
  return await CampaignTypeModel.find(filter).sort({ sortOrder: 1, createdAt: 1 })
}

export async function findCampaignTypeById(id: string): Promise<ICampaignTypeDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignTypeModel.findById(id)
}

export async function findCampaignTypeBySlug(slug: string): Promise<ICampaignTypeDocument | null> {
  return await CampaignTypeModel.findOne({ slug })
}

export async function createCampaignTypeRecord(
  data: Partial<ICampaignTypeDocument>,
): Promise<ICampaignTypeDocument> {
  const doc = new CampaignTypeModel(data)
  return await doc.save()
}

export async function updateCampaignTypeRecord(
  id: string,
  data: Partial<ICampaignTypeDocument>,
): Promise<ICampaignTypeDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignTypeModel.findByIdAndUpdate(id, data, { new: true })
}

export async function softDeleteCampaignTypeRecord(id: string): Promise<ICampaignTypeDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignTypeModel.findByIdAndUpdate(
    id,
    { $set: { deletedAt: new Date(), isActive: false } },
    { new: true },
  )
}

export async function restoreCampaignTypeRecord(id: string): Promise<ICampaignTypeDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignTypeModel.findByIdAndUpdate(
    id,
    { $set: { deletedAt: null, isActive: true } },
    { new: true },
  )
}

export async function permanentlyDeleteCampaignTypeRecord(id: string): Promise<boolean> {
  if (!Types.ObjectId.isValid(id)) return false
  const res = await CampaignTypeModel.deleteOne({ _id: id })
  return res.deletedCount > 0
}

export async function deleteCampaignTypeRecord(id: string): Promise<ICampaignTypeDocument | null> {
  return await softDeleteCampaignTypeRecord(id)
}
