import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')

  return (
    <section className="narrow">
      <h1>This page is not part of the shop.</h1>
      <Link to="/" className="text-link">
        Back to AzureFit
      </Link>
    </section>
  )
}
