import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js"
import { Bar } from "react-chartjs-2"

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
)

const MAX_SESSIONS = 12

function ScoreChart({ stats }) {
  if (!stats || stats.length === 0) return null

  const displayedStats = stats
    .slice(0, MAX_SESSIONS)
    .reverse()

  const totalSessions = stats.length
  const startIndex = Math.max(totalSessions - MAX_SESSIONS, 0)
  const lastIdx = displayedStats.length - 1

  const data = {
    labels: displayedStats.map(
      (_, index) => `S${startIndex + index + 1}`
    ),
    datasets: [
      {
        label: "Puntuación",
        data: displayedStats.map(s => s.score),
        backgroundColor: displayedStats.map((_, i) =>
          i === lastIdx ? "#7fb069" : "#3a3a3a"
        ),
        hoverBackgroundColor: displayedStats.map((_, i) =>
          i === lastIdx ? "#8ec077" : "#525252"
        ),
        borderRadius: 4,
        borderSkipped: "bottom",
        maxBarThickness: 32,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1a1a1a",
        titleColor: "#eee",
        bodyColor: "#d6d6d6",
        borderColor: "rgba(238, 238, 238, 0.12)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex ?? 0
            return `Sesión ${startIndex + idx + 1}`
          },
          label: (ctx) => `Puntuación: ${ctx.raw}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(238, 238, 238, 0.08)",
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#aaa",
          font: {
            family: '"Ubuntu Mono", monospace',
            size: 12,
          },
        },
        title: {
          display: true,
          text: "Puntuación",
          color: "#aaa",
          font: {
            family: '"Open Sans", system-ui, sans-serif',
            size: 12,
            weight: 400,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        border: {
          color: "rgba(238, 238, 238, 0.08)",
        },
        ticks: {
          color: "#aaa",
          font: {
            family: '"Ubuntu Mono", monospace',
            size: 12,
          },
        },
        title: {
          display: true,
          text: "Sesiones",
          color: "#aaa",
          font: {
            family: '"Open Sans", system-ui, sans-serif',
            size: 12,
            weight: 400,
          },
        },
      },
    },
  }

  return (
    <div className="chart-canvas-wrap">
      <Bar data={data} options={options} />
    </div>
  )
}

export default ScoreChart
