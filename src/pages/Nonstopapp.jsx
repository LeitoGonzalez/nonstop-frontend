import { useEffect, useRef, useState } from "react"
import "../App.css"
import { getWords } from "../words/getWords"
import Words from "../components/Words"
import Keyboard from "../components/Keyboard"
import {
    UserIcon,
    BarChartIcon,
    LogInIcon,
    LogOutIcon,
    GlobeIcon,
    ChevronDownIcon,
    GripHorizontalIcon,
    RotateCcwIcon,
} from "../components/Icons"
import { useDraggable } from "../hooks/useDraggable"
import { useNavigate } from "react-router-dom"

const INITIAL_METRICS = {
    wpm: 0,
    accuracy: 100,
    errors: 0,
    score: 0,
}

function getDiff(current, previous) {
    if (previous === null || previous === undefined) return null
    return current - previous
}

function getDiffClass(value, invert = false) {
    if (value === null || value === 0) return "neutral"
    const isGood = invert ? value < 0 : value > 0
    return isGood ? "good" : "bad"
}

function formatDiff(value, suffix = "") {
    if (value === null) return null
    if (value === 0) return `(0${suffix})`
    const sign = value > 0 ? "+" : ""
    return `(${sign}${value}${suffix})`
}

function Nonstopapp({ user, onLogout }) {
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)
    const [language, setLanguage] = useState("es")
    const [words, setWords] = useState([])
    const [currentWordIndex, setCurrentWordIndex] = useState(0)
    const [input, setInput] = useState("")
    const [pendingErrors, setPendingErrors] = useState({})
    const [wordErrors, setWordErrors] = useState({})
    const [startTime, setStartTime] = useState(null)
    const [typedChars, setTypedChars] = useState(0)
    const [errors, setErrors] = useState(0)
    const [readyToStart, setReadyToStart] = useState(true)
    const [finalMetrics, setFinalMetrics] = useState(INITIAL_METRICS)
    const [previousMetrics, setPreviousMetrics] = useState(null)

    const inputRef = useRef(null)
    const menuRef = useRef(null)
    const isComposingRef = useRef(false)
    const hasCompletedRoundRef = useRef(false)
    const finalMetricsRef = useRef(INITIAL_METRICS)

    const wordsDrag = useDraggable("pos-palabras", {
        onDragEnd: () => inputRef.current?.focus(),
    })
    const keyboardDrag = useDraggable("pos-teclado", {
        onDragEnd: () => inputRef.current?.focus(),
    })
    const hasCustomLayout = Boolean(wordsDrag.position || keyboardDrag.position)

    const regexByLang = {
        es: /^[a-záéíóúüñ]$/i,
        en: /^[a-z]$/i,
        fr: /^[a-zàâçéèêëîïôûùüÿœ]$/i,
        de: /^[a-zäöüß]$/i,
        it: /^[a-zàèéìòóù]$/i
    }

    // Cargar historial previo para mostrar referencia inicial y comparar al terminar la ronda
    useEffect(() => {
        let cancelled = false

        function applyHistory(list) {
            if (cancelled || !Array.isArray(list) || list.length === 0) return
            const latest = {
                wpm: list[0].wpm ?? 0,
                accuracy: list[0].accuracy ?? 100,
                errors: list[0].errors ?? 0,
                score: list[0].score ?? 0,
            }
            const prev = list.length > 1
                ? {
                    wpm: list[1].wpm ?? 0,
                    accuracy: list[1].accuracy ?? 100,
                    errors: list[1].errors ?? 0,
                    score: list[1].score ?? 0,
                }
                : null

            finalMetricsRef.current = latest
            hasCompletedRoundRef.current = true
            setFinalMetrics(latest)
            setPreviousMetrics(prev)
        }

        if (user) {
            fetch(`${import.meta.env.VITE_API_URL}/results/history/`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                },
            })
                .then(res => (res.ok ? res.json() : []))
                .then(data => applyHistory(data))
                .catch(() => {})
        } else {
            try {
                const local = JSON.parse(localStorage.getItem("stats")) || []
                applyHistory(local)
            } catch {
                // ignorar localStorage inválido
            }
        }

        return () => {
            cancelled = true
        }
    }, [user])

    // Cerrar menú al hacer clic fuera
    useEffect(() => {
        if (!menuOpen) return
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [menuOpen])

    // Mantener el foco en el input al volver a la pestaña o presionar teclas
    useEffect(() => {
        function isInteractiveFocused() {
            const active = document.activeElement
            if (!active || active === document.body) return false
            return (
                active.tagName === "SELECT" ||
                active.tagName === "BUTTON" ||
                active.tagName === "A" ||
                active === inputRef.current
            )
        }

        function handleWindowFocus() {
            if (!menuOpen && !isInteractiveFocused()) {
                inputRef.current?.focus()
            }
        }

        function handleWindowKeyDown(e) {
            if (menuOpen) {
                if (e.key === "Escape") {
                    setMenuOpen(false)
                    inputRef.current?.focus()
                }
                return
            }

            if (e.key === "Tab") {
                e.preventDefault()
                inputRef.current?.focus()
                return
            }

            if (
                document.activeElement !== inputRef.current &&
                document.activeElement?.tagName !== "SELECT" &&
                e.key.length === 1 &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey
            ) {
                inputRef.current?.focus()
            }
        }

        window.addEventListener("focus", handleWindowFocus)
        window.addEventListener("keydown", handleWindowKeyDown)
        return () => {
            window.removeEventListener("focus", handleWindowFocus)
            window.removeEventListener("keydown", handleWindowKeyDown)
        }
    }, [menuOpen])

    useEffect(() => {
        const newWords = getWords(language, 20)

        setWords(newWords)
        setCurrentWordIndex(0)
        setInput("")
        setPendingErrors({})
        setWordErrors({})
        setReadyToStart(true)

        setTimeout(() => inputRef.current?.focus(), 0)
    }, [language])

    function processTypedChar(typedChar) {
        const currentWord = words[currentWordIndex]
        if (!currentWord || !typedChar) return
        const index = input.length

        if (!regexByLang[language].test(typedChar)) {
            return
        }

        const expectedChar = currentWord[index]

        // iniciar timer si es la primera letra de la tanda
        if (readyToStart) {
            setStartTime(Date.now())
            setTypedChars(0)
            setErrors(0)
            setWordErrors({})
            setPendingErrors({})
            setReadyToStart(false)
        }

        if (index >= currentWord.length) return

        if (typedChar === expectedChar) {
            // letra correcta → avanzar
            setInput(prev => prev + typedChar)
            setTypedChars(c => c + 1)

            // marcar errores pendientes si existen
            if (pendingErrors[currentWordIndex]?.[index]) {
                setWordErrors(prev => ({
                    ...prev,
                    [currentWordIndex]: {
                        ...prev[currentWordIndex],
                        [index]: true
                    }
                }))
                setPendingErrors(prev => {
                    const copy = { ...prev }
                    delete copy[currentWordIndex][index]
                    return copy
                })
            }

            // pasar a siguiente palabra si terminó
            if (input.length + 1 === currentWord.length) {
                setTimeout(() => {
                    setInput("")
                    if (currentWordIndex + 1 === words.length) {
                        // calcular métricas finales
                        const elapsedMinutes = (Date.now() - startTime) / 60000
                        const wpmFinal = elapsedMinutes > 0 ? Math.round((typedChars + 1) / 5 / elapsedMinutes) : 0
                        const accuracyFinal = typedChars > 0 ? Math.max(0, Math.round(((typedChars + 1 - errors) / (typedChars + 1)) * 100)) : 100
                        const scoreFinal = Math.max(0, Math.round(wpmFinal * (accuracyFinal / 10)))

                        const nextMetrics = {
                            wpm: wpmFinal,
                            accuracy: accuracyFinal,
                            errors: errors,
                            score: scoreFinal
                        }

                        if (hasCompletedRoundRef.current) {
                            setPreviousMetrics(finalMetricsRef.current)
                        } else {
                            setPreviousMetrics(null)
                        }

                        finalMetricsRef.current = nextMetrics
                        hasCompletedRoundRef.current = true
                        setFinalMetrics(nextMetrics)

                        const result = {
                            wpm: wpmFinal,
                            accuracy: accuracyFinal,
                            errors: errors,
                            score: scoreFinal,
                            date: new Date().toISOString()
                        }

                        if (user) {
                            fetch(`${import.meta.env.VITE_API_URL}/results/`, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${localStorage.getItem("access")}`,
                                },
                                body: JSON.stringify(result),
                            })
                        } else {
                            const localStats = JSON.parse(localStorage.getItem("stats")) || []
                            localStats.unshift(result)
                            localStorage.setItem("stats", JSON.stringify(localStats))
                        }

                        // cargar nueva tanda
                        const newWords = getWords(language, 20)

                        setWords(newWords)
                        setCurrentWordIndex(0)
                        setReadyToStart(true)
                        setInput("")
                        setTypedChars(0)
                        setErrors(0)
                        setWordErrors({})
                        setPendingErrors({})
                        setStartTime(null)
                    } else {
                        setCurrentWordIndex(i => i + 1)
                    }
                }, 0)
            }
        } else {
            // letra incorrecta → registrar error pendiente
            setErrors(err => err + 1)
            setPendingErrors(prev => ({
                ...prev,
                [currentWordIndex]: {
                    ...prev[currentWordIndex],
                    [index]: true
                }
            }))
        }
    }

    function handleChange(e) {
        if (isComposingRef.current || e.nativeEvent.isComposing) return

        // bloquear backspace
        if (e.nativeEvent.inputType === "deleteContentBackward") {
            e.target.value = ""
            return
        }

        const value = e.target.value
        e.target.value = ""
        if (!value) return

        const typedChar = value[value.length - 1]
        processTypedChar(typedChar)
    }

    function handleCompositionStart() {
        isComposingRef.current = true
    }

    function handleCompositionEnd(e) {
        isComposingRef.current = false
        const value = e.data || e.target.value
        e.target.value = ""
        if (!value) return

        const typedChar = value[value.length - 1]
        processTypedChar(typedChar)
    }

    const { wpm, accuracy, errors: finalErrors, score } = finalMetrics
    const wpmDiff = previousMetrics ? getDiff(wpm, previousMetrics.wpm) : null
    const accDiff = previousMetrics ? getDiff(accuracy, previousMetrics.accuracy) : null
    const errDiff = previousMetrics ? getDiff(finalErrors, previousMetrics.errors) : null
    const scoreDiff = previousMetrics ? getDiff(score, previousMetrics.score) : null

    return (
        <div
            className="app"
            onClick={(e) => {
                if (!e.target.closest(".top-controls")) {
                    inputRef.current?.focus()
                }
            }}
        >
            <header className="top-bar">
                <div className="brand-wordmark">nonstop</div>

                <div className="top-controls">
                    <div className="lang-select-wrap">
                        <GlobeIcon size={16} className="select-icon" />
                        <select
                            aria-label="Idioma"
                            value={language}
                            onChange={e => setLanguage(e.target.value)}
                        >
                            <option value="es">ES</option>
                            <option value="en">EN</option>
                            <option value="fr">FR</option>
                            <option value="de">DE</option>
                            <option value="it">IT</option>
                        </select>
                        <ChevronDownIcon size={14} className="select-chevron" />
                    </div>

                    <div className="user-area" ref={menuRef}>
                        <div className="user-menu">
                            <button
                                type="button"
                                className="user-icon"
                                aria-label="Menú de usuario"
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen(!menuOpen)}
                            >
                                {user && user.profilePic ? (
                                    <img src={user.profilePic} alt="Foto de perfil" className="profile-pic" />
                                ) : (
                                    <UserIcon size={16} />
                                )}
                            </button>

                            {menuOpen && (
                                <div className="dropdown" role="menu">
                                    <div className="username">
                                        {user ? user.username : "Usuario"}
                                    </div>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setMenuOpen(false)
                                            navigate("/stats")
                                        }}
                                    >
                                        <span className="menu-icon"><BarChartIcon size={16} /></span>
                                        <span>Ver estadísticas</span>
                                    </button>

                                    {hasCustomLayout && (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                wordsDrag.resetPosition()
                                                keyboardDrag.resetPosition()
                                                setMenuOpen(false)
                                                inputRef.current?.focus()
                                            }}
                                        >
                                            <span className="menu-icon"><RotateCcwIcon size={16} /></span>
                                            <span>Restablecer posición</span>
                                        </button>
                                    )}

                                    {!user ? (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setMenuOpen(false)
                                                navigate("/login")
                                            }}
                                        >
                                            <span className="menu-icon"><LogInIcon size={16} /></span>
                                            <span>Iniciar sesión</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setMenuOpen(false)
                                                onLogout()
                                            }}
                                        >
                                            <span className="menu-icon"><LogOutIcon size={16} /></span>
                                            <span>Cerrar sesión</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <section className="info" aria-label="Estadísticas de la ronda">
                <div className="stat-item">
                    <span className="stat-label">WPM:</span>
                    <strong className="stat-value">{wpm}</strong>
                    {wpmDiff !== null && (
                        <span className={`stat-delta ${getDiffClass(wpmDiff)}`}>
                            {formatDiff(wpmDiff)}
                        </span>
                    )}
                </div>

                <div className="stat-item">
                    <span className="stat-label">Exactitud:</span>
                    <strong className="stat-value">{accuracy}%</strong>
                    {accDiff !== null && (
                        <span className={`stat-delta ${getDiffClass(accDiff)}`}>
                            {formatDiff(accDiff, "%")}
                        </span>
                    )}
                </div>

                <div className="stat-item">
                    <span className="stat-label">Errores:</span>
                    <strong className="stat-value">{finalErrors}</strong>
                    {errDiff !== null && (
                        <span className={`stat-delta ${getDiffClass(errDiff, true)}`}>
                            {formatDiff(errDiff)}
                        </span>
                    )}
                </div>

                <div className="stat-item">
                    <span className="stat-label">Puntuación:</span>
                    <strong className="stat-value">{score}</strong>
                    {scoreDiff !== null && (
                        <span className={`stat-delta ${getDiffClass(scoreDiff)}`}>
                            {formatDiff(scoreDiff)}
                        </span>
                    )}
                </div>
            </section>

            <section
                ref={wordsDrag.ref}
                style={wordsDrag.style}
                className={`palabras draggable-block${wordsDrag.isDragging ? " is-dragging" : ""}${wordsDrag.position ? " is-detached" : ""}`}
                onClick={() => inputRef.current?.focus()}
            >
                <button
                    type="button"
                    className="drag-handle"
                    aria-label="Mover bloque de palabras"
                    title="Arrastrar para mover (doble clic para centrar)"
                    {...wordsDrag.handleProps}
                >
                    <GripHorizontalIcon size={16} />
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    defaultValue=""
                    onChange={handleChange}
                    onCompositionStart={handleCompositionStart}
                    onCompositionEnd={handleCompositionEnd}
                    onKeyDown={e => {
                        if (e.key === "Backspace" || e.key === "Tab") {
                            e.preventDefault()
                        }
                    }}
                    autoFocus
                    aria-label="Área de escritura"
                    style={{ opacity: 0, position: "absolute", pointerEvents: "none" }}
                />

                {words.length === 0 ? (
                    <span className="words-loading">Cargando palabras...</span>
                ) : (
                    <Words
                        words={words}
                        currentWordIndex={currentWordIndex}
                        input={input}
                        wordErrors={wordErrors}
                    />
                )}
            </section>

            <section
                ref={keyboardDrag.ref}
                style={keyboardDrag.style}
                className={`grafica draggable-block${keyboardDrag.isDragging ? " is-dragging" : ""}${keyboardDrag.position ? " is-detached" : ""}`}
            >
                <button
                    type="button"
                    className="drag-handle"
                    aria-label="Mover teclado"
                    title="Arrastrar para mover (doble clic para centrar)"
                    {...keyboardDrag.handleProps}
                >
                    <GripHorizontalIcon size={16} />
                </button>
                <Keyboard language={language} />
            </section>
        </div>
    )
}

export default Nonstopapp
