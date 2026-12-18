import { useEffect, useId, useState } from 'react'
import { GUMROAD_FOLLOW } from '../data/products'
import { useUI } from './ui'

const KEY = 'sg-signup'

export function EpisodeSignup() {
  const ui = useUI()
  const id = useId()
  const [done, setDone] = useState(false)
  useEffect(() => {
    try {
      setDone(localStorage.getItem(KEY) === '1')
    } catch {
      /* storage blocked */
    }
  }, [])
  // Unmounting the form inside its own submit handler would cancel the post, so swap it out on the next tick.
  const submitted = () =>
    setTimeout(() => {
      setDone(true)
      try {
        localStorage.setItem(KEY, '1')
      } catch {
        /* storage blocked */
      }
    })
  return (
    <section className="box signup-box" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`}>{ui.t.signupTitle}</h3>
      {done ? (
        <p role="status">{ui.t.signupDone}</p>
      ) : (
        <form className="signup" method="post" action={GUMROAD_FOLLOW.action} target="_blank" onSubmit={submitted}>
          <input type="hidden" name="seller_id" value={GUMROAD_FOLLOW.sellerId} />
          <label htmlFor={`${id}-e`}>{ui.t.signupLabel}</label>
          <input id={`${id}-e`} type="email" name="email" required autoComplete="email" />
          <button className="mini" type="submit">
            {ui.t.notifyMe}
          </button>
        </form>
      )}
      <p className="note">{ui.t.signupNote}</p>
    </section>
  )
}

export function focusSignup() {
  const box = [...document.querySelectorAll<HTMLElement>('.signup-box')].find((b) => b.getClientRects().length > 0)
  if (!box) return
  box.scrollIntoView({ behavior: 'smooth', block: 'center' })
  box.querySelector<HTMLInputElement>('input[type=email]')?.focus({ preventScroll: true })
}
