"use client"

import React, { useState } from "react"
import { DesktopIcon, DeviceMobileIcon, SparkleIcon, ArrowRightIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import type { CampaignTheme, CampaignContent } from "../types/campaign"

interface CampaignPreviewCardProps {
  content: Partial<CampaignContent>
  theme?: Partial<CampaignTheme>
  badgeText?: string
}

export function CampaignPreviewCard({ content, theme, badgeText }: CampaignPreviewCardProps) {
  const [deviceView, setDeviceView] = useState<"desktop" | "mobile">("desktop")

  const primaryColor = theme?.primaryColor || "#F59E0B"
  const secondaryColor = theme?.secondaryColor || "#D97706"
  const backgroundColor = theme?.backgroundColor || "#FFFBEB"
  const textColor = theme?.textColor || "#1F2937"
  const buttonColor = theme?.buttonColor || "#F59E0B"
  const buttonTextColor = theme?.buttonTextColor || "#FFFFFF"
  const borderRadius = theme?.borderRadius || "0.5rem"

  const bannerImg = deviceView === "mobile" 
    ? (content?.mobileBanner || content?.desktopBanner)
    : (content?.desktopBanner || content?.mobileBanner)

  return (
    <div className="space-y-3 rounded-lg border p-4 bg-zinc-900 text-white">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <SparkleIcon className="size-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Live Customer Storefront Preview
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-md bg-zinc-800 p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`h-7 px-2 text-xs font-medium ${deviceView === "desktop" ? "bg-amber-500 text-white font-bold" : "text-zinc-400 hover:text-white"}`}
            onClick={() => setDeviceView("desktop")}
          >
            <DesktopIcon className="size-3.5 mr-1" /> Desktop
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`h-7 px-2 text-xs font-medium ${deviceView === "mobile" ? "bg-amber-500 text-white font-bold" : "text-zinc-400 hover:text-white"}`}
            onClick={() => setDeviceView("mobile")}
          >
            <DeviceMobileIcon className="size-3.5 mr-1" /> Mobile
          </Button>
        </div>
      </div>

      <div className="flex justify-center p-2">
        <div
          style={{
            maxWidth: deviceView === "mobile" ? "340px" : "100%",
            width: "100%",
            backgroundColor,
            color: textColor,
            borderRadius,
          }}
          className="relative overflow-hidden border shadow-lg transition-all duration-300"
        >
          {bannerImg ? (
            <div className="relative h-44 w-full bg-zinc-200 dark:bg-zinc-800">
              <img
                src={bannerImg}
                alt={content?.headline || "Campaign Banner"}
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to top, ${backgroundColor} 10%, transparent 90%)`,
                }}
              />
            </div>
          ) : null}

          <div className="p-5 space-y-3">
            {content?.promoBadge || badgeText ? (
              <span
                style={{ backgroundColor: primaryColor, color: buttonTextColor }}
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shadow-sm"
              >
                {content?.promoBadge || badgeText}
              </span>
            ) : null}

            <div>
              <h2
                style={{ color: primaryColor }}
                className="text-lg font-black tracking-tight leading-snug"
              >
                {content?.headline || "Your Campaign Headline Here"}
              </h2>
              {content?.subtitle ? (
                <p style={{ color: secondaryColor }} className="text-xs font-bold mt-0.5">
                  {content.subtitle}
                </p>
              ) : null}
            </div>

            {content?.description ? (
              <p className="text-xs leading-relaxed opacity-90">
                {content.description}
              </p>
            ) : null}

            <div className="pt-2">
              <button
                type="button"
                style={{
                  backgroundColor: buttonColor,
                  color: buttonTextColor,
                  borderRadius,
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold shadow transition-transform hover:scale-105"
              >
                <span>{content?.ctaText || "Shop Now"}</span>
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
