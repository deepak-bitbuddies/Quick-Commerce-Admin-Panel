"use client"

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { MagnifyingGlassIcon, CheckIcon, XIcon, FunnelIcon } from "@phosphor-icons/react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/axios"
import { useCategoriesQuery } from "@/modules/categories"

interface ProductItem {
  id: string;
  _id?: string;
  name: string;
  sku?: string;
  price?: number;
  categoryId?: string | { id: string; name: string };
  categoryName?: string;
}

interface OfferProductPickerProps {
  selectedProductIds: string[];
  onChange: (ids: string[]) => void;
}

export function OfferProductPicker({ selectedProductIds, onChange }: OfferProductPickerProps) {
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState<string>("ALL")
  const [page, setPage] = useState(1)

  const { data: categoriesData } = useCategoriesQuery({ page: 1, pageSize: 100 })
  const categories = categoriesData?.nodes || []

  // Fetch paginated products from server
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["offer-product-picker", search, categoryId, page],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set("page", String(page))
      params.set("limit", "8")
      if (search.trim()) params.set("search", search.trim())
      if (categoryId !== "ALL") params.set("categoryId", categoryId)

      const res = await api.get<{
        success: boolean;
        data: ProductItem[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }>(`/products?${params.toString()}`)

      return res.data
    },
  })

  const products = productsData?.data || []
  const totalPages = productsData?.totalPages || 1

  const toggleSelect = (id: string) => {
    if (selectedProductIds.includes(id)) {
      onChange(selectedProductIds.filter((pId) => pId !== id))
    } else {
      onChange([...selectedProductIds, id])
    }
  }

  const handleSelectAllOnPage = () => {
    const pageIds = products.map((p) => p.id || p._id!)
    const combined = Array.from(new Set([...selectedProductIds, ...pageIds]))
    onChange(combined)
  }

  const handleClearAll = () => {
    onChange([])
  }

  return (
    <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
            Select Products ({selectedProductIds.length} selected)
          </h4>
          <p className="text-[11px] text-muted-foreground">
            Search by product name, SKU, or filter by category to apply offer.
          </p>
        </div>

        {selectedProductIds.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="h-7 text-xs text-destructive hover:text-destructive cursor-pointer"
          >
            Clear Selected ({selectedProductIds.length})
          </Button>
        )}
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="relative sm:col-span-2">
          <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search product name or SKU..."
            className="pl-8 text-xs h-8"
          />
        </div>

        <Select
          value={categoryId}
          onValueChange={(val) => {
            setCategoryId(val || "ALL")
            setPage(1)
          }}
        >
          <SelectTrigger className="text-xs h-8">
            <FunnelIcon className="size-3.5 mr-1 text-muted-foreground" />
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* PRODUCTS LIST TABLE */}
      <div className="border rounded-md bg-background overflow-hidden max-h-60 overflow-y-auto divide-y divide-border">
        {isLoading ? (
          <div className="p-6 text-center text-xs text-muted-foreground animate-pulse">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No matching products found.
          </div>
        ) : (
          products.map((product) => {
            const pId = product.id || product._id!
            const isSelected = selectedProductIds.includes(pId)

            return (
              <div
                key={pId}
                onClick={() => toggleSelect(pId)}
                className={`p-2.5 flex items-center justify-between cursor-pointer hover:bg-muted/40 transition-colors ${
                  isSelected ? "bg-primary/5 dark:bg-primary/10" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div
                    className={`size-4 rounded border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-input"
                    }`}
                  >
                    {isSelected && <CheckIcon className="size-3 stroke-[3]" />}
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{product.name}</div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      {product.sku && <span>SKU: {product.sku}</span>}
                      {product.price && <span>₹{product.price}</span>}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <Badge variant="secondary" className="text-[9px] px-1.5 py-0 font-semibold shrink-0">
                    Selected
                  </Badge>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* PAGINATION FOOTER */}
      <div className="flex items-center justify-between text-xs pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSelectAllOnPage}
          disabled={products.length === 0}
          className="h-7 text-[11px] cursor-pointer"
        >
          Select All on Page ({products.length})
        </Button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="h-7 text-xs px-2 cursor-pointer"
          >
            Prev
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-7 text-xs px-2 cursor-pointer"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
