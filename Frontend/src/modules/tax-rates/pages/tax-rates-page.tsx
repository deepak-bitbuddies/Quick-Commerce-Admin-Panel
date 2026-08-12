"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  ReceiptIcon,
  PlusIcon,
  DotsThreeIcon,
  PencilSimpleIcon,
  PowerIcon,
  TrashIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react"
import { toast } from "sonner"

import { PageHeader } from "@/components/layout/page-header"
import {
  DeleteConfirmationDialog,
  ConfirmationDialog,
} from "@/components/feedback"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDebounce } from "@/hooks/use-debounce"
import {
  DataTable,
  FilterBar,
  BulkActionsToolbar,
  Pagination,
  type ColumnDef,
} from "@/components/tables"
import { DEFAULT_PAGE_SIZE } from "@/constants"
import {
  useTaxRatesQuery,
  useUpdateTaxRateStatusMutation,
  useDeleteTaxRateMutation,
  useRestoreTaxRateMutation,
  useBulkDeleteTaxRatesMutation,
  useBulkStatusTaxRatesMutation,
} from "../hooks/use-tax-rates"
import { TaxRateDialog } from "../components/tax-rate-dialog"
import type { TaxRate } from "../types/tax-rate"
import type { TaxRateStatus } from "../enums/tax-rate-status"
import type { ApiErrorPayload } from "@/lib/axios"

function buildHref(
  pathname: string,
  currentParams: URLSearchParams,
  updates: Record<string, string | null>
): string {
  const next = new URLSearchParams(currentParams.toString())
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === "") {
      next.delete(key)
    } else {
      next.set(key, value)
    }
  }
  const queryString = next.toString()
  return queryString ? `${pathname}?${queryString}` : pathname
}

export function TaxRatesDashboardPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Routing-based filter states
  const page = Math.max(1, Number(searchParams.get("page")) || 1)
  const pageSize = Math.max(5, Number(searchParams.get("pageSize")) || DEFAULT_PAGE_SIZE)
  const statusParam = (searchParams.get("status") ?? "all") as TaxRateStatus | "all"
  const searchParam = searchParams.get("search") ?? ""
  // "Deleted" is a separate view, not a status value (delete/restore is
  // orthogonal to ACTIVE/INACTIVE) — the only way a deleted tax rate
  // becomes visible/restorable.
  const showDeleted = searchParams.get("deleted") === "true"

  // Local state for debounced search
  const [searchInput, setSearchInput] = useState(searchParam)
  const debouncedSearch = useDebounce(searchInput, 300)

  // Creation/Edition dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTaxRate, setSelectedTaxRate] = useState<TaxRate | null>(null)

  // Delete confirmation states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [taxRateToDelete, setTaxRateToDelete] = useState<TaxRate | null>(null)
  const [deleteReason, setDeleteReason] = useState("")

  // Bulk action selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false)
  const [bulkDeleteReason, setBulkDeleteReason] = useState("")
  const [bulkStatusDialogOpen, setBulkStatusDialogOpen] = useState(false)
  const [pendingBulkStatus, setPendingBulkStatus] = useState<TaxRateStatus | null>(null)

  // Search input debouncer trigger — pushes the debounced value into the
  // URL instead of firing a filter change on every keystroke.
  useEffect(() => {
    if (debouncedSearch === searchParam) return
    router.push(
      buildHref(pathname, searchParams, {
        search: debouncedSearch || null,
        page: null,
      })
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const handleFilterChange = (updates: Record<string, string | null>) => {
    router.push(buildHref(pathname, searchParams, { ...updates, page: null }))
  }

  const queryParams = {
    page,
    pageSize,
    search: searchParam || undefined,
    status: statusParam === "all" ? undefined : statusParam,
    deleted: showDeleted || undefined,
  }

  const { data, isLoading } = useTaxRatesQuery(queryParams)

  // Mutations
  const deleteMutation = useDeleteTaxRateMutation()
  const restoreMutation = useRestoreTaxRateMutation()
  const updateStatusMutation = useUpdateTaxRateStatusMutation()
  const bulkDeleteMutation = useBulkDeleteTaxRatesMutation()
  const bulkStatusMutation = useBulkStatusTaxRatesMutation()

  const taxRates = data?.nodes ?? []

  // Bulk toolbar visibility: derive the selected rows' statuses by
  // cross-referencing `selectedIds` against the currently-fetched page of
  // tax rates (selection state only stores IDs).
  const selectedTaxRates = taxRates.filter((r) => selectedIds.includes(r.id))
  const canBulkActivate = selectedTaxRates.some((r) => r.status === "INACTIVE")
  const canBulkDeactivate = selectedTaxRates.some((r) => r.status === "ACTIVE")

  const handleCreateClick = () => {
    setSelectedTaxRate(null)
    setDialogOpen(true)
  }

  const handleEditClick = (rate: TaxRate) => {
    setSelectedTaxRate(rate)
    setDialogOpen(true)
  }

  const handleToggleStatus = (rate: TaxRate) => {
    const nextStatus: TaxRateStatus = rate.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
    updateStatusMutation.mutate(
      { taxRateId: rate.id, input: { status: nextStatus } },
      {
        onSuccess: () => {
          toast.success("Tax rate status updated successfully")
        },
        onError: (error: ApiErrorPayload) => {
          toast.error(error.message || "Failed to update status")
        },
      }
    )
  }

  const handleDeleteTrigger = (rate: TaxRate) => {
    setTaxRateToDelete(rate)
    setDeleteReason("")
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = () => {
    if (!taxRateToDelete) return
    deleteMutation.mutate(
      { taxRateId: taxRateToDelete.id, reason: deleteReason || undefined },
      {
        onSuccess: () => {
          toast.success("Tax rate soft-deleted successfully")
          setDeleteDialogOpen(false)
        },
        onError: (error: ApiErrorPayload) => {
          toast.error(error.message || "Failed to delete tax rate")
        },
      }
    )
  }

  const handleRestore = (rate: TaxRate) => {
    restoreMutation.mutate(rate.id, {
      onSuccess: () => {
        toast.success(`"${rate.name}" restored successfully`)
      },
      onError: (error: ApiErrorPayload) => {
        toast.error(error.message || "Failed to restore tax rate")
      },
    })
  }

  const handleToggleDeletedView = (next: boolean) => {
    setSelectedIds([])
    router.push(buildHref(pathname, searchParams, { deleted: next ? "true" : null, page: null }))
  }

  // Row selection checkboxes helpers
  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id])
    } else {
      setSelectedIds((prev) => prev.filter((x) => x !== id))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(taxRates.map((r) => r.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleBulkDeleteConfirm = () => {
    bulkDeleteMutation.mutate(
      { ids: selectedIds, reason: bulkDeleteReason || undefined },
      {
        onSuccess: () => {
          toast.success("Selected tax rates deleted successfully")
          setSelectedIds([])
          setBulkDeleteDialogOpen(false)
        },
        onError: (error: ApiErrorPayload) => {
          toast.error(error.message || "Failed to bulk delete tax rates")
        },
      }
    )
  }

  const handleBulkStatusTrigger = (status: TaxRateStatus) => {
    setPendingBulkStatus(status)
    setBulkStatusDialogOpen(true)
  }

  const handleBulkStatusConfirm = () => {
    if (!pendingBulkStatus) return
    bulkStatusMutation.mutate(
      { ids: selectedIds, status: pendingBulkStatus },
      {
        onSuccess: () => {
          toast.success("Status updated for selected tax rates")
          setSelectedIds([])
          setBulkStatusDialogOpen(false)
        },
        onError: (error: ApiErrorPayload) => {
          toast.error(error.message || "Failed to bulk update status")
        },
      }
    )
  }

  const handleClearFilters = () => {
    setSearchInput("")
    router.push(pathname)
  }

  const activeFilterChips = [
    ...(searchParam ? [{ key: "search", label: `Search: ${searchParam}`, onClear: () => handleFilterChange({ search: null }) }] : []),
    ...(statusParam !== "all" ? [{ key: "status", label: `Status: ${statusParam}`, onClear: () => handleFilterChange({ status: null }) }] : []),
  ]

  const hasActiveFilters = activeFilterChips.length > 0

  const columns: ColumnDef<TaxRate>[] = [
    {
      header: "Tax Rate Label",
      className: "font-semibold text-foreground",
      accessor: (r) => (
        <div className="flex items-center gap-2">
          <ReceiptIcon className="size-4.5 text-zinc-500" />
          <span>{r.name}</span>
        </div>
      ),
    },
    {
      header: "CGST (%)",
      className: "font-mono",
      accessor: (r) => `${r.cgst}%`,
    },
    {
      header: "SGST (%)",
      className: "font-mono",
      accessor: (r) => `${r.sgst}%`,
    },
    {
      header: "IGST (%)",
      className: "font-mono text-emerald-600 font-semibold",
      accessor: (r) => `${r.igst}%`,
    },
    {
      header: "Cess (%)",
      className: "font-mono text-muted-foreground",
      accessor: (r) => `${r.cess}%`,
    },
    {
      header: "Description / Notes",
      className: "text-muted-foreground max-w-[200px] truncate",
      accessor: (r) => r.description || "-",
    },
    {
      header: "Status",
      accessor: (r) => (
        <Badge variant={r.status === "ACTIVE" ? "default" : "secondary"}>
          {r.status === "ACTIVE" ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      className: "text-center w-20",
      accessor: (r) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon-sm" className="cursor-pointer">
                <DotsThreeIcon weight="bold" className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            {r.isDeleted ? (
              // A deleted row is only ever shown in the "deleted" view —
              // Restore is the only applicable action; Edit/Activate/
              // Deactivate/Delete don't make sense on a soft-deleted record.
              <DropdownMenuItem onClick={() => handleRestore(r)} className="cursor-pointer">
                <ArrowCounterClockwiseIcon className="mr-2 size-4" />
                Restore
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem onClick={() => handleEditClick(r)} className="cursor-pointer">
                  <PencilSimpleIcon className="mr-2 size-4" />
                  Edit details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {/* Activate/Deactivate are mutually exclusive given
                    TaxRateStatus is exactly ACTIVE | INACTIVE — each item is
                    only visible for the status it applies to. */}
                {r.status === "INACTIVE" && (
                  <DropdownMenuItem onClick={() => handleToggleStatus(r)} className="cursor-pointer">
                    <PowerIcon className="mr-2 size-4" />
                    Activate
                  </DropdownMenuItem>
                )}
                {r.status === "ACTIVE" && (
                  <DropdownMenuItem onClick={() => handleToggleStatus(r)} className="cursor-pointer">
                    <PowerIcon className="mr-2 size-4" />
                    Deactivate
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => handleDeleteTrigger(r)} className="cursor-pointer">
                  <TrashIcon className="mr-2 size-4" />
                  Delete rate
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const statusOptions = [
    { label: "All Statuses", value: "all" },
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tax Rates & Compliance"
        description="Configure CGST, SGST, IGST, and Cess tax rates for product catalog billing."
        primaryAction={{
          label: "Add Tax Rate",
          onClick: handleCreateClick,
          icon: <PlusIcon />,
        }}
      />

      <FilterBar
        search={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search tax rates by name..."
        status={statusParam}
        onStatusChange={(val) => handleFilterChange({ status: val === "all" ? null : val })}
        statusOptions={statusOptions}
        hasActiveFilters={hasActiveFilters}
        onClearAll={handleClearFilters}
        activeFilterChips={activeFilterChips}
      >
        <Button
          type="button"
          variant={showDeleted ? "default" : "outline"}
          size="sm"
          onClick={() => handleToggleDeletedView(!showDeleted)}
          className="cursor-pointer"
        >
          <TrashIcon className="mr-2 size-4" />
          {showDeleted ? "Viewing Deleted" : "Show Deleted"}
        </Button>
      </FilterBar>

      <Card className="p-0">
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={taxRates}
            isLoading={isLoading}
            selectedIds={selectedIds}
            onSelectRow={showDeleted ? undefined : handleSelectRow}
            onSelectAll={showDeleted ? undefined : handleSelectAll}
            getRowId={(r) => r.id}
            emptyTitle={showDeleted ? "No Deleted Tax Rates" : "No tax rates found"}
            emptyDescription={
              showDeleted
                ? "There are no soft-deleted tax rates to restore."
                : "Tax rate classes are missing or do not match selected filters."
            }
          />
        </CardContent>

        {data && data.meta.total > pageSize && (
          <CardFooter className="border-t px-6 py-4">
            <Pagination
              page={page}
              pageSize={pageSize}
              total={data.meta.total}
              onPageChange={(p) => router.push(buildHref(pathname, searchParams, { page: String(p) }))}
              onPageSizeChange={(sz) => router.push(buildHref(pathname, searchParams, { pageSize: String(sz), page: "1" }))}
            />
          </CardFooter>
        )}
      </Card>

      {/* Shared BulkActionsToolbar — no bulk-restore endpoint exists, so
          bulk actions are only offered in the default (non-deleted) view. */}
      {!showDeleted && (
        <BulkActionsToolbar
          selectedCount={selectedIds.length}
          onClearSelection={() => setSelectedIds([])}
          onActivate={canBulkActivate ? () => handleBulkStatusTrigger("ACTIVE") : undefined}
          onDeactivate={canBulkDeactivate ? () => handleBulkStatusTrigger("INACTIVE") : undefined}
          onDelete={() => {
            setBulkDeleteReason("")
            setBulkDeleteDialogOpen(true)
          }}
        />
      )}

      <TaxRateDialog open={dialogOpen} onOpenChange={setDialogOpen} taxRate={selectedTaxRate} />

      {/* Safety Confirmations */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`Delete "${taxRateToDelete?.name || ""}"?`}
        description={
          <div className="space-y-3">
            <p>Are you sure you want to soft-delete this tax rate? It can be restored later from the deleted view.</p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500">Reason for soft delete</label>
              <Input
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="e.g. Rate superseded by updated GST slab"
                className="text-xs h-8"
              />
            </div>
          </div>
        }
        onConfirm={handleConfirmDelete}
        isLoading={deleteMutation.isPending}
      />

      <ConfirmationDialog
        open={bulkStatusDialogOpen}
        onOpenChange={setBulkStatusDialogOpen}
        title={
          pendingBulkStatus === "ACTIVE"
            ? `Activate ${selectedIds.length} tax rate${selectedIds.length === 1 ? "" : "s"}?`
            : `Deactivate ${selectedIds.length} tax rate${selectedIds.length === 1 ? "" : "s"}?`
        }
        description={
          pendingBulkStatus === "ACTIVE"
            ? "The selected tax rates will become active and available across the catalog."
            : "The selected tax rates will become inactive and unavailable for new use across the catalog."
        }
        confirmLabel={pendingBulkStatus === "ACTIVE" ? "Activate" : "Deactivate"}
        onConfirm={handleBulkStatusConfirm}
        isLoading={bulkStatusMutation.isPending}
      />

      <ConfirmationDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        title="Bulk Delete Tax Rates?"
        description={
          <div className="space-y-3">
            <p>Are you sure you want to soft-delete the {selectedIds.length} selected tax rates?</p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500">Reason for soft delete</label>
              <Input
                value={bulkDeleteReason}
                onChange={(e) => setBulkDeleteReason(e.target.value)}
                placeholder="e.g. Bulk GST slab cleanup"
                className="text-xs h-8"
              />
            </div>
          </div>
        }
        confirmLabel="Soft Delete All"
        variant="destructive"
        onConfirm={handleBulkDeleteConfirm}
        isLoading={bulkDeleteMutation.isPending}
      />
    </div>
  )
}
