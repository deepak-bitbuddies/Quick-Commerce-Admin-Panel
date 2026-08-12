import { z } from "zod"

/**
 * SGST/CGST/IGST/Cess are entered as text in `type="number"` inputs (DOM
 * number inputs are strings from React's point of view) and coerced to a
 * validated `number` on submit. The explicit `<string>` type argument to
 * `z.coerce.number` pins the schema's *input* type to `string` — Zod v4's
 * bare `z.coerce.number()` otherwise types its input as `unknown`, which is
 * what previously forced the `zodResolver(...) as any` cast in
 * `tax-rate-dialog.tsx`. Mirrors the input/output-split pattern
 * `brand-form.tsx` uses for its string fields (see `../../brands/schema/brand-schema.ts`).
 */
function percentageField(label: string) {
  return z.coerce
    .number<string>()
    .nonnegative(`${label} must be 0 or positive`)
    .max(100, `${label} cannot exceed 100`)
}

export const taxRateFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  sgst: percentageField("SGST"),
  cgst: percentageField("CGST"),
  igst: percentageField("IGST"),
  cess: percentageField("Cess").default(0),
  description: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
})

export type TaxRateFormInput = z.input<typeof taxRateFormSchema>
export type TaxRateFormOutput = z.output<typeof taxRateFormSchema>
