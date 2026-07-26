import { NextResponse } from "next/server"
import path from "path"
import fs from "fs"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params
    const sanitizedFilename = path.basename(filename)

    const isVercel = !!process.env.VERCEL
    const filePath = isVercel
      ? path.join("/tmp", "uploads", sanitizedFilename)
      : path.join(process.cwd(), "public", "uploads", sanitizedFilename)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const fileBuffer = fs.readFileSync(filePath)
    
    let contentType = "application/octet-stream"
    if (sanitizedFilename.endsWith(".glb")) contentType = "model/gltf-binary"
    else if (sanitizedFilename.endsWith(".jpg") || sanitizedFilename.endsWith(".jpeg")) contentType = "image/jpeg"
    else if (sanitizedFilename.endsWith(".png")) contentType = "image/png"
    else if (sanitizedFilename.endsWith(".mp3")) contentType = "audio/mpeg"

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
