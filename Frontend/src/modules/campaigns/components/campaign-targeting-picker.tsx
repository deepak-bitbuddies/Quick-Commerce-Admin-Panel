"use client"

import React, { useState } from "react"
import { Controller, useFormContext } from "react-hook-form"
import { MagnifyingGlassIcon, CheckIcon, PackageIcon, SquaresFourIcon, StorefrontIcon } from "@phosphor-icons/react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useCategoriesQuery } from "@/modules/categories/hooks/use-categories"
import { useProductsQuery } from "@/modules/products/hooks/use-products"
import { ApplicabilityType } from "../enums/campaign"
import type { CampaignFormValues } from "../schema/campaign-schema"

export function CampaignTargetingPicker() {
  const { control, watch, setValue } = useFormContext<CampaignFormValues>()
  const applicabilityType = watch("applicability.type")
  const selectedCategoryIds = watch("applicability.categoryIds") || []
  const selectedProductIds = watch("applicability.productIds") || []

  // Category search
  const [categorySearch, setCategorySearch] = useState("")
  const { data: categoriesData, isLoading: isCategoriesLoading } = useCategoriesQuery({ page: 1, pageSize: 100 })

  // Product server-side query state
  const [productPage, setProductPage] = useState(1)
  const [productSearch, setProductSearch] = useState("")
  const [filterCategoryId, setFilterCategoryId] = useState<string | undefined>(undefined)

  const { data: productsData, isLoading: isProductsLoading } = useProductsQuery({
    page: productPage,
    pageSize: 10,
    search: productSearch || undefined,
    categoryId: filterCategoryId || undefined,
  })

  const totalProducts = productsData?.meta?.total ?? 0

  const filteredCategories = categoriesData?.nodes?.filter((cat: any) =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  ) ?? []

  const toggleCategory = (catId: string) => {
    if (selectedCategoryIds.includes(catId)) {
      setValue("applicability.categoryIds", selectedCategoryIds.filter((id) => id !== catId))
    } else {
      setValue("applicability.categoryIds", [...selectedCategoryIds, catId])
    }
  }

  const toggleProduct = (prodId: string) => {
    if (selectedProductIds.includes(prodId)) {
      setValue("applicability.productIds", selectedProductIds.filter((id) => id !== prodId))
    } else {
      setValue("applicability.productIds", [...selectedProductIds, prodId])
    }
  }

  const selectAllVisibleProducts = () => {
    if (!productsData?.products) return
    const visibleIds = productsData.products.map((p: any) => p.id)
    const combined = Array.from(new Set([...selectedProductIds, ...visibleIds]))
    setValue("applicability.productIds", combined)
  }

  const clearProductSelection = () => {
    setValue("applicability.productIds", [])
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-bold text-foreground">
          Applicability Scope *
        </label>
        <Controller
          name="applicability.type"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => field.onChange(ApplicabilityType.ENTIRE_STORE)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                  field.value === ApplicabilityType.ENTIRE_STORE
                    ? "border-primary bg-primary/5 text-primary font-bold ring-2 ring-primary/20"
                    : "border-border hover:border-muted-foreground/30 bg-card text-muted-foreground"
                }`}
              >
                <StorefrontIcon className="size-5 mb-1.5 text-primary" />
                <span className="text-xs font-semibold">Entire Store</span>
                <span className="text-[10px] opacity-75 mt-0.5">All products eligible</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange(ApplicabilityType.SELECTED_CATEGORIES)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                  field.value === ApplicabilityType.SELECTED_CATEGORIES
                    ? "border-primary bg-primary/5 text-primary font-bold ring-2 ring-primary/20"
                    : "border-border hover:border-muted-foreground/30 bg-card text-muted-foreground"
                }`}
              >
                <SquaresFourIcon className="size-5 mb-1.5 text-primary" />
                <span className="text-xs font-semibold">Selected Categories</span>
                <span className="text-[10px] opacity-75 mt-0.5">Target specific category groups</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange(ApplicabilityType.SELECTED_PRODUCTS)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                  field.value === ApplicabilityType.SELECTED_PRODUCTS
                    ? "border-primary bg-primary/5 text-primary font-bold ring-2 ring-primary/20"
                    : "border-border hover:border-muted-foreground/30 bg-card text-muted-foreground"
                }`}
              >
                <PackageIcon className="size-5 mb-1.5 text-primary" />
                <span className="text-xs font-semibold">Individual Products</span>
                <span className="text-[10px] opacity-75 mt-0.5">Target specific items & SKUs</span>
              </button>
            </div>
          )}
        />
      </div>

      {/* CATEGORY TARGETING SELECTOR */}
      {applicabilityType === ApplicabilityType.SELECTED_CATEGORIES && (
        <div className="space-y-3 rounded-lg border p-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <SquaresFourIcon className="size-4 text-primary" /> Select Categories ({selectedCategoryIds.length} selected)
            </h4>
            <span className="text-[11px] text-muted-foreground">
              All products under selected categories will receive this offer.
            </span>
          </div>

          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Search categories by name..."
              className="pl-8 text-xs h-9"
            />
          </div>

          <div className="max-h-52 overflow-y-auto rounded-md border bg-card p-2 divide-y divide-border">
            {isCategoriesLoading ? (
              <div className="p-4 text-center text-xs text-muted-foreground animate-pulse">Loading categories...</div>
            ) : filteredCategories.length === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">No categories match your search.</div>
            ) : (
              filteredCategories.map((cat: any) => {
                const isSelected = selectedCategoryIds.includes(cat.id)
                return (
                  <div
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className="flex items-center justify-between py-2 px-2 hover:bg-accent/50 cursor-pointer rounded"
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox checked={isSelected} onCheckedChange={() => toggleCategory(cat.id)} />
                      <span className="text-xs font-medium text-foreground">{cat.name}</span>
                    </div>
                    {isSelected && <CheckIcon className="size-4 text-primary font-bold" />}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* INDIVIDUAL PRODUCT TARGETING SELECTOR */}
      {applicabilityType === ApplicabilityType.SELECTED_PRODUCTS && (
        <div className="space-y-3 rounded-lg border p-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <PackageIcon className="size-4 text-primary" /> Individual Products Selector ({selectedProductIds.length} selected)
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Search and select individual items from catalog.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={selectAllVisibleProducts} className="h-7 text-xs px-2 cursor-pointer">
                Select Visible
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={clearProductSelection} className="h-7 text-xs px-2 text-destructive hover:text-destructive cursor-pointer">
                Clear All
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                value={productSearch}
                onChange={(e) => {
                  setProductSearch(e.target.value)
                  setProductPage(1)
                }}
                placeholder="Search products by name or SKU..."
                className="pl-8 text-xs h-9"
              />
            </div>
            <Select
              value={filterCategoryId || "all"}
              onValueChange={(val: string | null) => {
                setFilterCategoryId(!val || val === "all" ? undefined : val)
                setProductPage(1)
              }}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categoriesData?.nodes?.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-10 text-center">Select</TableHead>
                  <TableHead className="text-xs">Product Name</TableHead>
                  <TableHead className="text-xs">Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isProductsLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground animate-pulse">
                      Loading catalog products...
                    </TableCell>
                  </TableRow>
                ) : productsData?.products?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground">
                      No products found matching filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  productsData?.products?.map((prod: any) => {
                    const isSelected = selectedProductIds.includes(prod.id)
                    return (
                      <TableRow
                        key={prod.id}
                        onClick={() => toggleProduct(prod.id)}
                        className="cursor-pointer hover:bg-accent/40"
                      >
                        <TableCell className="text-center">
                          <Checkbox checked={isSelected} onCheckedChange={() => toggleProduct(prod.id)} />
                        </TableCell>
                        <TableCell className="font-medium text-xs">
                          <div className="flex items-center gap-2">
                            {prod.primaryImage ? (
                              <img src={prod.primaryImage} alt="" className="size-6 rounded object-cover border" />
                            ) : (
                              <PackageIcon className="size-5 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-semibold text-foreground">{prod.name}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          <span className="inline-block px-2 py-0.5 rounded bg-muted text-[10px] font-medium">
                            {categoriesData?.nodes?.find((c: any) => c.id === prod.categoryId)?.name || "Category"}
                          </span>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* SERVER PAGINATION */}
          {totalProducts > 10 && (
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-muted-foreground">
                Showing {((productPage - 1) * 10) + 1}–{Math.min(productPage * 10, totalProducts)} of {totalProducts} products
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={productPage <= 1}
                  onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                  className="h-7 text-xs px-2 cursor-pointer"
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={productPage * 10 >= totalProducts}
                  onClick={() => setProductPage((p) => p + 1)}
                  className="h-7 text-xs px-2 cursor-pointer"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
