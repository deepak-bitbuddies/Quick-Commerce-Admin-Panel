import { NextResponse, type NextRequest } from "next/server"
import { v2 as cloudinary } from "cloudinary"

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ message: "No file uploaded" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Check if Cloudinary is configured
    const isCloudinaryConfigured =
      Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
      process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
      Boolean(process.env.CLOUDINARY_API_KEY) &&
      Boolean(process.env.CLOUDINARY_API_SECRET)

    if (isCloudinaryConfigured) {
      try {
        const uploadResult = await new Promise<any>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: "quick-commerce",
              resource_type: "auto",
            },
            (error, result) => {
              if (error) {
                reject(error)
              } else {
                resolve(result)
              }
            }
          )
          uploadStream.end(buffer)
        })

        return NextResponse.json({ url: uploadResult.secure_url })
      } catch (cloudError: any) {
        console.warn("Cloudinary upload failed, using fallback base64 Data URL:", cloudError?.message)
      }
    }

    // Fallback: Convert file to Base64 Data URL so local/dev upload NEVER fails with 500
    const mimeType = file.type || "image/png"
    const base64Data = buffer.toString("base64")
    const dataUrl = `data:${mimeType};base64,${base64Data}`

    return NextResponse.json({ url: dataUrl })
  } catch (error: any) {
    console.error("File upload error:", error)
    return NextResponse.json(
      { message: "File upload failed", error: error?.message || "Unknown error" },
      { status: 500 }
    )
  }
}
