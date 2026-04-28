import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Loader2, Stethoscope } from 'lucide-react'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const { login, isLoginLoading, loginError } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login({ username, password })
      navigate('/')
    } catch {
      // error handled by hook
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-lg shadow">
      <div className="flex justify-center mb-6">
        <Stethoscope className="w-12 h-12 text-medical-600" />
      </div>
      <h1 className="text-2xl font-bold text-center mb-6">Connexion MedStack</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nom d'utilisateur</label>
          <input
            type="text"
            required
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-medical-500"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Mot de passe</label>
          <input
            type="password"
            required
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-medical-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {loginError && (
          <p className="text-red-600 text-sm">Nom d'utilisateur ou mot de passe incorrect.</p>
        )}
        <button
          type="submit"
          disabled={isLoginLoading}
          className="w-full bg-medical-600 text-white py-2 rounded font-semibold hover:bg-medical-700 transition disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isLoginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Se connecter
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Pas encore de compte ?{' '}
        <Link to="/register" className="text-medical-600 font-semibold hover:underline">
          S'inscrire
        </Link>
      </p>
    </div>
  )
}
