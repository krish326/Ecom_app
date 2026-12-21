import { Link } from 'react-router-dom'
import { EmptyState } from '../components/StatusViews'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon="bi-signpost-split"
      title="Page not found"
      action={
        <Link to="/" className="btn btn-primary btn-sm">
          Back to shop
        </Link>
      }
    >
      The page you&apos;re looking for doesn&apos;t exist.
    </EmptyState>
  )
}
