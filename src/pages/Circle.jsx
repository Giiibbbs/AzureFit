import { useState } from 'react'
import { usePageTitle } from '../hooks/usePageTitle'

export default function Circle() {
  usePageTitle('The Circle')
  const [joined, setJoined] = useState(false)

  function onSubmit(event) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') || '')
    if (!email.includes('@')) return
    setJoined(true)
  }

  return (
    <article className="story">
      <header className="story__hero">
        <p className="eyebrow">Community</p>
        <h1>The Circle</h1>
      </header>
      <div className="story__note">
        <p>The Circle began before AzureFit had a shop.</p>
        <p>
          People wrote about walks, early sessions, and clothes they wished would stay comfortable
          after. They followed the samples. They stayed while the name was still a working title.
        </p>
        <p>There was no membership and nothing to buy. There was only the habit of showing up.</p>
        <p>We named that The Circle.</p>
        <p>
          It is not a program and it is not a fee. You can be starting over, starting for the first
          time, or moving only a little. AzureFit does not ask you to become someone else.
        </p>
        <p>When the next piece is ready, The Circle hears about it first.</p>
      </div>

      <section className="join">
        <h2>Join The Circle</h2>
        {joined ? (
          <p role="status">You are in. We will write when the next piece is ready.</p>
        ) : (
          <form onSubmit={onSubmit}>
            <label htmlFor="circle-email">Email address</label>
            <div className="newsletter__row">
              <input
                id="circle-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email address"
              />
              <button type="submit" className="btn">
                Join The Circle
              </button>
            </div>
          </form>
        )}
      </section>
    </article>
  )
}
