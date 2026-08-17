"use client"

import React, { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  MegaphoneIcon,
  TicketIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  EyeIcon,
  CircleNotchIcon,
  CalendarIcon,
  PaintBrushIcon,
} from "@phosphor-icons/react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataTable } from "@/components/tables"
import { CampaignPreviewCard } from "../components/campaign-preview-card"
import { useCampaignQuery } from "../hooks/use-campaigns"
import { useOffersQuery } from "@/modules/offers/hooks/use-offers"
import { api, type ApiErrorPayload } from "@/lib/axios"
import { useQueryClient } from "@tanstack/react-query"
import { campaignsQueryKeys } from "../constants/query-keys"
import { CampaignStatus } from "../enums/campaign"

interface CampaignDetailPageProps {
  campaignId: string
}

export function CampaignDetailPage({ campaignId }: CampaignDetailPageProps) {
  const queryClient = useQueryClient()
  const { data: campaign, isLoading } = useCampaignQuery(campaignId)
  const { data: offersData } = useOffersQuery({ limit: 100 })

  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false)
  const [selectedOfferIdToLink, setSelectedOfferIdToLink] = useState<string>("")
  const [isLinking, setIsLinking] = useState(false)
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null)

  const allOffers = offersData?.offers || []
  const linkedOffers = campaign?.linkedOffers || []
  const linkedOfferIds = campaign?.offerIds || []

  const availableOffersToLink = allOffers.filter(
    (o) => !linkedOfferIds.includes(o.id),
  )

  const handleLinkOffer = async () => {
    if (!selectedOfferIdToLink) {
      toast.error("Please select an offer to link")
      return
    }

    try {
      setIsLinking(true)
      await api.post(`/campaigns/${campaignId}/offers/link`, {
        offerId: selectedOfferIdToLink,
      })
      toast.success("Offer Linked Successfully")
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
      setIsLinkDialogOpen(false)
      setSelectedOfferIdToLink("")
    } catch (err: any) {
      toast.error("Failed to link offer", { description: err.message })
    } finally {
      setIsLinking(false)
    }
  }

  const handleUnlinkOffer = async (offerId: string) => {
    try {
      setUnlinkingId(offerId)
      await api.delete(`/campaigns/${campaignId}/offers/${offerId}/unlink`)
      toast.success("Offer Unlinked")
      queryClient.invalidateQueries({ queryKey: campaignsQueryKeys.all })
    } catch (err: any) {
      toast.error("Failed to unlink offer", { description: err.message })
    } finally {
      setUnlinkingId(null)
    }
  }

  if (isLoading || !campaign) {
    return (
      <div className="flex h-[400px] items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground animate-pulse">
          <CircleNotchIcon className="size-5 animate-spin text-primary" />
          Loading campaign details...
        </div>
      </div>
    )
  }

  const st = campaign.computedStatus || campaign.status

  const offerColumns = [
    {
      header: "Offer Name",
      accessor: (o: any) => (
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-foreground">{o.name}</div>
          <div className="text-[10px] text-muted-foreground">{o.slug}</div>
        </div>
      ),
    },
    {
      header: "Offer Type",
      accessor: (o: any) => (
        <Badge variant="outline" className="text-[10px] font-semibold">
          {o.offerType}
        </Badge>
      ),
    },
    {
      header: "Promo Code",
      accessor: (o: any) => (
        o.promoCode?.code ? (
          <code className="text-[11px] font-bold px-2 py-0.5 rounded bg-muted text-foreground">
            {o.promoCode.code}
          </code>
        ) : (
          <span className="text-[11px] text-muted-foreground italic">Auto-applied</span>
        )
      ),
    },
    {
      header: "Actions",
      accessor: (o: any) => (
        <div className="flex items-center gap-1">
          <Link href={`/offers/${o.id}`}>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 cursor-pointer" title="View Offer">
              <EyeIcon className="size-3.5 text-muted-foreground" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            disabled={unlinkingId === o.id}
            onClick={() => handleUnlinkOffer(o.id)}
            className="h-7 w-7 p-0 cursor-pointer"
            title="Unlink Offer from Campaign"
          >
            {unlinkingId === o.id ? (
              <CircleNotchIcon className="size-3.5 animate-spin" />
            ) : (
              <TrashIcon className="size-3.5 text-destructive" />
            )}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Campaign: ${campaign.name}`}
        description="View basic information, schedule, theme colors, banners, and linked promotional offers."
        backHref="/campaigns"
      >
        <Link href={`/campaigns/${campaign.id}/edit`}>
          <Button size="sm" variant="outline" className="cursor-pointer">
            <PencilIcon className="size-4 mr-1.5" /> Edit Campaign
          </Button>
        </Link>
      </PageHeader>

      {/* SUMMARY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 space-y-4 p-5">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-foreground">{campaign.name}</h3>
                <Badge variant="outline" className="text-[10px] font-bold">{campaign.type}</Badge>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  {st}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{campaign.shortDescription || "No short description provided."}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-muted-foreground font-semibold flex items-center gap-1 mb-1">
                <CalendarIcon className="size-3.5" /> Schedule Start
              </span>
              <p className="font-bold text-foreground">
                {campaign.startAt ? new Date(campaign.startAt).toLocaleString() : "Immediate"}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground font-semibold flex items-center gap-1 mb-1">
                <CalendarIcon className="size-3.5" /> Schedule End
              </span>
              <p className="font-bold text-foreground">
                {campaign.endAt ? new Date(campaign.endAt).toLocaleString() : "Never / No expiry"}
              </p>
            </div>
          </div>

          {/* STOREFRONT PREVIEW CARD */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
              <PaintBrushIcon className="size-4 text-primary" /> Storefront Customer Preview
            </h4>
            <CampaignPreviewCard
              content={campaign.content}
              theme={campaign.theme}
              badgeText={campaign.content?.promoBadge || String(campaign.type)}
            />
          </div>
        </Card>

        {/* LINKED OFFERS CARD */}
        <Card className="p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <TicketIcon className="size-4 text-primary" /> Linked Offers ({linkedOffers.length})
              </h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsLinkDialogOpen(true)}
                className="h-7 text-xs text-primary hover:text-primary cursor-pointer gap-1"
              >
                <PlusIcon className="size-3.5" /> Link Offer
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Offers associated with this marketing campaign.
            </p>

            {linkedOffers.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground border rounded-lg bg-muted/20 space-y-2">
                <p>No offers linked to this campaign yet.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsLinkDialogOpen(true)}
                  className="h-7 text-xs cursor-pointer"
                >
                  <PlusIcon className="size-3 mr-1" /> Link Existing Offer
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border border rounded-lg overflow-hidden">
                {linkedOffers.map((offer: any) => (
                  <div key={offer.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-muted/30">
                    <div>
                      <div className="font-bold text-foreground">{offer.name}</div>
                      <div className="text-[10px] text-muted-foreground">{offer.offerType}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnlinkOffer(offer.id)}
                      className="h-6 w-6 p-0 cursor-pointer text-destructive"
                      title="Unlink Offer"
                    >
                      <TrashIcon className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t flex flex-col gap-2">
            <Link href="/offers/create" className="w-full">
              <Button variant="outline" size="sm" className="w-full text-xs cursor-pointer">
                <PlusIcon className="size-3.5 mr-1" /> Create New Offer
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* LINK OFFER DIALOG */}
      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Link Offer to Campaign</DialogTitle>
            <DialogDescription>
              Select an existing offer from your master catalog to associate with '{campaign.name}'.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {availableOffersToLink.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                All existing offers are already linked, or no unlinked offers available.
              </p>
            ) : (
              <Select value={selectedOfferIdToLink} onValueChange={(val) => setSelectedOfferIdToLink(val || "")}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select an offer to link..." />
                </SelectTrigger>
                <SelectContent>
                  {availableOffersToLink.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name} ({o.offerType})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsLinkDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!selectedOfferIdToLink || isLinking}
              onClick={handleLinkOffer}
            >
              {isLinking && <CircleNotchIcon className="size-3.5 animate-spin mr-1" />}
              Link Offer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
