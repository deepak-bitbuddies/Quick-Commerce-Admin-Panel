"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  PlusIcon,
  SparkleIcon,
  CopyIcon,
  PencilIcon,
  TrashIcon,
  PauseIcon,
  PlayIcon,
  EyeIcon,
  ClockIcon,
  CheckCircleIcon,
  MegaphoneIcon,
  DotsThreeIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react"
import Link from "next/link"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  DataTable,
  FilterBar,
  Pagination,
  type ColumnDef,
} from "@/components/tables"
import { DeleteConfirmationDialog } from "@/components/feedback"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  useCampaignsQuery,
  usePatchCampaignStatusMutation,
  useDeleteCampaignMutation,
  useRestoreCampaignMutation,
  usePermanentlyDeleteCampaignMutation,
  useDuplicateCampaignMutation,
} from "../hooks/use-campaigns"
import { CampaignPreviewCard } from "../components/campaign-preview-card"
import type { Campaign, CampaignListParams } from "../types/campaign"
import { CampaignStatus, CampaignType, ApplicabilityType } from "../enums/campaign"
import {
  CAMPAIGN_TYPE_LABELS,
  CAMPAIGN_STATUS_LABELS,
  APPLICABILITY_TYPE_LABELS,
} from "../constants/campaigns"
import type { ApiErrorPayload } from "@/lib/axios"

export function CampaignsListPage() {
  const router = useRouter()

  const [showDeleted, setShowDeleted] = useState(false)
  const [params, setParams] = useState<CampaignListParams>({
    page: 1,
    limit: 10,
    search: "",
    status: undefined,
    type: undefined,
    deleted: false,
  })

  // Sync showDeleted with params
  const handleToggleShowDeleted = (deletedView: boolean) => {
    setShowDeleted(deletedView)
    setParams((p) => ({ ...p, deleted: deletedView, page: 1 }))
  }

  // Modal states
  const [previewCampaign, setPreviewCampaign] = useState<Campaign | undefined>(undefined)
  const [deletingCampaign, setDeletingCampaign] = useState<Campaign | undefined>(undefined)
  const [permanentlyDeletingCampaign, setPermanentlyDeletingCampaign] = useState<Campaign | undefined>(undefined)

  // Query & Mutations
  const { data, isLoading } = useCampaignsQuery(params)
  const patchStatusMutation = usePatchCampaignStatusMutation()
  const deleteMutation = useDeleteCampaignMutation()
  const restoreMutation = useRestoreCampaignMutation()
  const permanentDeleteMutation = usePermanentlyDeleteCampaignMutation()
  const duplicateMutation = useDuplicateCampaignMutation()

  const campaigns = data?.campaigns ?? []
  const total = data?.total ?? 0

  const handleCreate = () => {
    router.push("/campaigns/create")
  }

  const handleEdit = (campaign: Campaign) => {
    router.push(`/campaigns/${campaign.id}/edit`)
  }

  const handleRestore = (campaign: Campaign) => {
    restoreMutation.mutate(campaign.id, {
      onSuccess: (restored) => {
        toast.success("Campaign Restored", {
          description: `'${restored.name}' has been restored successfully.`,
        })
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to restore campaign", { description: err.message })
      },
    })
  }

  const handleDuplicate = (campaign: Campaign) => {
    duplicateMutation.mutate(campaign.id, {
      onSuccess: (duplicated) => {
        toast.success("Campaign Duplicated", {
          description: `Created draft copy: ${duplicated.name}`,
        })
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to duplicate", { description: err.message })
      },
    })
  }

  const handleToggleStatus = (campaign: Campaign) => {
    const nextStatus = campaign.status === CampaignStatus.PAUSED ? CampaignStatus.ACTIVE : CampaignStatus.PAUSED
    patchStatusMutation.mutate(
      { id: campaign.id, status: nextStatus },
      {
        onSuccess: (updated) => {
          toast.success("Campaign Status Updated", {
            description: `${updated.name} is now ${CAMPAIGN_STATUS_LABELS[updated.status]}.`,
          })
        },
        onError: (err: ApiErrorPayload) => {
          toast.error("Failed to change status", { description: err.message })
        },
      },
    )
  }

  const handleDeleteConfirm = () => {
    if (!deletingCampaign) return
    deleteMutation.mutate(deletingCampaign.id, {
      onSuccess: (deleted) => {
        toast.success("Campaign Moved to Trash", {
          description: `'${deleted.name}' was soft-deleted. You can restore it from the Trash tab.`,
        })
        setDeletingCampaign(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to delete campaign", { description: err.message })
      },
    })
  }

  const handlePermanentDeleteConfirm = () => {
    if (!permanentlyDeletingCampaign) return
    permanentDeleteMutation.mutate(permanentlyDeletingCampaign.id, {
      onSuccess: () => {
        toast.success("Campaign Permanently Deleted", {
          description: `'${permanentlyDeletingCampaign.name}' has been permanently removed from database.`,
        })
        setPermanentlyDeletingCampaign(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to permanently delete campaign", { description: err.message })
      },
    })
  }

  const columns: ColumnDef<Campaign>[] = [
    {
      header: "Campaign Name & Headline",
      accessor: (c: Campaign) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-foreground">{c.name}</span>
            {c.priority > 0 && (
              <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-secondary text-secondary-foreground">
                Priority {c.priority}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-1">{c.content?.headline || c.shortDescription}</p>
        </div>
      ),
    },
    {
      header: "Type",
      accessor: (c: Campaign) => {
        const type = c.type
        return (
          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground">
            {(CAMPAIGN_TYPE_LABELS as Record<string, string>)[type] || type}
          </span>
        )
      },
    },
    {
      header: "Status",
      accessor: (c: Campaign) => {
        const status = c.computedStatus || c.status
        let badgeColor = "bg-muted text-muted-foreground"

        if (status === CampaignStatus.ACTIVE) {
          badgeColor = "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
        } else if (status === CampaignStatus.SCHEDULED) {
          badgeColor = "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
        } else if (status === CampaignStatus.PAUSED) {
          badgeColor = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        } else if (status === CampaignStatus.EXPIRED) {
          badgeColor = "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
        }

        return (
          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${badgeColor}`}>
            {CAMPAIGN_STATUS_LABELS[status] || status}
          </span>
        )
      },
    },
    {
      header: "Targeting",
      accessor: (c: Campaign) => {
        const app = c.applicability
        const label = APPLICABILITY_TYPE_LABELS[app.type]
        let detail = ""
        if (app.type === ApplicabilityType.SELECTED_CATEGORIES) {
          detail = ` (${app.categoryIds.length} categories)`
        } else if (app.type === ApplicabilityType.SELECTED_PRODUCTS) {
          detail = ` (${app.productIds.length} products)`
        }
        return (
          <span className="text-xs text-muted-foreground font-medium">
            {label}{detail}
          </span>
        )
      },
    },
    {
      header: "Start & End Schedule",
      accessor: (c: Campaign) => {
        const start = new Date(c.startAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
        const end = new Date(c.endAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
        return (
          <div className="text-[11px] space-y-0.5">
            <p className="text-emerald-600 dark:text-emerald-400 font-medium">Start: {start}</p>
            <p className="text-rose-600 dark:text-rose-400 font-medium">End: {end}</p>
          </div>
        )
      },
    },
    {
      header: "Linked Offers",
      accessor: (c: Campaign) => {
        const count = c.offerIds?.length || 0
        return (
          <Badge variant="outline" className="text-[10px] font-bold">
            {count} Offer(s)
          </Badge>
        )
      },
    },
    {
      header: "Actions",
      className: "text-center",
      accessor: (c: Campaign) => {
        const isPaused = c.status === CampaignStatus.PAUSED
        const isArchived = c.status === CampaignStatus.ARCHIVED || c.isDeleted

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
                  <DropdownMenuItem onClick={() => handleRestore(c)} className="cursor-pointer text-emerald-600 dark:text-emerald-400">
                    <ArrowCounterClockwiseIcon className="mr-2 size-4" />
                    Restore Campaign
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setPermanentlyDeletingCampaign(c)} className="cursor-pointer">
                    <TrashIcon className="mr-2 size-4" />
                    Delete Permanently
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => router.push(`/campaigns/${c.id}`)} className="cursor-pointer">
                    <EyeIcon className="mr-2 size-4 text-primary" />
                    View Details & Offers
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDuplicate(c)} className="cursor-pointer">
                    <CopyIcon className="mr-2 size-4 text-blue-500" />
                    Duplicate Campaign
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleToggleStatus(c)} className="cursor-pointer">
                    {isPaused ? (
                      <>
                        <PlayIcon className="mr-2 size-4 text-emerald-500" />
                        Resume Campaign
                      </>
                    ) : (
                      <>
                        <PauseIcon className="mr-2 size-4 text-amber-500" />
                        Pause Campaign
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setDeletingCampaign(c)} className="cursor-pointer">
                    <TrashIcon className="mr-2 size-4" />
                    Archive Campaign
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const hasActiveFilters = Boolean(params.search || params.status || params.type)
  const activeChips = [
    ...(params.search ? [{ key: "search", label: `Search: ${params.search}`, onClear: () => setParams((p) => ({ ...p, search: "" })) }] : []),
    ...(params.status ? [{ key: "status", label: `Status: ${CAMPAIGN_STATUS_LABELS[params.status as CampaignStatus] || params.status}`, onClear: () => setParams((p) => ({ ...p, status: undefined })) }] : []),
    ...(params.type ? [{ key: "type", label: `Type: ${CAMPAIGN_TYPE_LABELS[params.type as CampaignType] || params.type}`, onClear: () => setParams((p) => ({ ...p, type: undefined })) }] : []),
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Offers & Campaign Management"
        description="Configure backend-driven marketing campaigns, festival sales, flash offers, product applicability targeting, and dynamic customer themes."
        primaryAction={{
          label: "Create Campaign",
          onClick: handleCreate,
          icon: <PlusIcon className="size-4" />,
        }}
      />

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Campaigns</p>
              <p className="text-xl font-black text-foreground">{total}</p>
            </div>
            <div className="p-2.5 rounded-full bg-primary/10 text-primary">
              <MegaphoneIcon className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Active Now</p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {campaigns.filter((c) => c.computedStatus === CampaignStatus.ACTIVE).length}
              </p>
            </div>
            <div className="p-2.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600">
              <CheckCircleIcon className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Scheduled</p>
              <p className="text-xl font-black text-blue-600 dark:text-blue-400">
                {campaigns.filter((c) => c.computedStatus === CampaignStatus.SCHEDULED).length}
              </p>
            </div>
            <div className="p-2.5 rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-600">
              <ClockIcon className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Paused / Drafts</p>
              <p className="text-xl font-black text-amber-600 dark:text-amber-400">
                {campaigns.filter((c) => c.status === CampaignStatus.PAUSED || c.status === CampaignStatus.DRAFT).length}
              </p>
            </div>
            <div className="p-2.5 rounded-full bg-muted text-muted-foreground">
              <SparkleIcon className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FILTER BAR */}
      <FilterBar
        search={params.search || ""}
        onSearchChange={(val: string) => setParams((p) => ({ ...p, search: val, page: 1 }))}
        searchPlaceholder="Search campaigns by name, headline, notes..."
        status={params.status || "all"}
        onStatusChange={(val: string) => setParams((p) => ({ ...p, status: val === "all" ? undefined : (val as CampaignStatus), page: 1 }))}
        statusOptions={[
          { value: "all", label: "All Statuses" },
          { value: CampaignStatus.ACTIVE, label: "Active" },
          { value: CampaignStatus.SCHEDULED, label: "Scheduled" },
          { value: CampaignStatus.PAUSED, label: "Paused" },
          { value: CampaignStatus.DRAFT, label: "Draft" },
          { value: CampaignStatus.EXPIRED, label: "Expired" },
          { value: CampaignStatus.ARCHIVED, label: "Archived" },
        ]}
        hasActiveFilters={hasActiveFilters}
        onClearAll={() => setParams((p) => ({ ...p, search: "", status: undefined, type: undefined, page: 1 }))}
        activeFilterChips={activeChips}
      />

      {/* DATA TABLE */}
      <Card>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={campaigns}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* PAGINATION */}
      {total > 0 && (
        <Pagination
          page={params.page || 1}
          pageSize={params.limit || 10}
          total={total}
          onPageChange={(page: number) => setParams((p) => ({ ...p, page }))}
          onPageSizeChange={(limit: number) => setParams((p) => ({ ...p, limit, page: 1 }))}
        />
      )}

      {/* PREVIEW DIALOG */}
      {previewCampaign && (
        <Dialog open={Boolean(previewCampaign)} onOpenChange={() => setPreviewCampaign(undefined)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <EyeIcon className="size-5 text-primary" />
                Customer Storefront Preview: {previewCampaign.name}
              </DialogTitle>
            </DialogHeader>
            <div className="pt-2">
              <CampaignPreviewCard
                content={previewCampaign.content}
                theme={previewCampaign.theme}
                badgeText={previewCampaign.content?.promoBadge || (CAMPAIGN_TYPE_LABELS as Record<string, string>)[previewCampaign.type] || previewCampaign.type}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* SOFT DELETE CONFIRMATION */}
      <DeleteConfirmationDialog
        open={Boolean(deletingCampaign)}
        onOpenChange={() => setDeletingCampaign(undefined)}
        onConfirm={handleDeleteConfirm}
        title={`Soft Delete '${deletingCampaign?.name}'?`}
        description="Are you sure you want to move this campaign to Trash? It will be deactivated and can be restored anytime from the Trash tab."
      />

      {/* PERMANENT DELETE CONFIRMATION */}
      <DeleteConfirmationDialog
        open={Boolean(permanentlyDeletingCampaign)}
        onOpenChange={() => setPermanentlyDeletingCampaign(undefined)}
        onConfirm={handlePermanentDeleteConfirm}
        title={`PERMANENTLY DELETE '${permanentlyDeletingCampaign?.name}'?`}
        description="WARNING: This action CANNOT be undone! The campaign record will be permanently wiped from the database forever."
      />
    </div>
  )
}
