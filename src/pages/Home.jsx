import { Link } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import { usePageTitle } from '../hooks/usePageTitle'
import { useExistingPhoto } from '../lib/photos'
import ProductCard from '../components/ProductCard'

const FEATURED = ['shore-set', 'open-air-jacket', 'arc-wide-pant', 'clearline-tank']

const PIECES = [
  { category: 'Tops', color: '#8FB4C9', file: 'tops' },
  { category: 'Bottoms', color: '#CDB9A2', file: 'bottoms' },
  { category: 'Sets', color: '#6E8B84', file: 'sets' },
  { category: 'Layers', color: '#5C6670', file: 'layers' },
  { category: 'Accessories', color: '#D5D8D2', file: 'accessories' },
]

export default function Home() {
  usePageTitle('')
  const featured = FEATURED.map((slug) => PRODUCTS.find((product) => product.slug === slug))

  return (
    <>
      <section className="hero">
        <HeroScene />
        <div className="hero__copy">
          <p className="eyebrow">Open Range</p>
          <h1>Move in clear air.</h1>
          <p>Quiet pieces for training, commuting, rest, and the hours in between.</p>
          <Link to="/shop" className="btn">
            Shop Open Range
          </Link>
        </div>
      </section>

      <section className="statement">
        <p>
          AzureFit makes quiet, well-cut pieces for training, commuting, rest, and the hours in
          between.
          <br />
          Movement belongs to the ordinary day.
        </p>
      </section>

      <section className="band">
        <div className="band__head">
          <p className="eyebrow">Open Range</p>
          <h2>The first pieces.</h2>
        </div>
        <div className="grid grid--4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="split">
        <SplitScene />
        <div className="split__copy">
          <h2>Pieces that go from the session to the rest of the day.</h2>
          <p>
            The cloth you train in should still feel right on the walk home, in a queue, on a late
            ride. Open Range is cut for that stretch of hours.
          </p>
          <Link to="/shop?category=Layers" className="text-link">
            Shop layers
          </Link>
        </div>
      </section>

      <section className="band">
        <div className="band__head">
          <h2>Shop by piece</h2>
        </div>
        <div className="pieces">
          {PIECES.map((piece) => (
            <Link key={piece.category} to={`/shop?category=${piece.category}`} className="piece">
              <PieceSwatch piece={piece} />
              <span>{piece.category}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function HeroScene() {
  const photo = useExistingPhoto('/photos/hero')
  return (
    <div
      className={photo ? 'hero__scene hero__scene--photo' : 'hero__scene'}
      role={photo ? undefined : 'img'}
      aria-label={photo ? undefined : 'Open Range — morning session'}
    >
      {photo ? (
        <img src={photo} alt="Open Range — morning session" />
      ) : (
        <>
          <span className="hero__sun" aria-hidden="true" />
          <span className="hero__horizon" aria-hidden="true" />
        </>
      )}
      <span className="hero__caption">Open Range — morning session</span>
    </div>
  )
}

function SplitScene() {
  const photo = useExistingPhoto('/photos/split')
  return (
    <div
      className={photo ? 'split__visual split__visual--photo' : 'split__visual'}
      role={photo ? undefined : 'img'}
      aria-label={photo ? undefined : 'Open Air Jacket in Cloud, ready for the rest of the day'}
    >
      {photo ? <img src={photo} alt="Open Air Jacket in Cloud, ready for the rest of the day" /> : null}
      <span className="split__caption">Open Air Jacket — Cloud</span>
    </div>
  )
}

function PieceSwatch({ piece }) {
  const photo = useExistingPhoto(`/photos/pieces/${piece.file}`)
  return (
    <span className="piece__swatch" style={photo ? undefined : { background: piece.color }}>
      {photo ? <img src={photo} alt="" /> : null}
    </span>
  )
}
