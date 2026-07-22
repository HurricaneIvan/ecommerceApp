import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="state">
      <h1 className="bag__title">This page could not be found.</h1>
      <Link to="/" className="link-cta">
        Go to the store
      </Link>
    </div>
  )
}
