"use client"

import React, { useRef, useState, useEffect } from "react"
import { Eye, LogOut } from "lucide-react"

interface TouchControlsProps {
  onMove: (move: { x: number; y: number }) => void
  onRotate: (delta: { x: number; y: number }) => void
  onExamine?: () => void
  onExit?: () => void
  hasActiveArtwork?: boolean
  activeArtworkTitle?: string | null
}

export function TouchControls({
  onMove,
  onRotate,
  onExamine,
  onExit,
  hasActiveArtwork,
  activeArtworkTitle,
}: TouchControlsProps) {
  // Joystick state
  const joystickContainerRef = useRef<HTMLDivElement>(null)
  const [joystickActive, setJoystickActive] = useState(false)
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 })
  const joystickTouchIdRef = useRef<number | null>(null)
  const joystickCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  // Touch look state
  const lookTouchIdRef = useRef<number | null>(null)
  const lastLookPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  // Joystick touch handlers
  const handleJoystickStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (joystickTouchIdRef.current !== null) return
    const touch = e.changedTouches[0]
    if (!touch || !joystickContainerRef.current) return

    const rect = joystickContainerRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    joystickTouchIdRef.current = touch.identifier
    joystickCenterRef.current = { x: centerX, y: centerY }
    setJoystickActive(true)
    updateJoystick(touch.clientX, touch.clientY, centerX, centerY, rect.width / 2)
  }

  const updateJoystick = (
    clientX: number,
    clientY: number,
    centerX: number,
    centerY: number,
    maxRadius: number
  ) => {
    const dx = clientX - centerX
    const dy = clientY - centerY
    const dist = Math.hypot(dx, dy)
    const clampRadius = Math.min(dist, maxRadius)
    const angle = Math.atan2(dy, dx)

    const posX = Math.cos(angle) * clampRadius
    const posY = Math.sin(angle) * clampRadius

    setJoystickPos({ x: posX, y: posY })

    // Normalized move vector: x (-1 to +1), y (-1 backward, +1 forward)
    const normalizedX = posX / maxRadius
    const normalizedY = -(posY / maxRadius)

    onMove({ x: normalizedX, y: normalizedY })
  }

  // Handle global touch move & end for joystick & look
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i]

        // Joystick update
        if (
          touch.identifier === joystickTouchIdRef.current &&
          joystickContainerRef.current
        ) {
          const rect = joystickContainerRef.current.getBoundingClientRect()
          updateJoystick(
            touch.clientX,
            touch.clientY,
            joystickCenterRef.current.x,
            joystickCenterRef.current.y,
            rect.width / 2
          )
        }

        // Touch Look update
        if (touch.identifier === lookTouchIdRef.current) {
          const deltaX = touch.clientX - lastLookPosRef.current.x
          const deltaY = touch.clientY - lastLookPosRef.current.y
          lastLookPosRef.current = { x: touch.clientX, y: touch.clientY }

          onRotate({ x: deltaX, y: deltaY })
        }
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i]

        if (touch.identifier === joystickTouchIdRef.current) {
          joystickTouchIdRef.current = null
          setJoystickActive(false)
          setJoystickPos({ x: 0, y: 0 })
          onMove({ x: 0, y: 0 })
        }

        if (touch.identifier === lookTouchIdRef.current) {
          lookTouchIdRef.current = null
        }
      }
    }

    window.addEventListener("touchmove", handleTouchMove, { passive: false })
    window.addEventListener("touchend", handleTouchEnd)
    window.addEventListener("touchcancel", handleTouchEnd)

    return () => {
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("touchend", handleTouchEnd)
      window.removeEventListener("touchcancel", handleTouchEnd)
    }
  }, [onMove, onRotate])

  // Look Zone Touch Start
  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return
    const touch = e.changedTouches[0]
    if (!touch) return

    lookTouchIdRef.current = touch.identifier
    lastLookPosRef.current = { x: touch.clientX, y: touch.clientY }
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none overflow-hidden touch-none">
      {/* Right side Touch Look Zone */}
      <div
        className="pointer-events-auto absolute right-0 top-0 h-full w-1/2"
        onTouchStart={handleLookStart}
      />

      {/* Top Left Look Overlay Hint */}
      <div className="pointer-events-none absolute top-4 left-4 rounded-lg bg-black/40 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-md border border-white/10">
        Arraste a tela para olhar ao redor
      </div>

      {/* Exit / Menu Button */}
      {onExit && (
        <button
          onClick={onExit}
          className="pointer-events-auto absolute top-4 right-4 flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/60 px-3 py-2 text-xs font-medium text-white backdrop-blur-md active:bg-black/80 transition-colors shadow-lg"
        >
          <LogOut className="h-4 w-4" />
          <span>Sair</span>
        </button>
      )}

      {/* Bottom Left Virtual Joystick */}
      <div className="pointer-events-auto absolute bottom-8 left-6 flex items-center justify-center">
        <div
          ref={joystickContainerRef}
          onTouchStart={handleJoystickStart}
          className="relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-white/40 bg-black/30 backdrop-blur-md shadow-2xl"
        >
          {/* Inner Knob */}
          <div
            className={`h-12 w-12 rounded-full border border-white/60 bg-white/40 shadow-inner transition-transform duration-75 ${
              joystickActive ? "scale-110 bg-white/70" : ""
            }`}
            style={{
              transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)`,
            }}
          />
          <div className="pointer-events-none absolute text-[10px] uppercase font-bold text-white/40 tracking-wider">
            Andar
          </div>
        </div>
      </div>

      {/* Bottom Action Button for Examining Artwork on Mobile */}
      {hasActiveArtwork && onExamine && (
        <div className="pointer-events-auto absolute bottom-8 right-6 flex flex-col items-end gap-2">
          {activeArtworkTitle && (
            <div className="max-w-[180px] rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white/90 truncate backdrop-blur-sm border border-white/10">
              {activeArtworkTitle}
            </div>
          )}
          <button
            onClick={onExamine}
            className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-2xl active:scale-95 transition-transform"
          >
            <Eye className="h-5 w-5" />
            <span>Examinar 3D</span>
          </button>
        </div>
      )}
    </div>
  )
}
