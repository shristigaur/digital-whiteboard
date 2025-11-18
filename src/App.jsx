import React, { useRef, useState, useEffect } from 'react'
import './App.css'

function App() {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [color, setColor] = useState('#222222')
  const [size, setSize] = useState(4)
  const [isEraser, setIsEraser] = useState(false)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  // helpers: device pixel ratio for crisp lines
  const resizeCanvas = () => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const rect = container.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.floor(rect.width * dpr)
    canvas.height = Math.floor(rect.height * dpr)
    canvas.style.width = rect.width + 'px'
    canvas.style.height = rect.height + 'px'
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    // restore from history if present
    if (historyIndex >= 0 && history[historyIndex]) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height)
      img.src = history[historyIndex]
    }
  }

  useEffect(() => {
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyIndex])

  useEffect(() => {
    // initialize blank history on first load
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'transparent'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    pushHistory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getCtx = () => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const ctx = canvas.getContext('2d')
    // set drawing params
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = size
    ctx.strokeStyle = isEraser ? 'rgba(0,0,0,1)' : color
    if (isEraser) ctx.globalCompositeOperation = 'destination-out'
    else ctx.globalCompositeOperation = 'source-over'
    return ctx
  }

  const pointerPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    if (e.touches && e.touches[0]) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const start = (e) => {
    e.preventDefault()
    const ctx = getCtx()
    if (!ctx) return
    const pos = pointerPos(e)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    setIsDrawing(true)
  }

  const draw = (e) => {
    if (!isDrawing) return
    e.preventDefault()
    const ctx = getCtx()
    if (!ctx) return
    const pos = pointerPos(e)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const stop = (e) => {
    if (!isDrawing) return
    e && e.preventDefault()
    const ctx = getCtx()
    if (ctx) ctx.closePath()
    setIsDrawing(false)
    pushHistory()
  }

  const pushHistory = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const data = canvas.toDataURL('image/png')
    setHistory((h) => {
      const next = h.slice(0, historyIndex + 1)
      next.push(data)
      // limit history size
      if (next.length > 40) next.shift()
      const newIndex = next.length - 1
      setHistoryIndex(newIndex)
      return next
    })
  }

  const undo = () => {
    if (historyIndex <= 0) return
    const idx = historyIndex - 1
    setHistoryIndex(idx)
    restoreFromHistory(idx)
  }

  const redo = () => {
    if (historyIndex >= history.length - 1) return
    const idx = historyIndex + 1
    setHistoryIndex(idx)
    restoreFromHistory(idx)
  }

  const restoreFromHistory = (idx) => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      // clear first
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      // draw scaled to container size (logical pixels taken care of by resize)
      ctx.drawImage(img, 0, 0, container.clientWidth, container.clientHeight)
    }
    img.src = history[idx]
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    pushHistory()
  }

  const savePNG = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'whiteboard.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Dynamic Digital Whiteboard</h1>
        <p className="subtitle">Draw, erase, undo/redo, and save your board. Works with mouse and touch.</p>
      </header>

      <div className="toolbar">
        <div className="controls">
          <label className="control">
            Color
            <input type="color" value={color} onChange={(e) => { setColor(e.target.value); setIsEraser(false) }} />
          </label>
          <label className="control">
            Size
            <input type="range" min="1" max="60" value={size} onChange={(e) => setSize(Number(e.target.value))} />
            <span className="size-value">{size}px</span>
          </label>
          <button onClick={() => setIsEraser((s) => !s)} className={isEraser ? 'active' : ''} title="Toggle eraser">{isEraser ? 'Eraser On' : 'Eraser'}</button>
          <button onClick={undo} title="Undo">Undo</button>
          <button onClick={redo} title="Redo">Redo</button>
          <button onClick={clearCanvas} title="Clear">Clear</button>
          <button onClick={savePNG} title="Save as PNG">Save PNG</button>
        </div>
      </div>

      <div className="canvas-wrap" ref={containerRef}>
        <canvas
          ref={canvasRef}
          onMouseDown={start}
          onMouseMove={draw}
          onMouseUp={stop}
          onMouseLeave={stop}
          onTouchStart={start}
          onTouchMove={draw}
          onTouchEnd={stop}
          aria-label="whiteboard canvas"
        />
      </div>

      <footer className="footer">
        <small>Tip: Use two-finger scroll to pan page on mobile. Saved images include your drawing only.</small>
      </footer>
    </div>
  )
}

export default App
