"use client"

import { useEffect, useState } from "react"
import MuseumExperience from "@/components/museum/museum-experience"

export default function Page() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p className="animate-pulse text-sm uppercase tracking-[0.2em] text-muted-foreground">
          Carregando galeria…
        </p>
      </div>
    )
  }

  return <MuseumExperience />
}
