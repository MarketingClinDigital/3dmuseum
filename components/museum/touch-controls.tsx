"use client"

import React, { useRef, useState, useEffect } from "react"
import { Eye, LogOut, ShieldCheck, Gamepad2, Disc } from "lucide-react"
import { ButtonNavigation } from "./button-navigation"
import { RotationWheel } from "./rotation-wheel"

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
  // Control Mode: 'joystick' or 'buttons'
  const [controlMode, setControlMode] = useState<"joystick" | "buttons">("joystick")

  // Joystick state
  const joystickContainerRef = useRef<HTMLDivElement>(null)
  const [joystickActive, setJoystickActive] = useState(false)
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 })
  const joystickTouchIdRef = useRef<number | null>(null)
  const joystickCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  // Touch look state (for dragging upper/right screen)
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

    // Normalized move vector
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
          controlMode === "joystick" &&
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
  }, [onMove, onRotate, controlMode])

  // Look Zone Touch Start
  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return
    const touch = e.changedTouches[0]
    if (!touch) return

    lookTouchIdRef.current = touch.identifier
    lastLookPosRef.current = { x: touch.clientX, y: touch.clientY }
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-40 select-none overflow-hidden touch-none">
      {/* Upper Right Touch Look Drag Zone */}
      <div
        className="pointer-events-auto absolute right-0 top-16 h-1/2 w-full sm:w-1/2"
        onTouchStart={handleLookStart}
      />

      {/* Top Header Bar during active tour (iOS Safe Area top aware) */}
      <div className="pointer-events-auto absolute top-[calc(0.5rem+env(safe-area-inset-top,0px))] sm:top-4 left-3 right-3 sm:left-4 sm:right-4 flex items-center justify-between z-50">
        {/* Admin Link Button */}
        <a
          href="/admin"
          className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/70 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-semibold text-white backdrop-blur-md hover:bg-black/90 transition-colors shadow-xl"
        >
          <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
          <span>Admin Panel</span>
        </a>

        {/* Right Action Group: Mode Switcher & Exit */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Mode Switcher: Joystick vs Buttons */}
          <div className="flex rounded-lg border border-white/20 bg-black/60 p-0.5 backdrop-blur-md">
            <button
              onClick={() => setControlMode("joystick")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 sm:px-2.5 sm:py-1.5 text-[10px] sm:text-[11px] font-medium transition-colors ${
                controlMode === "joystick"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-white/70 hover:text-white"
              }`}
              title="Joystick Mode"
            >
              <Disc className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>Joystick</span>
            </button>
            <button
              onClick={() => setControlMode("buttons")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 sm:px-2.5 sm:py-1.5 text-[10px] sm:text-[11px] font-medium transition-colors ${
                controlMode === "buttons"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-white/70 hover:text-white"
              }`}
              title="Button Navigation (D-Pad)"
            >
              <Gamepad2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>Buttons</span>
            </button>
          </div>

          {/* Exit / Menu Button */}
          {onExit && (
            <button
              onClick={onExit}
              className="flex items-center gap-1 rounded-lg border border-white/20 bg-black/60 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium text-white backdrop-blur-md active:bg-black/80 transition-colors shadow-lg"
            >
              <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Exit</span>
            </button>
          )}
        </div>
      </div>

      {/* Movement Controls (Bottom Left - iOS Safe Area Aware) */}
      <div className="pointer-events-auto absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-6 left-3 sm:left-5 z-50">
        {controlMode === "joystick" ? (
          <div
            ref={joystickContainerRef}
            onTouchStart={handleJoystickStart}
            className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-2 border-white/40 bg-black/40 backdrop-blur-md shadow-2xl"
          >
            {/* Inner Knob */}
            <div
              className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full border border-white/60 bg-white/40 shadow-inner transition-transform duration-75 ${
                joystickActive ? "scale-110 bg-white/70" : ""
              }`}
              style={{
                transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)`,
              }}
            />
            <div className="pointer-events-none absolute text-[9px] sm:text-[10px] uppercase font-bold text-white/40 tracking-wider">
              Move
            </div>
          </div>
        ) : (
          <ButtonNavigation onMove={onMove} onRotate={onRotate} />
        )}
      </div>

      {/* Rotation Wheel & Examine Button (Bottom Right - iOS Safe Area Aware) */}
      <div className="pointer-events-auto absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-6 right-3 sm:right-5 flex items-end gap-2 sm:gap-3 z-50">
        {/* Right Side Rotation Wheel for View Look */}
        <RotationWheel onRotate={onRotate} />

        {/* Action Button for Examining Artwork */}
        {hasActiveArtwork && onExamine && (
          <div className="flex flex-col items-end gap-1.5 sm:gap-2">
            {activeArtworkTitle && (
              <div className="max-w-[130px] sm:max-w-[160px] rounded-md bg-black/75 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-medium text-white/90 truncate backdrop-blur-sm border border-white/10 shadow-md">
                {activeArtworkTitle}
              </div>
            )}
            <button
              onClick={onExamine}
              className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-primary/40 bg-primary px-3.5 py-2.5 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-2xl active:scale-95 transition-transform"
            >
              <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Examine 3D</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
