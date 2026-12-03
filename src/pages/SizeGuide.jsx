import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

const ROWS = [
  { size: 'XS', chest: '78–82', waist: '60–64', hip: '86–90' },
  { size: 'S', chest: '83–87', waist: '65–69', hip: '91–95' },
  { size: 'M', chest: '88–92', waist: '70–74', hip: '96–100' },
  { size: 'L', chest: '93–98', waist: '75–80', hip: '101–106' },
  { size: 'XL', chest: '99–105', waist: '81–87', hip: '107–113' },
]

export default function SizeGuide() {
  usePageTitle('Size guide')

  return (
    <article className="prose">
      <p className="eyebrow">Fit</p>
      <h1>Size guide</h1>
      <p className="lede">
        Measurements are in centimeters. For a relaxed fit, size up. The Arc Wide Pant and the
        Open Air Jacket are cut with room. If you are between sizes, choose the larger one.
      </p>
      <p>
        The Stillwater Bra and the Longline Legging sit closer to the body. If you want a gentler
        hold, size up. Not every piece is offered in every size. Available sizes are listed on the
        product.
      </p>
      <div className="table-wrap">
        <table>
          <caption>Tops and bottoms, XS–XL</caption>
          <thead>
            <tr>
              <th scope="col">Size</th>
              <th scope="col">Chest (cm)</th>
              <th scope="col">Waist (cm)</th>
              <th scope="col">Hip (cm)</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.size}>
                <th scope="row">{row.size}</th>
                <td>{row.chest}</td>
                <td>{row.waist}</td>
                <td>{row.hip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Socks are one size, for shoe sizes 5–10. The Field Tote is one size.{' '}
        <Link to="/shop">Shop Open Range</Link>
      </p>
    </article>
  )
}
