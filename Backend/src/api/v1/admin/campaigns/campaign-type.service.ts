import { ConflictError, NotFoundError } from "../../../../shared/errors/index.js"
import {
  findAllCampaignTypes,
  findCampaignTypeById,
  findCampaignTypeBySlug,
  createCampaignTypeRecord,
  updateCampaignTypeRecord,
  softDeleteCampaignTypeRecord,
  restoreCampaignTypeRecord,
  permanentlyDeleteCampaignTypeRecord,
} from "./campaign-type.repository.js"
import type {
  CampaignTypeResponseDto,
  CreateCampaignTypeDto,
  UpdateCampaignTypeDto,
} from "./campaign-type.dto.js"
import type { ICampaignTypeDocument } from "./campaign-type.model.js"

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function mapToDto(doc: ICampaignTypeDocument): CampaignTypeResponseDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    isSystem: doc.isSystem,
    isActive: doc.isActive,
    sortOrder: doc.sortOrder,
    isDeleted: Boolean(doc.deletedAt),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }
}

export async function getAllCampaignTypes(includeDeleted = false): Promise<CampaignTypeResponseDto[]> {
  const docs = await findAllCampaignTypes(includeDeleted)
  return docs.map(mapToDto)
}

export async function createCampaignType(
  dto: CreateCampaignTypeDto,
): Promise<CampaignTypeResponseDto> {
  const slug = generateSlug(dto.name)
  const existing = await findCampaignTypeBySlug(slug)
  if (existing) {
    throw new ConflictError(`Campaign type '${dto.name}' already exists`)
  }

  const doc = await createCampaignTypeRecord({
    name: dto.name.trim(),
    slug,
    description: dto.description?.trim(),
    isSystem: false,
    isActive: true,
    sortOrder: dto.sortOrder ?? 0,
  })

  return mapToDto(doc)
}

export async function updateCampaignType(
  id: string,
  dto: UpdateCampaignTypeDto,
): Promise<CampaignTypeResponseDto> {
  const existing = await findCampaignTypeById(id)
  if (!existing) {
    throw new NotFoundError("Campaign type not found")
  }

  let slug = existing.slug
  if (dto.name && dto.name !== existing.name) {
    slug = generateSlug(dto.name)
    const match = await findCampaignTypeBySlug(slug)
    if (match && match._id.toString() !== id) {
      throw new ConflictError(`Campaign type '${dto.name}' already exists`)
    }
  }

  const updated = await updateCampaignTypeRecord(id, {
    ...(dto.name && { name: dto.name.trim(), slug }),
    ...(dto.description !== undefined && { description: dto.description?.trim() }),
    ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
  })

  if (!updated) {
    throw new NotFoundError("Campaign type update failed")
  }

  return mapToDto(updated)
}

export async function deleteCampaignType(id: string): Promise<CampaignTypeResponseDto> {
  const existing = await findCampaignTypeById(id)
  if (!existing) {
    throw new NotFoundError("Campaign type not found")
  }

  const deleted = await softDeleteCampaignTypeRecord(id)
  if (!deleted) {
    throw new NotFoundError("Campaign type archiving failed")
  }

  return mapToDto(deleted)
}

export async function restoreCampaignType(id: string): Promise<CampaignTypeResponseDto> {
  const existing = await findCampaignTypeById(id)
  if (!existing) {
    throw new NotFoundError("Campaign type not found")
  }

  const restored = await restoreCampaignTypeRecord(id)
  if (!restored) {
    throw new NotFoundError("Campaign type restoration failed")
  }

  return mapToDto(restored)
}

export async function permanentlyDeleteCampaignType(id: string): Promise<boolean> {
  const existing = await findCampaignTypeById(id)
  if (!existing) {
    throw new NotFoundError("Campaign type not found")
  }

  return await permanentlyDeleteCampaignTypeRecord(id)
}
