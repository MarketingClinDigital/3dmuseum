"use client"

import React, { useRef, useEffect } from "react"
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, RotateCw } from "lucide-react"

interface ButtonNavigationProps {
  onMove: (move: { x: number; y: number }) => void
  onRotate: (delta: { x: number; y: number }) => void
}

export function ButtonNavigation({ onMove, onRotate }: ButtonNavigationProps) {
  const activeKeysRef = useRef<{
    forward: boolean
    backward: boolean
    left: boolean
    right: boolean
    turnLeft: boolean
    turnRight: boolean
  }>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
  })

  // Continuous animation loop for active button presses
  useEffect(() => {
    let animId: number

    const updateLoop = () => {
      const k = activeKeysRef.current

      // Movement vector
      let moveX = 0
      let moveY = 0

      if (k.forward) moveY += 1
      if (k.backward) moveY -= 1
      if (k.right) moveX += 1
      if (k.left) moveX -= 1

      onMove({ x: moveX, y: moveY })

      // Rotation vector
      let rotX = 0
      if (k.turnLeft) rotX -= 15
      if (k.turnRight) rotX += 15

      if (rotX !== 0) {
        onRotate({ x: rotX, y: 0 })
      }

      animId = requestAnimationFrame(updateLoop)
    }

    animId = requestAnimationFrame(updateLoop)
    return () => cancelAnimationFrame(animId)
  }, [onMove, onRotate])

  const setKey = (
    key: "forward" | "backward" | "left" | "right" | "turnLeft" | "turnRight",
    state: boolean
  ) => {
    activeKeysRef.current[key] = state
  }

  const createPressHandlers = (
    key: "forward" | "backward" | "left" | "right" | "turnLeft" | "turnRight"
  ) => ({
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault()
      setKey(key, true)
    },
    onMouseUp: () => setKey(key, false),
    onMouseLeave: () => setKey(key, false),
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault()
      setKey(key, true)
    },
    onTouchEnd: () => setKey(key, false),
    onTouchCancel: () => setKey(key, false),
  })

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5 select-none touch-none">
      {/* Directional Pad */}
      <div className="grid grid-cols-3 gap-1 bg-black/50 p-1.5 sm:p-2 rounded-2xl border border-white/20 backdrop-blur-md shadow-2xl">
        {/* Row 1: Turn Left, Forward, Turn Right */}
        <button
          {...createPressHandlers("turnLeft")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 active:scale-95 active:bg-primary transition-all border border-white/10"
          title="Rotate Left"
        >
          <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          {...createPressHandlers("forward")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 active:scale-95 active:bg-primary transition-all border border-white/10 font-bold"
          title="Move Forward"
        >
          <ChevronUp className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        <button
          {...createPressHandlers("turnRight")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 active:scale-95 active:bg-primary transition-all border border-white/10"
          title="Rotate Right"
        >
          <RotateCw className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Row 2: Left, Backward, Right */}
        <button
          {...createPressHandlers("left")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 active:scale-95 active:bg-primary transition-all border border-white/10"
          title="Move Left"
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        <button
          {...createPressHandlers("backward")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 active:scale-95 active:bg-primary transition-all border border-white/10"
          title="Move Backward"
        >
          <ChevronDown className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        <button
          {...createPressHandlers("right")}
          className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 active:scale-95 active:bg-primary transition-all border border-white/10"
          title="Move Right"
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </div>
    </div>
  )
}
