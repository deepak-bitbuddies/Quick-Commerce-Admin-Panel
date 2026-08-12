import axios, { type AxiosError } from "axios"

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  timeout: 15_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

export interface ApiErrorPayload {
  message: string
  status?: number
  code?: string
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; code?: string }>) => {
    // Session cookie missing/invalid: clear it server-side before navigating
    // to /login. The stale cookie has to be gone *before* the /login request
    // reaches proxy.ts — otherwise the middleware still sees a cookie present,
    // treats the request as an authenticated user visiting a public path, and
    // bounces it back to "/", which fetches again, 401s again, and loops
    // between "/" and "/login" instead of ever reaching the login form.
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      window.location.pathname !== "/login"
    ) {
      fetch("/api/auth/logout", { method: "POST" })
        .catch(() => {})
        .finally(() => {
          window.location.href = "/login"
        })
    }

    const payload: ApiErrorPayload = {
      message:
        error.response?.data?.message ?? error.message ?? "Something went wrong. Please try again.",
      status: error.response?.status,
      code: error.response?.data?.code,
    }

    return Promise.reject(payload)
  }
)

export default api
