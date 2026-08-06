"use client"

import React, { useRef, useState } from "react"
import { UploadSimpleIcon, TrashIcon, CircleNotchIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ImageUploaderProps {
  value?: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  error?: string
  onUploadStateChange?: (isUploading: boolean) => void
}

export function ImageUploader({
  value,
  onChange,
  label,
  placeholder = "Drop Files here or click to upload",
  error,
  onUploadStateChange,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.")
      return
    }

    setIsUploading(true)
    onUploadStateChange?.(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()
      onChange(data.url)
    } catch (err: any) {
      console.error(err)
      alert("Failed to upload image to server.")
    } finally {
      setIsUploading(false)
      onUploadStateChange?.(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true)
    } else if (e.type === "dragleave") {
      setIsDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleContainerClick = () => {
    if (isUploading) return
    fileInputRef.current?.click()
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const hasImage = Boolean(value && (value.startsWith("data:image/") || value.startsWith("http") || value.startsWith("/")))

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
      )}

      {hasImage ? (
        <div className="relative group rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-center h-[140px] transition-all">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label || "Uploaded Image"}
            className="h-full w-full object-contain p-2"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRemove}
              className="gap-1.5 cursor-pointer"
            >
              <TrashIcon className="size-4" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={handleContainerClick}
          className={cn(
            "border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all min-h-[140px] group",
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-zinc-200 dark:border-zinc-800 hover:border-primary/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/30",
            error && "border-destructive/50 hover:border-destructive/60",
            isUploading && "pointer-events-none opacity-60"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={isUploading}
          />
          {isUploading ? (
            <CircleNotchIcon className="size-6 animate-spin text-primary" />
          ) : (
            <UploadSimpleIcon className="size-6 text-zinc-400 group-hover:text-primary transition-colors" />
          )}
          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 text-center transition-colors group-hover:text-zinc-800 dark:group-hover:text-zinc-200">
            {isUploading ? "Uploading file..." : placeholder}
          </span>
          <span className="text-[9px] text-zinc-400 text-center font-normal">
            Supports JPEG, PNG, WEBP, SVG
          </span>
        </div>
      )}

      {error && (
        <p className="text-[11px] font-medium text-destructive mt-1">
          {error}
        </p>
      )}
    </div>
  )
}
