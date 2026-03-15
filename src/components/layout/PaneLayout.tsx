import React, { useRef, useState, useCallback } from 'react'

interface PaneLayoutProps {
  left:   React.ReactNode
  center: React.ReactNode
  right:  React.ReactNode
  bottom: React.ReactNode
}

export default function PaneLayout({ left, center, right, bottom }: PaneLayoutProps) {
  const [leftW,   setLeftW]   = useState(220)
  const [rightW,  setRightW]  = useState(320)
  const [bottomH, setBottomH] = useState(160)

  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef<'left' | 'right' | 'bottom' | null>(null)
  const startX   = useRef(0)
  const startY   = useRef(0)
  const startVal = useRef(0)

  const onMouseDown = useCallback((handle: 'left' | 'right' | 'bottom', e: React.MouseEvent) => {
    e.preventDefault()
    dragging.current = handle
    startX.current   = e.clientX
    startY.current   = e.clientY
    startVal.current = handle === 'left' ? leftW : handle === 'right' ? rightW : bottomH

    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return
      if (dragging.current === 'left') {
        setLeftW(Math.max(140, Math.min(400, startVal.current + ev.clientX - startX.current)))
      } else if (dragging.current === 'right') {
        setRightW(Math.max(200, Math.min(500, startVal.current - (ev.clientX - startX.current))))
      } else {
        setBottomH(Math.max(60, Math.min(400, startVal.current - (ev.clientY - startY.current))))
      }
    }

    const onUp = () => {
      dragging.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [leftW, rightW, bottomH])

  return (
    <div ref={containerRef} className="flex flex-col w-full h-full overflow-hidden">
      {/* Top row: left + center + right */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left pane */}
        <div style={{ width: leftW, minWidth: leftW }} className="flex flex-col overflow-hidden bg-bg-surface border-r border-border">
          {left}
        </div>

        <div className="resize-handle" onMouseDown={(e) => onMouseDown('left', e)} />

        {/* Center pane */}
        <div className="flex flex-col flex-1 overflow-hidden bg-bg-base">
          {center}
        </div>

        <div className="resize-handle" onMouseDown={(e) => onMouseDown('right', e)} />

        {/* Right pane */}
        <div style={{ width: rightW, minWidth: rightW }} className="flex flex-col overflow-hidden bg-bg-surface border-l border-border">
          {right}
        </div>
      </div>

      {/* Horizontal resize handle */}
      <div className="resize-handle-h" onMouseDown={(e) => onMouseDown('bottom', e)} />

      {/* Bottom pane */}
      <div style={{ height: bottomH, minHeight: bottomH }} className="flex flex-col overflow-hidden bg-bg-panel border-t border-border">
        {bottom}
      </div>
    </div>
  )
}
