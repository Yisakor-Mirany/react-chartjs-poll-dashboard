import { useState, useEffect, useRef } from 'react'
import {
  Chart,
  BarElement,
  BarController,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'

// Register only the Chart.js components we need (tree-shakeable import)
Chart.register(BarElement, BarController, CategoryScale, LinearScale, Tooltip, Legend)

const FRAMEWORKS = ['React', 'Vue', 'Angular', 'Svelte']

// Colors paired to each framework for visual identity
const BAR_COLORS = [
  'rgba(97, 218, 251, 0.8)',   // React blue
  'rgba(66, 184, 131, 0.8)',   // Vue green
  'rgba(221, 0, 49, 0.8)',     // Angular red
  'rgba(255, 62, 0, 0.8)',     // Svelte orange
]

const BORDER_COLORS = [
  'rgba(97, 218, 251, 1)',
  'rgba(66, 184, 131, 1)',
  'rgba(221, 0, 49, 1)',
  'rgba(255, 62, 0, 1)',
]

function PollDashboard() {
  // votes is an array aligned with FRAMEWORKS: votes[0] = React votes, etc.
  const [votes, setVotes] = useState([0, 0, 0, 0])

  // canvasRef gives Chart.js access to the DOM canvas element
  const canvasRef = useRef(null)

  // chartInstanceRef stores the Chart instance so we can update it imperatively
  // without re-creating it on every render
  const chartInstanceRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) return

    if (chartInstanceRef.current === null) {
      // No chart exists yet — create one and store the instance
      chartInstanceRef.current = new Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels: FRAMEWORKS,
          datasets: [
            {
              label: 'Votes',
              data: votes,
              backgroundColor: BAR_COLORS,
              borderColor: BORDER_COLORS,
              borderWidth: 2,
              borderRadius: 6,
              borderSkipped: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: {
            duration: 400,
            easing: 'easeOutQuart',
          },
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.parsed.y} vote${ctx.parsed.y !== 1 ? 's' : ''}`,
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1,
                color: '#94a3b8',
              },
              grid: {
                color: 'rgba(148, 163, 184, 0.15)',
              },
            },
            x: {
              ticks: {
                color: '#94a3b8',
                font: { weight: '600' },
              },
              grid: {
                display: false,
              },
            },
          },
        },
      })
    } else {
      // Chart already exists — update dataset values imperatively instead of
      // recreating the chart. This avoids the overhead of tearing down and
      // rebuilding the Chart.js instance on every vote.
      chartInstanceRef.current.data.datasets[0].data = votes
      chartInstanceRef.current.update()
    }

    // Why we destroy the chart on cleanup:
    // Chart.js registers each chart against its canvas element internally.
    // If a new Chart instance is created on the same canvas without destroying
    // the old one first, Chart.js throws "Canvas is already in use" errors and
    // the old instance leaks — holding onto event listeners, animation frames,
    // and memory that can never be garbage-collected. Calling destroy() releases
    // all of those resources and clears the canvas registration so the next
    // mount starts clean.
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
    }
  }, [votes])

  const handleVote = (index) => {
    setVotes((prev) => {
      const next = [...prev]
      next[index] += 1
      return next
    })
  }

  const totalVotes = votes.reduce((sum, v) => sum + v, 0)

  return (
    <section className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Dynamic Poll Dashboard</h1>
        <p className="dashboard-subtitle">Which JavaScript framework do you prefer?</p>
      </header>

      {/* Voting buttons */}
      <div className="vote-buttons" role="group" aria-label="Vote for a framework">
        {FRAMEWORKS.map((fw, i) => (
          <button
            key={fw}
            className="vote-btn"
            style={{ '--accent': BAR_COLORS[i], '--accent-solid': BORDER_COLORS[i] }}
            onClick={() => handleVote(i)}
            aria-label={`Vote for ${fw}`}
          >
            <span className="vote-btn-name">{fw}</span>
            <span className="vote-btn-count">{votes[i]} {votes[i] === 1 ? 'vote' : 'votes'}</span>
          </button>
        ))}
      </div>

      {/* Total vote counter */}
      <p className="total-votes">
        Total votes cast: <strong>{totalVotes}</strong>
      </p>

      {/* Chart.js renders into this canvas — managed entirely via useRef/useEffect */}
      <div className="chart-container" aria-label="Bar chart showing vote counts">
        <canvas ref={canvasRef} />
      </div>
    </section>
  )
}

export default PollDashboard
