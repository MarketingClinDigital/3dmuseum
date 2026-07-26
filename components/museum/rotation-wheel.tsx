"use client"

import React, { useRef, useState, useEffect } from "react"
import { Compass } from "lucide-react"

interface RotationWheelProps {
  onRotate: (delta: { x: number; y: number }) => void
}

export function RotationWheel({ onRotate }: RotationWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [rotationAngle, setRotationAngle] = useState(0)
  const touchIdRef = useRef<number | null>(null)
  const lastTouchRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  const handleStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchIdRef.current !== null) return
    const touch = e.changedTouches[0]
    if (!touch) return

    touchIdRef.current = touch.identifier
    lastTouchRef.current = { x: touch.clientX, y: touch.clientY }
    setActive(true)
  }

  useEffect(() => {
    const handleMove = (e: TouchEvent) => {
      if (touchIdRef.current === null) return

      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i]
        if (touch.identifier === touchIdRef.current) {
          const deltaX = touch.clientX - lastTouchRef.current.x
          const deltaY = touch.clientY - lastTouchRef.current.y

          lastTouchRef.current = { x: touch.clientX, y: touch.clientY }

          // Accumulate visual wheel rotation angle
          setRotationAngle((prev) => (prev + deltaX * 1.5) % 360)

          // Trigger camera rotation
          onRotate({ x: deltaX * 1.8, y: deltaY * 1.8 })
        }
      }
    }

    const handleEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i]
        if (touch.identifier === touchIdRef.current) {
          touchIdRef.current = null
          setActive(false)
        }
      }
    }

    window.addEventListener("touchmove", handleMove, { passive: false })
    window.addEventListener("touchend", handleEnd)
    window.addEventListener("touchcancel", handleEnd)

    return () => {
      window.removeEventListener("touchmove", handleMove)
      window.removeEventListener("touchend", handleEnd)
      window.removeEventListener("touchcancel", handleEnd)
    }
  }, [onRotate])

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1 select-none touch-none">
      <div
        ref={wheelRef}
        onTouchStart={handleStart}
        className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/40 bg-black/40 backdrop-blur-md shadow-2xl transition-all ${
          active ? "scale-105 border-primary ring-2 ring-primary/40 bg-black/60" : ""
        }`}
      >
        {/* Outer Ring markings */}
        <div
          className="absolute inset-1 rounded-full border border-dashed border-white/30 transition-transform duration-75"
          style={{ transform: `rotate(${rotationAngle}deg)` }}
        />

        {/* Center Knob with Compass Icon */}
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white shadow-inner border border-white/40">
          <Compass className={`h-6 w-6 text-white transition-transform ${active ? "animate-pulse" : ""}`} />
        </div>

        <div className="pointer-events-none absolute bottom-2 text-[9px] uppercase font-bold text-white/50 tracking-wider">
          Look Wheel
        </div>
      </div>
    </div>
  )
}
