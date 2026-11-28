import { Link } from 'react-router-dom'
import { ArrowLeft, Home } from 'lucide-react'
import { ROUTES } from '../../routes/routeConfig'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-4 text-center">
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.4) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-lg">
        {/* 404 */}
        <div className="font-display font-bold text-gold/20 text-[180px] leading-none select-none mb-0">
          404
        </div>

        <div className="-mt-8 mb-6">
          <div className="divider-gold mx-auto mb-6" />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
            Page Not Found
          </h1>
          <p className="text-white/50 text-base leading-relaxed">
            The page you are looking for doesn't exist, may have been moved, or the URL is incorrect.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to={ROUTES.HOME} className="btn-primary">
            <Home size={15} />
            Back to Home
          </Link>
          <Link to={ROUTES.CONTACT} className="btn-outline-white">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}
