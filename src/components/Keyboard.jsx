import { useEffect, useState } from "react"
import "./Keyboard.css"
import { KEYBOARD_LAYOUTS } from "./keyboardLayouts"

const Keyboard = ({ language = "es" }) => {
  const [pressedCodes, setPressedCodes] = useState(() => new Set())
  const rows = KEYBOARD_LAYOUTS[language] || KEYBOARD_LAYOUTS.es

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!e.code) return
      setPressedCodes((prev) => {
        if (prev.has(e.code)) return prev
        const next = new Set(prev)
        next.add(e.code)
        return next
      })
    }

    const handleKeyUp = (e) => {
      if (!e.code) return
      setPressedCodes((prev) => {
        if (!prev.has(e.code)) return prev
        const next = new Set(prev)
        next.delete(e.code)
        return next
      })
    }

    const handleBlur = () => {
      setPressedCodes(new Set())
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", handleBlur)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", handleBlur)
    }
  }, [])

  return (
    <div className="keyboard" aria-hidden="true">
      {rows.map((row, rowIndex) => (
        <div className="keyboard-row" key={rowIndex}>
          {row.map((keyDef, keyIndex) => {
            const isActive = pressedCodes.has(keyDef.code)
            const span = keyDef.span || 4
            const hasDual = Boolean(keyDef.shift || keyDef.alt)
            const classes = [
              "key",
              isActive ? "active" : "",
              keyDef.isMod ? "key-mod" : "",
              hasDual ? "key-dual" : "",
              keyDef.isoEnterTop ? "key-iso-enter-top" : "",
              keyDef.isoEnterBottom ? "key-iso-enter-bottom" : "",
            ]
              .filter(Boolean)
              .join(" ")

            return (
              <div
                key={`${keyDef.code}-${keyIndex}`}
                className={classes}
                style={{ gridColumn: `span ${span}` }}
              >
                {keyDef.shift && (
                  <span className="key-shift">{keyDef.shift}</span>
                )}
                {keyDef.main && (
                  <span className="key-main">{keyDef.main}</span>
                )}
                {keyDef.alt && (
                  <span className="key-alt">{keyDef.alt}</span>
                )}
                {keyDef.bump && <span className="key-bump" />}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default Keyboard
