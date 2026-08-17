import { NextResponse, type NextRequest } from "next/server"
import { getAccessToken } from "@/lib/auth/session"

const BACKEND_URL = process.env.BACKEND_API_URL || process.env.BACKEND_URL || "http://localhost:4000"

async function proxyRequest(request: NextRequest, params: { path?: string[] }) {
  try {
    const token = await getAccessToken()

    const pathSegment = params.path ? `/${params.path.join("/")}` : ""
    const { searchParams } = new URL(request.url)
    const queryString = searchParams.toString()
    const targetUrl = `${BACKEND_URL}/api/v1/admin/campaign-types${pathSegment}${queryString ? `?${queryString}` : ""}`

    const headers: Record<string, string> = {}

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const method = request.method
    const body = ["GET", "HEAD", "DELETE"].includes(method)
      ? undefined
      : await request.text()

    if (body) {
      headers["Content-Type"] = "application/json"
    }

    const res = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
    })

    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to proxy request" },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = await params
  return proxyRequest(request, p)
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = await params
  return proxyRequest(request, p)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = await params
  return proxyRequest(request, p)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = await params
  return proxyRequest(request, p)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = await params
  return proxyRequest(request, p)
}
