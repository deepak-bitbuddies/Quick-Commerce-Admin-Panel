"use client"

import React from "react"
import { Controller, useFormContext } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { CampaignFormValues } from "../schema/campaign-schema"

export function CampaignThemeEditor() {
  const { control } = useFormContext<CampaignFormValues>()

  return (
    <div className="space-y-4 rounded-lg border p-4 bg-zinc-50 dark:bg-zinc-900/50">
      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
        Dynamic Theme & Appearance Configurator
      </h3>
      <p className="text-xs text-muted-foreground">
        Configure brand colors, text colors, gradients, and animation presets. Frontend UI components dynamically adapt to these settings.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          name="theme.primaryColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Primary Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#F59E0B"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#F59E0B" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />

        <Controller
          name="theme.secondaryColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Secondary Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#D97706"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#D97706" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />

        <Controller
          name="theme.backgroundColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Background Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#FFFBEB"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#FFFBEB" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />

        <Controller
          name="theme.textColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Text Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#1F2937"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#1F2937" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />

        <Controller
          name="theme.buttonColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Button Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#F59E0B"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#F59E0B" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />

        <Controller
          name="theme.buttonTextColor"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Button Text Color</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={field.value || "#FFFFFF"}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="size-8 rounded cursor-pointer border p-0.5"
                />
                <Input {...field} placeholder="#FFFFFF" className="font-mono text-xs" />
              </div>
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <Controller
          name="theme.borderRadius"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel className="text-xs font-semibold">Border Radius</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select radius" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0rem">Square (0px)</SelectItem>
                  <SelectItem value="0.375rem">Rounded (6px)</SelectItem>
                  <SelectItem value="0.5rem">Medium (8px)</SelectItem>
                  <SelectItem value="0.75rem">Large (12px)</SelectItem>
                  <SelectItem value="1rem">XL (16px)</SelectItem>
                  <SelectItem value="9999px">Pill / Full</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          name="theme.animationsEnabled"
          control={control}
          render={({ field }) => (
            <Field className="flex items-center justify-between pt-5">
              <div>
                <FieldLabel className="text-xs font-semibold">Animations Enabled</FieldLabel>
                <p className="text-[11px] text-muted-foreground">Pulse & shimmer banner effects</p>
              </div>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </Field>
          )}
        />
      </div>
    </div>
  )
}
