import { useCallback, useEffect, useRef, useState } from "react"

const EDGE_MARGIN = 8
const DRAG_THRESHOLD = 4

function readStoredPosition(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed.x === "number" &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y }
    }
  } catch {
    // ignorar valores corruptos
  }
  return null
}

function clampPosition(x, y, width, height) {
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - width - EDGE_MARGIN)
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - height - EDGE_MARGIN)
  return {
    x: Math.round(Math.min(Math.max(EDGE_MARGIN, x), maxX)),
    y: Math.round(Math.min(Math.max(EDGE_MARGIN, y), maxY)),
  }
}

export function useDraggable(storageKey, { onDragEnd } = {}) {
  const ref = useRef(null)
  const dragStateRef = useRef(null)
  const latestPosRef = useRef(null)
  const onDragEndRef = useRef(onDragEnd)
  onDragEndRef.current = onDragEnd

  const [position, setPosition] = useState(() => readStoredPosition(storageKey))
  const [isDragging, setIsDragging] = useState(false)
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    latestPosRef.current = position
  }, [position])

  // Reajustar dentro de pantalla si cambia el tamaño de la ventana
  useEffect(() => {
    function handleResize() {
      if (!latestPosRef.current || !ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const clamped = clampPosition(
        latestPosRef.current.x,
        latestPosRef.current.y,
        rect.width,
        rect.height
      )
      setPosition(clamped)
      try {
        localStorage.setItem(storageKey, JSON.stringify(clamped))
      } catch {
        // ignorar errores de almacenamiento
      }
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [storageKey])

  useEffect(() => {
    if (!isListening) return

    function handlePointerMove(e) {
      const drag = dragStateRef.current
      if (!drag) return

      if (!drag.moved) {
        const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY)
        if (dist < DRAG_THRESHOLD) return
        drag.moved = true
        setIsDragging(true)
      }

      const next = clampPosition(
        e.clientX - drag.offsetX,
        e.clientY - drag.offsetY,
        drag.width,
        drag.height
      )
      latestPosRef.current = next
      setPosition(next)
    }

    function finishDrag() {
      const drag = dragStateRef.current
      dragStateRef.current = null
      setIsListening(false)
      setIsDragging(false)

      if (drag?.moved && latestPosRef.current) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(latestPosRef.current))
        } catch {
          // ignorar errores de almacenamiento
        }
      }
      onDragEndRef.current?.()
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", finishDrag)
    window.addEventListener("pointercancel", finishDrag)

    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", finishDrag)
      window.removeEventListener("pointercancel", finishDrag)
    }
  }, [isListening, storageKey])

  const onPointerDown = useCallback((e) => {
    if (e.button !== 0 || !ref.current) return
    e.preventDefault()
    e.stopPropagation()

    const rect = ref.current.getBoundingClientRect()
    const startPos = latestPosRef.current ?? { x: rect.left, y: rect.top }

    dragStateRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: e.clientX - startPos.x,
      offsetY: e.clientY - startPos.y,
      width: rect.width,
      height: rect.height,
      moved: false,
    }

    setIsListening(true)
  }, [])

  const resetPosition = useCallback(() => {
    latestPosRef.current = null
    setPosition(null)
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // ignorar errores de almacenamiento
    }
  }, [storageKey])

  const style = position
    ? {
        position: "fixed",
        top: 0,
        left: 0,
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        zIndex: isDragging ? 900 : 20,
      }
    : undefined

  return {
    ref,
    position,
    isDragging,
    style,
    handleProps: {
      onPointerDown,
      onDoubleClick: (e) => {
        e.stopPropagation()
        resetPosition()
      },
    },
    resetPosition,
  }
}
