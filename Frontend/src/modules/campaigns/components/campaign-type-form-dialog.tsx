"use client"

import React, { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { CircleNotchIcon, TagIcon, NotePencilIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import {
  useCreateCampaignTypeMutation,
  useUpdateCampaignTypeMutation,
} from "../hooks/use-campaign-types"
import type { CampaignTypeItem } from "../api/campaign-types-api"
import {
  campaignTypeFormSchema,
  type CampaignTypeFormInput,
} from "../schema/campaign-type-schema"
import type { ApiErrorPayload } from "@/lib/axios"

const CAMPAIGN_TYPE_FORM_ID = "campaign-type-form"

interface CampaignTypeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaignType?: CampaignTypeItem
  onSuccess?: (type: CampaignTypeItem) => void
}

function defaultValuesFor(campaignType?: CampaignTypeItem): CampaignTypeFormInput {
  return {
    name: campaignType?.name ?? "",
    description: campaignType?.description ?? "",
  }
}

export function CampaignTypeFormDialog({
  open,
  onOpenChange,
  campaignType,
  onSuccess,
}: CampaignTypeFormDialogProps) {
  const isEditMode = Boolean(campaignType)

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CampaignTypeFormInput>({
    resolver: zodResolver(campaignTypeFormSchema),
    defaultValues: defaultValuesFor(campaignType),
  })

  useEffect(() => {
    if (open) {
      reset(defaultValuesFor(campaignType))
    }
  }, [open, campaignType, reset])

  const createMutation = useCreateCampaignTypeMutation()
  const updateMutation = useUpdateCampaignTypeMutation()
  const isPending = isEditMode ? updateMutation.isPending : createMutation.isPending

  const onSubmit = handleSubmit((values) => {
    if (isEditMode && campaignType) {
      updateMutation.mutate(
        { id: campaignType.id, input: values },
        {
          onSuccess: (updated) => {
            toast.success("Campaign Type Updated", {
              description: `Updated '${updated.name}' successfully.`,
            })
            onSuccess?.(updated)
            onOpenChange(false)
          },
          onError: (err: ApiErrorPayload) => {
            toast.error("Failed to update campaign type", { description: err.message })
          },
        },
      )
      return
    }

    createMutation.mutate(values, {
      onSuccess: (created) => {
        toast.success("Campaign Type Created", {
          description: `Created '${created.name}' successfully.`,
        })
        onSuccess?.(created)
        onOpenChange(false)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to create campaign type", { description: err.message })
      },
    })
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting || isPending) return
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Campaign Type" : "Create Campaign Type"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update details of this campaign category."
              : "Add a new campaign type to categorize store offers and promotions."}
          </DialogDescription>
        </DialogHeader>

        <form id={CAMPAIGN_TYPE_FORM_ID} onSubmit={onSubmit} noValidate>
          <FieldSet>
            <FieldGroup>
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      <TagIcon className="size-4" />
                      Type Name *
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      placeholder="e.g. IPL Festival Special, Payday Offer"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[{ message: fieldState.error?.message }]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      <NotePencilIcon className="size-4" />
                      Description (Optional)
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id={field.name}
                      placeholder="Short description for admin reference..."
                      rows={3}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[{ message: fieldState.error?.message }]} />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </FieldSet>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting || isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" form={CAMPAIGN_TYPE_FORM_ID} disabled={isSubmitting || isPending}>
            {isPending && <CircleNotchIcon className="size-4 animate-spin mr-1.5" />}
            {isPending ? "Saving..." : isEditMode ? "Save Changes" : "Create Campaign Type"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
