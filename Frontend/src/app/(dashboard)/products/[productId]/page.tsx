import { use } from "react"
import { ProductDetailPage } from "@/modules/products"

interface PageProps {
  params: Promise<{ productId: string }>
}

export default function ProductDetailRoute({ params }: PageProps) {
  const { productId } = use(params)
  return <ProductDetailPage productId={productId} />
}
