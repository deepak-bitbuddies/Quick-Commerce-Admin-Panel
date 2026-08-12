export const productsQueryKeys = {
  all: ["products"] as const,
  lists: () => [...productsQueryKeys.all, "list"] as const,
  list: (filters: unknown) => [...productsQueryKeys.lists(), filters] as const,
  details: () => [...productsQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...productsQueryKeys.details(), id] as const,
  stats: () => [...productsQueryKeys.all, "stats"] as const,
  variantDetails: () => [...productsQueryKeys.all, "variant-detail"] as const,
  variantDetail: (variantId: string) => [...productsQueryKeys.variantDetails(), variantId] as const,
  histories: () => [...productsQueryKeys.all, "history"] as const,
  history: (variantId: string) => [...productsQueryKeys.histories(), variantId] as const,
  faqsAll: () => [...productsQueryKeys.all, "faqs-all"] as const,
  faqs: (productId: string) => [...productsQueryKeys.all, "faqs", productId] as const,
  reviewsAll: () => [...productsQueryKeys.all, "reviews-all"] as const,
  reviews: (productId: string) => [...productsQueryKeys.all, "reviews", productId] as const,
}

export const badgesQueryKeys = {
  all: ["badges"] as const,
  lists: () => [...badgesQueryKeys.all, "list"] as const,
  list: (filters: unknown) => [...badgesQueryKeys.lists(), filters] as const,
  details: () => [...badgesQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...badgesQueryKeys.details(), id] as const,
}
