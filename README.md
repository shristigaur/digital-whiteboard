# Dynamic Digital Whiteboard (Vite + React)

This small demo shows a dynamic digital whiteboard implemented with React and the HTML5 canvas element.

Features
- Freehand drawing with mouse and touch
- Color and brush size selection
- Eraser mode
- Undo / Redo (limited history)
- Clear canvas and save as PNG

Run locally
1. Install dependencies

```bash
npm install
```

2. Start the dev server

```bash
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

Notes
- History is stored as PNG data URLs (limited to ~40 states) which is simple and portable but not memory-optimal for very large sessions.
- The canvas is resized on window resize and uses the devicePixelRatio for crisp lines on high-DPI screens.

Next steps (optional)
- Add collaborative real-time sync with WebSocket or WebRTC
- Add sticky notes, shapes, and text tools
- Export/Import board state as JSON

If you'd like any of these, tell me which feature to add next.
