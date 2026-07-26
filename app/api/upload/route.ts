import { NextResponse } from "next/server"
import path from "path"
import fs from "fs"
import { validateGlbBuffer } from "@/lib/db/artifacts-store"

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024 // 100 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const fileType = formData.get("type") as string | null // 'glb' | 'cover' | 'audio'

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `File size exceeds maximum limit of 100 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB)` },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Security Validation for GLB
    if (fileType === "glb" || file.name.endsWith(".glb")) {
      const ext = path.extname(file.name).toLowerCase()
      if (ext !== ".glb") {
        return NextResponse.json({ error: "Only .glb file extensions are allowed for 3D models." }, { status: 400 })
      }

      const validation = validateGlbBuffer(buffer)
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error || "Invalid GLB file" }, { status: 400 })
      }
    }

    const sanitizedFilename = file.name
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "_")
      .replace(/_+/g, "_")
    const filename = `${Date.now()}_${sanitizedFilename}`

    // Em ambientes serverless (Vercel), a pasta /public/uploads não é gravável no sistema de arquivos estático.
    // Usamos a pasta /tmp temporária do sistema operacional.
    const isVercel = !!process.env.VERCEL
    const uploadsDir = isVercel
      ? path.join("/tmp", "uploads")
      : path.join(process.cwd(), "public", "uploads")

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }

    const filePath = path.join(uploadsDir, filename)
    fs.writeFileSync(filePath, buffer)

    const publicUrl = isVercel ? `/api/uploads/${filename}` : `/uploads/${filename}`

    return NextResponse.json({
      url: publicUrl,
      filename,
      size: file.size,
    })
  } catch (err: any) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: err.message || "Failed to upload file" }, { status: 500 })
  }
}
