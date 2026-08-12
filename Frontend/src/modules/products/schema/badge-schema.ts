import { z } from "zod"

import { BadgeStatus } from "../enums/badge-status"

export const badgeFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name cannot exceed 50 characters"),
  color: z.string().min(3, "Color is required").regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color code"),
  textColor: z.string().min(3, "Text color is required").regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color code"),
  // The dialog's status select only ever offers Active/Inactive (Deleted is
  // a soft-delete state, not a user-selectable form value) — matches the
  // original inline `z.enum(["active", "inactive"])`.
  status: z.enum([BadgeStatus.ACTIVE, BadgeStatus.INACTIVE]).optional(),
})

export type BadgeFormValues = z.infer<typeof badgeFormSchema>
