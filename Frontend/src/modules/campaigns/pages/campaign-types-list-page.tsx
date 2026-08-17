"use client"

import React, { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  TagIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  DotsThreeIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable } from "@/components/tables"
import { FilterBar } from "@/components/tables"
import { DeleteConfirmationDialog } from "@/components/feedback"
import { CampaignTypeFormDialog } from "../components/campaign-type-form-dialog"
import {
  useCampaignTypesQuery,
  useDeleteCampaignTypeMutation,
  useRestoreCampaignTypeMutation,
  usePermanentlyDeleteCampaignTypeMutation,
} from "../hooks/use-campaign-types"
import type { CampaignTypeItem } from "../api/campaign-types-api"
import type { ApiErrorPayload } from "@/lib/axios"

export function CampaignTypesListPage() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingType, setEditingType] = useState<CampaignTypeItem | undefined>()
  const [deletingType, setDeletingType] = useState<CampaignTypeItem | undefined>()
  const [permanentlyDeletingType, setPermanentlyDeletingType] = useState<CampaignTypeItem | undefined>()

  const isArchivedView = statusFilter === "ARCHIVED"
  const { data: types = [], isLoading } = useCampaignTypesQuery({ deleted: isArchivedView })

  const deleteMutation = useDeleteCampaignTypeMutation()
  const restoreMutation = useRestoreCampaignTypeMutation()
  const permanentDeleteMutation = usePermanentlyDeleteCampaignTypeMutation()

  const filteredTypes = types.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(search.toLowerCase()))

    if (!matchesSearch) return false

    if (statusFilter === "ACTIVE") return t.isActive && !t.isDeleted
    if (statusFilter === "INACTIVE") return !t.isActive && !t.isDeleted
    if (statusFilter === "ARCHIVED") return Boolean(t.isDeleted)

    return true
  })

  const handleDeleteConfirm = () => {
    if (!deletingType) return

    deleteMutation.mutate(deletingType.id, {
      onSuccess: (deleted) => {
        toast.success("Campaign Type Archived", {
          description: `'${deleted.name}' has been moved to Archived.`,
        })
        setDeletingType(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to archive campaign type", { description: err.message })
      },
    })
  }

  const handleRestore = (typeItem: CampaignTypeItem) => {
    restoreMutation.mutate(typeItem.id, {
      onSuccess: (restored) => {
        toast.success("Campaign Type Restored", {
          description: `'${restored.name}' is now active.`,
        })
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to restore campaign type", { description: err.message })
      },
    })
  }

  const handlePermanentDeleteConfirm = () => {
    if (!permanentlyDeletingType) return

    permanentDeleteMutation.mutate(permanentlyDeletingType.id, {
      onSuccess: () => {
        toast.success("Campaign Type Permanently Deleted", {
          description: `'${permanentlyDeletingType.name}' has been permanently deleted.`,
        })
        setPermanentlyDeletingType(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to delete campaign type permanently", { description: err.message })
      },
    })
  }

  const columns = [
    {
      header: "Type Name",
      accessor: (t: CampaignTypeItem) => (
        <div className="flex items-center gap-2">
          <TagIcon className="size-4 text-primary shrink-0" />
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-foreground">{t.name}</div>
            <div className="text-[10px] text-muted-foreground">{t.slug}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Description",
      accessor: (t: CampaignTypeItem) => (
        <span className="text-xs text-muted-foreground">{t.description || "—"}</span>
      ),
    },
    {
      header: "Status",
      accessor: (t: CampaignTypeItem) => {
        if (t.isDeleted) {
          return (
            <Badge variant="destructive" className="text-[9px] uppercase font-bold">
              Archived
            </Badge>
          )
        }
        return (
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              t.isActive
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {t.isActive ? "Active" : "Inactive"}
          </span>
        )
      },
    },
    {
      header: "Actions",
      className: "text-center",
      accessor: (t: CampaignTypeItem) => {
        const isArchived = Boolean(t.isDeleted)

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" className="cursor-pointer">
                  <DotsThreeIcon weight="bold" className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {isArchived ? (
                <>
                  <DropdownMenuItem
                    onClick={() => handleRestore(t)}
                    className="cursor-pointer text-emerald-600 dark:text-emerald-400"
                  >
                    <ArrowCounterClockwiseIcon className="mr-2 size-4" />
                    Restore Type
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setPermanentlyDeletingType(t)}
                    className="cursor-pointer"
                  >
                    <TrashIcon className="mr-2 size-4" />
                    Delete Permanently
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => setEditingType(t)} className="cursor-pointer">
                    <PencilIcon className="mr-2 size-4" />
                    Edit Type
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDeletingType(t)}
                    className="cursor-pointer"
                  >
                    <TrashIcon className="mr-2 size-4" />
                    Archive Type
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const hasActiveFilters = Boolean(search || statusFilter !== "all")

  const activeChips = [
    ...(search ? [{ key: "search", label: `Search: ${search}`, onClear: () => setSearch("") }] : []),
    ...(statusFilter !== "all" ? [{ key: "status", label: `Status: ${statusFilter}`, onClear: () => setStatusFilter("all") }] : []),
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaign Types Master"
        description="Manage campaign categories for organizing marketing promotions (Festival, Flash Sale, Weekend Offer, etc.)."
        backHref="/campaigns"
      >
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="cursor-pointer">
          <PlusIcon className="size-4 mr-1.5" /> Add Campaign Type
        </Button>
      </PageHeader>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search campaign types by name, slug, description..."
        status={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={[
          { value: "all", label: "All Statuses" },
          { value: "ACTIVE", label: "Active" },
          { value: "INACTIVE", label: "Inactive" },
          { value: "ARCHIVED", label: "Archived" },
        ]}
        hasActiveFilters={hasActiveFilters}
        activeFilterChips={activeChips}
        onClearAll={() => {
          setSearch("")
          setStatusFilter("all")
        }}
      />

      <DataTable columns={columns} data={filteredTypes} isLoading={isLoading} />

      <CampaignTypeFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />

      {editingType && (
        <CampaignTypeFormDialog
          open={Boolean(editingType)}
          onOpenChange={(open) => {
            if (!open) setEditingType(undefined)
          }}
          campaignType={editingType}
        />
      )}

      <DeleteConfirmationDialog
        open={Boolean(deletingType)}
        onOpenChange={() => setDeletingType(undefined)}
        onConfirm={handleDeleteConfirm}
        title="Archive Campaign Type"
        description={`Are you sure you want to archive campaign type '${deletingType?.name}'? It can be restored anytime from the Archived status filter.`}
      />

      <DeleteConfirmationDialog
        open={Boolean(permanentlyDeletingType)}
        onOpenChange={() => setPermanentlyDeletingType(undefined)}
        onConfirm={handlePermanentDeleteConfirm}
        title="Permanently Delete Campaign Type"
        description={`Are you sure you want to PERMANENTLY delete campaign type '${permanentlyDeletingType?.name}'? This action CANNOT be undone.`}
      />
    </div>
  )
}
