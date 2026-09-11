// src/components/TypingText.jsx
import { useEffect, useState } from 'react'

/**
 * Renders `text` one letter at a time, then deletes and repeats.
 * Always exposes the full text to screen readers regardless of animation state.
 */
export default function TypingText({
  text,
  speed = 55,
  className = '',
  style,
  as: Tag = 'span',
  showCursor = true,
}) {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    let i = 0
    let deleting = false
    let timeoutId

    const tick = () => {
      if (deleting) {
        i -= 1
        setDisplayed(text.slice(0, i))

        if (i === 0) {
          deleting = false
          timeoutId = window.setTimeout(tick, 450)
          return
        }

        timeoutId = window.setTimeout(tick, speed)
        return
      }

      i += 1
      setDisplayed(text.slice(0, i))

      if (i === text.length) {
        deleting = true
        timeoutId = window.setTimeout(tick, 1400)
        return
      }

      timeoutId = window.setTimeout(tick, speed)
    }

    timeoutId = window.setTimeout(tick, speed)

    return () => window.clearTimeout(timeoutId)
  }, [text, speed])

  return (
    <Tag className={className} style={style}>
      <span aria-hidden="true">
        {displayed}
        {showCursor && (
          <span
            className="typing-caret ml-0.5 inline-block w-[2px] translate-y-[0.05em] bg-current align-middle"
            style={{ height: '0.85em' }}
          />
        )}
      </span>
      <span className="sr-only">{text}</span>
    </Tag>
  )
}