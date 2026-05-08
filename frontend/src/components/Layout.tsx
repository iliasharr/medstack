import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Activity, LogOut, PlusCircle, Search, User, Rss, Tag, Shield } from 'lucide-react'
import NotificationBell from './NotificationBell'

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-medical-700 text-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <Activity className="w-6 h-6" />
            MedStack
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center bg-medical-600 rounded px-3 py-1.5">
              <Search className="w-4 h-4 opacity-70" />
              <input
                type="text"
                placeholder="Rechercher..."
                className="bg-transparent border-none outline-none text-sm ml-2 placeholder-white/70 w-48"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/questions?search=${(e.target as HTMLInputElement).value}`)
                  }
                }}
              />
            </div>
            {isAuthenticated ? (
              <>
                <span className="hidden sm:inline text-sm opacity-90">
                  {user?.reputation_score ?? 0} pts
                </span>
                <Link
                  to="/feed"
                  className="hidden sm:flex items-center gap-1 text-sm hover:underline"
                  title="Fil d'actualité"
                >
                  <Rss className="w-4 h-4" />
                </Link>
                <Link
                  to="/tags"
                  className="hidden sm:flex items-center gap-1 text-sm hover:underline"
                  title="Tags médicaux"
                >
                  <Tag className="w-4 h-4" />
                </Link>
                {(user?.role === 'moderator' || user?.is_staff) && (
                  <Link
                    to="/moderation"
                    className="hidden sm:flex items-center gap-1 text-sm hover:underline text-yellow-200"
                    title="Tableau de modération"
                  >
                    <Shield className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  to="/ask"
                  className="flex items-center gap-1 bg-white text-medical-700 px-3 py-1.5 rounded text-sm font-semibold hover:bg-gray-100 transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Poser une question
                </Link>
                <NotificationBell />
                <Link
                  to={`/profile/${user?.username}`}
                  className="text-sm hover:underline"
                  title="Mon profil"
                >
                  <User className="w-4 h-4" />
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center gap-1 text-sm hover:underline"
                  title="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm hover:underline">Connexion</Link>
                <Link to="/register" className="bg-white text-medical-700 px-3 py-1.5 rounded text-sm font-semibold hover:bg-gray-100 transition">
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-white border-t mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4 text-xs text-gray-500 text-center">
          <p className="mb-1 font-semibold text-red-600">
            Avertissement : MedStack ne remplace pas une consultation médicale.
          </p>
          <p>MedStack - Plateforme collaborative pour professionnels de santé et étudiants.</p>
        </div>
      </footer>
    </div>
  )
}
