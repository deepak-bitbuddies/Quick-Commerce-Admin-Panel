"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  TicketIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  PlayIcon,
  PauseIcon,
  TagIcon,
  CheckCircleIcon,
  ClockIcon,
  DotsThreeIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable, Pagination } from "@/components/tables"
import { DeleteConfirmationDialog } from "@/components/feedback"
import {
  useOffersQuery,
  usePatchOfferStatusMutation,
  useDeleteOfferMutation,
  useRestoreOfferMutation,
  usePermanentlyDeleteOfferMutation,
} from "../hooks/use-offers"
import type { Offer } from "../types/offer"
import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../../campaigns/enums/campaign"
import type { ApiErrorPayload } from "@/lib/axios"

const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  [DiscountType.PERCENTAGE]: "Percentage Discount",
  [DiscountType.FLAT]: "Flat Discount",
  [DiscountType.BUY_X_GET_Y]: "Buy X Get Y",
  [DiscountType.BUY_X_GET_X]: "Buy X Get X",
  [DiscountType.FREE_PRODUCT]: "Free Product",
  [DiscountType.FREE_DELIVERY]: "Free Delivery",
  [DiscountType.MINIMUM_ORDER_DISCOUNT]: "Minimum Order Discount",
}

export function OffersListPage() {
  const router = useRouter()
  const [showDeleted, setShowDeleted] = useState(false)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [offerTypeFilter, setOfferTypeFilter] = useState<string>("ALL")
  const [page, setPage] = useState(1)

  const [deletingOffer, setDeletingOffer] = useState<Offer | undefined>()
  const [permanentlyDeletingOffer, setPermanentlyDeletingOffer] = useState<Offer | undefined>()

  const { data, isLoading } = useOffersQuery({
    page,
    limit: 10,
    search: search.trim() || undefined,
    status: statusFilter !== "ALL" ? (statusFilter as CampaignStatus) : undefined,
    offerType: offerTypeFilter !== "ALL" ? (offerTypeFilter as DiscountType) : undefined,
    deleted: showDeleted,
  })

  const offers = data?.offers || []
  const total = data?.total || 0
  const totalPages = data?.totalPages || 1

  const patchStatusMutation = usePatchOfferStatusMutation()
  const deleteMutation = useDeleteOfferMutation()
  const restoreMutation = useRestoreOfferMutation()
  const permanentDeleteMutation = usePermanentlyDeleteOfferMutation()

  const handleToggleStatus = (offer: Offer) => {
    const nextStatus =
      offer.status === CampaignStatus.ACTIVE
        ? CampaignStatus.PAUSED
        : CampaignStatus.ACTIVE

    patchStatusMutation.mutate(
      { id: offer.id, status: nextStatus },
      {
        onSuccess: (updated) => {
          toast.success(`Offer ${updated.status === CampaignStatus.ACTIVE ? "Activated" : "Paused"}`, {
            description: `'${updated.name}' is now ${updated.status}.`,
          })
        },
        onError: (err: ApiErrorPayload) => {
          toast.error("Failed to update status", { description: err.message })
        },
      },
    )
  }

  const handleRestore = (offer: Offer) => {
    restoreMutation.mutate(offer.id, {
      onSuccess: (restored) => {
        toast.success("Offer Restored", {
          description: `'${restored.name}' has been restored successfully.`,
        })
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to restore offer", { description: err.message })
      },
    })
  }

  const handleDeleteConfirm = () => {
    if (!deletingOffer) return

    deleteMutation.mutate(deletingOffer.id, {
      onSuccess: (deleted) => {
        toast.success("Offer Moved to Trash", {
          description: `'${deleted.name}' was soft-deleted. You can restore it anytime from Trash.`,
        })
        setDeletingOffer(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to delete offer", { description: err.message })
      },
    })
  }

  const handlePermanentDeleteConfirm = () => {
    if (!permanentlyDeletingOffer) return

    permanentDeleteMutation.mutate(permanentlyDeletingOffer.id, {
      onSuccess: () => {
        toast.success("Offer Permanently Deleted", {
          description: `'${permanentlyDeletingOffer.name}' has been permanently wiped from the database.`,
        })
        setPermanentlyDeletingOffer(undefined)
      },
      onError: (err: ApiErrorPayload) => {
        toast.error("Failed to permanently delete offer", { description: err.message })
      },
    })
  }

  const formatDiscountRule = (offer: Offer) => {
    const cfg = offer.discountConfig
    if (offer.offerType === DiscountType.PERCENTAGE) {
      return `${cfg.discountPercentage}% OFF${cfg.maxDiscountAmount ? ` (Max ₹${cfg.maxDiscountAmount})` : ""}`
    }
    if (offer.offerType === DiscountType.FLAT) {
      return `Flat ₹${cfg.flatDiscountAmount} OFF`
    }
    if (offer.offerType === DiscountType.BUY_X_GET_Y) {
      return `Buy ${cfg.buyQuantity || 1} Get ${cfg.getQuantity || 1}`
    }
    if (offer.offerType === DiscountType.FREE_DELIVERY) {
      return "Free Shipping / Delivery"
    }
    if (offer.offerType === DiscountType.FREE_PRODUCT) {
      return "Free Gift Product"
    }
    return DISCOUNT_TYPE_LABELS[offer.offerType] || offer.offerType
  }

  const formatTargeting = (offer: Offer) => {
    const app = offer.applicability
    if (app.type === ApplicabilityType.ENTIRE_STORE) return "Entire Store"
    if (app.type === ApplicabilityType.SELECTED_CATEGORIES) {
      return `${app.categoryIds.length} Category(ies)`
    }
    if (app.type === ApplicabilityType.SELECTED_PRODUCTS) {
      return `${app.productIds.length} Product(s)`
    }
    return "Custom Scope"
  }

  const columns = [
    {
      header: "Offer Name",
      accessor: (o: Offer) => (
        <div className="space-y-0.5 max-w-xs">
          <div className="text-xs font-bold text-foreground truncate">{o.name}</div>
          <div className="text-[10px] text-muted-foreground truncate">{o.slug}</div>
        </div>
      ),
    },
    {
      header: "Offer Type",
      accessor: (o: Offer) => (
        <Badge variant="outline" className="text-[10px] font-semibold">
          {DISCOUNT_TYPE_LABELS[o.offerType] || o.offerType}
        </Badge>
      ),
    },
    {
      header: "Discount Rule",
      accessor: (o: Offer) => (
        <span className="text-xs font-bold text-primary">{formatDiscountRule(o)}</span>
      ),
    },
    {
      header: "Targeting",
      accessor: (o: Offer) => (
        <span className="text-xs text-muted-foreground">{formatTargeting(o)}</span>
      ),
    },
    {
      header: "Promo Code",
      accessor: (o: Offer) => (
        o.promoCode?.code ? (
          <code className="text-[11px] font-bold px-2 py-0.5 rounded bg-muted text-foreground border border-border">
            {o.promoCode.code}
          </code>
        ) : (
          <span className="text-[11px] text-muted-foreground italic">Auto-applied</span>
        )
      ),
    },
    {
      header: "Status",
      accessor: (o: Offer) => {
        const st = o.computedStatus || o.status
        let badgeColor = "bg-muted text-muted-foreground"
        if (st === CampaignStatus.ACTIVE) badgeColor = "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
        else if (st === CampaignStatus.SCHEDULED) badgeColor = "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
        else if (st === CampaignStatus.PAUSED) badgeColor = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        else if (st === CampaignStatus.EXPIRED) badgeColor = "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"

        return (
          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeColor}`}>
            {st}
          </span>
        )
      },
    },
    {
      header: "Actions",
      className: "text-center",
      accessor: (o: Offer) => {
        const isArchived = o.status === CampaignStatus.ARCHIVED || o.isDeleted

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
                  <DropdownMenuItem onClick={() => handleRestore(o)} className="cursor-pointer text-emerald-600 dark:text-emerald-400">
                    <ArrowCounterClockwiseIcon className="mr-2 size-4" />
                    Restore Offer
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setPermanentlyDeletingOffer(o)} className="cursor-pointer">
                    <TrashIcon className="mr-2 size-4" />
                    Delete Permanently
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => router.push(`/offers/${o.id}/edit`)} className="cursor-pointer">
                    <PencilIcon className="mr-2 size-4" />
                    Edit Offer
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleToggleStatus(o)} className="cursor-pointer">
                    {o.status === CampaignStatus.ACTIVE ? (
                      <>
                        <PauseIcon className="mr-2 size-4 text-amber-500" />
                        Pause Offer
                      </>
                    ) : (
                      <>
                        <PlayIcon className="mr-2 size-4 text-emerald-500" />
                        Activate Offer
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setDeletingOffer(o)} className="cursor-pointer">
                    <TrashIcon className="mr-2 size-4" />
                    Archive Offer
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offer Management"
        description="Configure percentage discounts, flat deals, Buy-X-Get-Y rules, store/category/product targeting, and optional promo codes."
      >
        <Link href="/offers/create">
          <Button size="sm" className="cursor-pointer">
            <PlusIcon className="size-4 mr-1.5" /> Create Offer
          </Button>
        </Link>
      </PageHeader>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Total Offers</p>
            <p className="text-2xl font-extrabold text-foreground">{total}</p>
          </div>
          <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <TicketIcon className="size-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Active Offers</p>
            <p className="text-2xl font-extrabold text-emerald-600">
              {offers.filter((o) => (o.computedStatus || o.status) === CampaignStatus.ACTIVE).length}
            </p>
          </div>
          <div className="size-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <CheckCircleIcon className="size-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Scheduled</p>
            <p className="text-2xl font-extrabold text-blue-600">
              {offers.filter((o) => (o.computedStatus || o.status) === CampaignStatus.SCHEDULED).length}
            </p>
          </div>
          <div className="size-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600">
            <ClockIcon className="size-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Promo Codes</p>
            <p className="text-2xl font-extrabold text-amber-600">
              {offers.filter((o) => o.promoCode?.code).length}
            </p>
          </div>
          <div className="size-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600">
            <TagIcon className="size-5" />
          </div>
        </Card>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search offers by name or promo code..."
            className="pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={offerTypeFilter}
            onValueChange={(val) => {
              setOfferTypeFilter(val || "ALL")
              setPage(1)
            }}
          >
            <SelectTrigger className="w-full sm:w-44 text-xs">
              <SelectValue placeholder="All Offer Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Offer Types</SelectItem>
              {Object.entries(DISCOUNT_TYPE_LABELS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val || "ALL")
              setPage(1)
            }}
          >
            <SelectTrigger className="w-full sm:w-36 text-xs">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {Object.values(CampaignStatus).map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* TABLE */}
      <DataTable columns={columns} data={offers} isLoading={isLoading} />
      <Pagination
        page={page}
        pageSize={10}
        total={total}
        onPageChange={setPage}
        onPageSizeChange={() => {}}
      />

      {/* SOFT DELETE CONFIRMATION DIALOG */}
      <DeleteConfirmationDialog
        open={Boolean(deletingOffer)}
        onOpenChange={() => setDeletingOffer(undefined)}
        onConfirm={handleDeleteConfirm}
        title={`Soft Delete '${deletingOffer?.name}'?`}
        description={`Are you sure you want to move offer '${deletingOffer?.name}' to Trash? It can be restored anytime from the Trash tab.`}
      />

      {/* PERMANENT DELETE CONFIRMATION DIALOG */}
      <DeleteConfirmationDialog
        open={Boolean(permanentlyDeletingOffer)}
        onOpenChange={() => setPermanentlyDeletingOffer(undefined)}
        onConfirm={handlePermanentDeleteConfirm}
        title={`PERMANENTLY DELETE '${permanentlyDeletingOffer?.name}'?`}
        description={`WARNING: This action CANNOT be undone! The offer record will be permanently wiped from the database forever.`}
      />
    </div>
  )
}
