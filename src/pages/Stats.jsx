import { useEffect, useState } from "react"
import "../App.css"
import { useNavigate } from "react-router-dom"
import ScoreChart from "../components/ScoreChart"
import { ArrowLeftIcon } from "../components/Icons"

function diffClass(value) {
    if (value > 0) return "good"
    if (value < 0) return "bad"
    return "neutral"
}

function diffClassErrors(value) {
    if (value < 0) return "good"
    if (value > 0) return "bad"
    return "neutral"
}

function Stats({ user }) {
    const navigate = useNavigate()
    const [stats, setStats] = useState([])

    useEffect(() => {
        if (user) {
            fetch(`${import.meta.env.VITE_API_URL}/results/history/`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                },
            })
                .then(res => res.json())
                .then(data => setStats(data))
                .catch(() => {})
        } else {
            const local = JSON.parse(localStorage.getItem("stats")) || []
            setStats(local)
        }
    }, [user])

    function diff(current, previous) {
        if (previous === null || previous === undefined) return null
        return current - previous
    }

    return (
        <div className="stats-page">
            <header className="page-header">
                <button type="button" className="back-btn" onClick={() => navigate("/")}>
                    <ArrowLeftIcon size={16} />
                    <span>Volver</span>
                </button>
            </header>

            <div className="stats-layout">
                <div className="stats-left">
                    <h2>Estadísticas</h2>

                    {stats.length === 0 ? (
                        <p className="empty-state">No hay datos todavía</p>
                    ) : (
                        <div className="stats-table-wrap">
                            <table className="stats-table">
                                <thead>
                                    <tr>
                                        <th>WPM</th>
                                        <th>Exactitud</th>
                                        <th>Errores</th>
                                        <th>Puntuación</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.map((s, index) => {
                                        const prev = stats[index + 1]
                                        const isLatest = index === 0 && prev

                                        const wpmDiff = isLatest ? diff(s.wpm, prev.wpm) : null
                                        const accDiff = isLatest ? diff(s.accuracy, prev.accuracy) : null
                                        const errDiff = isLatest ? diff(s.errors, prev.errors) : null
                                        const scoreDiff = isLatest ? diff(s.score, prev.score) : null

                                        return (
                                            <tr key={index} className={index === 0 ? "latest-row" : ""}>
                                                <td>
                                                    <span className="cell-val">{s.wpm}</span>
                                                    {wpmDiff !== null && (
                                                        <span className={`cell-diff ${diffClass(wpmDiff)}`}>
                                                            {wpmDiff > 0 ? "+" : ""}{wpmDiff}
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <span className="cell-val">{s.accuracy}%</span>
                                                    {accDiff !== null && (
                                                        <span className={`cell-diff ${diffClass(accDiff)}`}>
                                                            {accDiff > 0 ? "+" : ""}{accDiff}%
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <span className="cell-val">{s.errors}</span>
                                                    {errDiff !== null && (
                                                        <span className={`cell-diff ${diffClassErrors(errDiff)}`}>
                                                            {errDiff > 0 ? "+" : ""}{errDiff}
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <span className="cell-val">{s.score}</span>
                                                    {scoreDiff !== null && (
                                                        <span className={`cell-diff ${diffClass(scoreDiff)}`}>
                                                            {scoreDiff > 0 ? "+" : ""}{scoreDiff}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="stats-right">
                    <h2>Desempeño</h2>

                    <div className="chart-panel">
                        {stats.length > 0 ? (
                            <ScoreChart stats={stats} />
                        ) : (
                            <p className="empty-state">No hay datos todavía</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Stats
