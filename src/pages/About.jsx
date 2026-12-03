import { usePageTitle } from '../hooks/usePageTitle'

const WORDS = [
  {
    word: 'Align',
    text: 'A cut that follows the body without squeezing it into a pose.',
  },
  {
    word: 'Breathe',
    text: 'Cloth with air in it. Room at the shoulder, the waist, and the leg.',
  },
  {
    word: 'Stretch',
    text: 'From the warm-up to the evening, the same pieces stay on.',
  },
  {
    word: 'Settle',
    text: 'A palette and a fit you can stop thinking about.',
  },
]

export default function About() {
  usePageTitle('About')

  return (
    <article className="story">
      <header className="story__hero">
        <p className="eyebrow">Open Range</p>
        <h1>About AzureFit</h1>
      </header>

      <div className="story__note">
        <p className="eyebrow">A note from Maren</p>
        <h2>You are here while we are still building it.</h2>
        <p>This is the first time I have made something like this.</p>
        <p>
          AzureFit started in notes about cloth and fit, and on long walks where I paid attention
          to what I actually reached for. There was no finished picture. There still is not one.
        </p>
        <p>
          Open Range is our first collection. It is still being shaped. A seam will change. A color
          will change. What I want to keep is simpler: clothes that work for a session and stay
          right for the rest of the day.
        </p>
        <p>
          If you are reading this, you arrived while the brand is being built. That is the part I
          did not want to skip.
        </p>
        <p>Thank you for arriving early.</p>
        <p className="sign">— Maren</p>
      </div>

      <section className="words">
        <h2>What the name means</h2>
        <p className="lede">Align. Breathe. Stretch. Settle.</p>
        <div className="words__grid">
          {WORDS.map((item) => (
            <div key={item.word}>
              <h3>{item.word}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="closing">Meet you where you are. Move from there.</p>
    </article>
  )
}
