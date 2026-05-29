# Dynamic Poll Dashboard

A live voting dashboard that demonstrates integrating the Vanilla JavaScript library **Chart.js** into a React application using the `useEffect` hook.

## Project Overview

Users vote for their favourite JavaScript framework (React, Vue, Angular, or Svelte). Every vote instantly updates a Chart.js bar chart — no page reload, no chart recreation.

## Technologies Used

| Tool | Purpose |
|------|---------|
| **React 18** | UI layer, state management |
| **Vite** | Dev server & build tool |
| **Chart.js 4** | Canvas-based bar chart |
| `useState` | Stores per-framework vote counts |
| `useEffect` | Bridges React's render cycle and Chart.js |
| `useRef` | Holds the canvas DOM node and chart instance |

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd react-chartjs-poll-dashboard

# Install dependencies
npm install
```

## Running the Project

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

```bash
# Production build
npm run build
npm run preview
```

## How `useEffect` Integrates with Chart.js

Chart.js is a Vanilla JS library that works directly with the DOM — specifically a `<canvas>` element. React, on the other hand, manages the DOM declaratively and doesn't touch it until after the component has rendered.

`useEffect` is the bridge:

1. React renders the component and commits the `<canvas>` element to the DOM.
2. `useEffect` fires *after* that commit, so `canvasRef.current` reliably points to the live canvas node.
3. On the **first run** (`chartInstanceRef.current === null`), a `new Chart(canvas, config)` is created and stored in `chartInstanceRef`.
4. On **subsequent runs** (when `votes` state changes), the existing chart instance's dataset is updated directly and `chart.update()` is called — no new instance is created.

This pattern keeps Chart.js's internal animation and event machinery intact across re-renders while letting React own the state.

```jsx
useEffect(() => {
  if (chartInstanceRef.current === null) {
    chartInstanceRef.current = new Chart(canvasRef.current, { ... })
  } else {
    chartInstanceRef.current.data.datasets[0].data = votes
    chartInstanceRef.current.update()
  }

  return () => {
    chartInstanceRef.current?.destroy()
    chartInstanceRef.current = null
  }
}, [votes])
```

## Why `destroy()` in the Cleanup Function Matters

Chart.js registers every chart instance internally against its canvas element. If a component unmounts (or React's Strict Mode double-invokes effects in development) and a new `Chart` is created on the same canvas without first destroying the old one, two bad things happen:

1. **Canvas rendering errors** — Chart.js throws *"Canvas is already in use. Chart with ID X must be destroyed before the canvas with ID Y can be reused."*
2. **Memory leaks** — The old instance holds references to event listeners, `requestAnimationFrame` callbacks, and internal data structures. Without `destroy()` those references keep the old instance alive in memory indefinitely, even after the component is gone.

The cleanup function (`return () => { ... }`) runs when the component unmounts or before the next effect fires, guaranteeing the old chart is always destroyed before a new one is created.

## File Structure

```
src/
├── components/
│   └── PollDashboard.jsx   # Core poll + chart component
├── App.jsx                 # Root component
├── main.jsx                # React DOM entry point
└── index.css               # Global styles
index.html
vite.config.js
package.json
```
