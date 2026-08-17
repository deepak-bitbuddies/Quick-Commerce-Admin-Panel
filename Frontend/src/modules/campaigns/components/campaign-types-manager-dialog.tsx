"use client"

import React, { useState } from "react"
import { toast } from "sonner"
import { PlusIcon, PencilIcon, TrashIcon, CircleNotchIcon, CheckIcon, XIcon, GearIcon } from "@phosphor-icons/react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  useCampaignTypesQuery,
  useCreateCampaignTypeMutation,
  useUpdateCampaignTypeMutation,
  useDeleteCampaignTypeMutation,
} from "../hooks/use-campaign-types"
import type { CampaignTypeItem } from "../api/campaign-types-api"
import type { ApiErrorPayload } from "@/lib/axios"

interface CampaignTypesManagerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectType?: (typeName: string) => void
}

export function CampaignTypesManagerDialog({
  open,
  onOpenChange,
  onSelectType,
}: CampaignTypesManagerDialogProps) {
  const { data: types = [], isLoading } = useCampaignTypesQuery()
  const createMutation = useCreateCampaignTypeMutation()
  const updateMutation = useUpdateCampaignTypeMutation()
  const deleteMutation = useDeleteCampaignTypeMutation()

  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const resetForm = () => {
    setName("")
    setDescription("")
    setIsAdding(false)
    setEditingId(null)
  }

  const handleStartAdd = () => {
    resetForm()
    setIsAdding(true)
  }

  const handleStartEdit = (type: CampaignTypeItem) => {
    resetForm()
    setEditingId(type.id)
    setName(type.name)
    setDescription(type.description || "")
  }

  const handleSaveCreate = () => {
    if (!name.trim()) {
      toast.error("Name is required")
      return
    }

    createMutation.mutate(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: (created) => {
          toast.success("Campaign Type Created", {
            description: `Added '${created.name}' to campaign type master list.`,
          })
          if (onSelectType) onSelectType(created.name)
          resetForm()
        },
        onError: (err: ApiErrorPayload) => {
          toast.error("Failed to create type", { description: err.message })
        },
      },
    )
  }

  const handleSaveUpdate = (id: string) => {
    if (!name.trim()) {
      toast.error("Name is required")
      return
    }

    updateMutation.mutate(
      { id, input: { name: name.trim(), description: description.trim() || undefined } },
      {
        onSuccess: (updated) => {
          toast.success("Campaign Type Updated", {
            description: `Updated '${updated.name}'.`,
          })
          resetForm()
        },
        onError: (err: ApiErrorPayload) => {
          toast.error("Failed to update type", { description: err.message })
        },
      },
    )
  }

  const handleDelete = (type: CampaignTypeItem) => {
    if (type.isSystem) {
      toast.error("Cannot Delete System Type", {
        description: "Built-in system campaign types cannot be deleted.",
      })
      return
    }

    deleteMutation.mutate(type.id, {
      onSuccess: (deleted) => {
        toast.success("Campaign Type Deleted", {
          description: `'${deleted.name}' removed.`,
        })
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to delete type", { description: err.message })
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <GearIcon className="size-5 text-primary" /> Manage Campaign Types Master
            </DialogTitle>
            {!isAdding && !editingId && (
              <Button size="sm" onClick={handleStartAdd} className="h-8 text-xs cursor-pointer">
                <PlusIcon className="size-3.5 mr-1" /> Add Type
              </Button>
            )}
          </div>
          <DialogDescription className="text-xs">
            Create, edit, or delete custom campaign categories for your marketing engine.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* ADD INLINE FORM */}
          {isAdding && (
            <div className="p-3 border rounded-lg bg-muted/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Add New Campaign Type</span>
                <Button variant="ghost" size="sm" onClick={resetForm} className="h-6 w-6 p-0 cursor-pointer">
                  <XIcon className="size-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Type Name (e.g. IPL Offer)"
                  className="text-xs h-8"
                />
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short Description (Optional)"
                  className="text-xs h-8"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={resetForm} className="h-7 text-xs cursor-pointer">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveCreate}
                  disabled={createMutation.isPending}
                  className="h-7 text-xs cursor-pointer"
                >
                  {createMutation.isPending ? (
                    <CircleNotchIcon className="size-3 animate-spin mr-1" />
                  ) : (
                    <CheckIcon className="size-3 mr-1" />
                  )}
                  Save Type
                </Button>
              </div>
            </div>
          )}

          {/* LIST TYPES TABLE */}
          <div className="border rounded-lg max-h-72 overflow-y-auto divide-y divide-border">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-muted-foreground animate-pulse">
                Loading campaign types master list...
              </div>
            ) : types.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                No campaign types found.
              </div>
            ) : (
              types.map((type) => {
                const isEditingThis = editingId === type.id

                if (isEditingThis) {
                  return (
                    <div key={type.id} className="p-3 bg-muted/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">Edit Campaign Type</span>
                        <Button variant="ghost" size="sm" onClick={resetForm} className="h-6 w-6 p-0 cursor-pointer">
                          <XIcon className="size-3.5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Type Name"
                          className="text-xs h-8"
                        />
                        <Input
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Description"
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <Button variant="outline" size="sm" onClick={resetForm} className="h-7 text-xs cursor-pointer">
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSaveUpdate(type.id)}
                          disabled={updateMutation.isPending}
                          className="h-7 text-xs cursor-pointer"
                        >
                          {updateMutation.isPending ? (
                            <CircleNotchIcon className="size-3 animate-spin mr-1" />
                          ) : (
                            <CheckIcon className="size-3 mr-1" />
                          )}
                          Update
                        </Button>
                      </div>
                    </div>
                  )
                }

                return (
                  <div
                    key={type.id}
                    className="p-3 flex items-center justify-between hover:bg-muted/30 transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-foreground">{type.name}</span>
                        {type.isSystem && (
                          <Badge variant="secondary" className="text-[9px] px-1.5 py-0 font-bold">
                            System
                          </Badge>
                        )}
                      </div>
                      {type.description && (
                        <p className="text-[11px] text-muted-foreground truncate">{type.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onSelectType && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            onSelectType(type.name)
                            onOpenChange(false)
                          }}
                          className="h-7 text-xs px-2 cursor-pointer text-primary"
                        >
                          Select
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStartEdit(type)}
                        className="h-7 w-7 p-0 cursor-pointer"
                        title="Edit Type"
                      >
                        <PencilIcon className="size-3.5 text-muted-foreground" />
                      </Button>
                      {!type.isSystem && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(type)}
                          disabled={deleteMutation.isPending}
                          className="h-7 w-7 p-0 cursor-pointer"
                          title="Delete Custom Type"
                        >
                          <TrashIcon className="size-3.5 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
