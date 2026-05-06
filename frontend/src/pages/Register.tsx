import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Loader2, Stethoscope } from 'lucide-react'
import type { AxiosError } from 'axios'

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    role: 'patient',
    inpe_number: '',
    diploma: '',
  })
  const { register, isRegisterLoading, registerError } = useAuth()
  const navigate = useNavigate()

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await register(form)
      navigate('/')
    } catch {
      // error handled by hook
    }
  }

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white p-8 rounded-lg shadow">
      <div className="flex justify-center mb-6">
        <Stethoscope className="w-12 h-12 text-medical-600" />
      </div>
      <h1 className="text-2xl font-bold text-center mb-6">Inscription MedStack</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Prénom</label>
            <input type="text" className="w-full border rounded px-3 py-2" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom</label>
            <input type="text" className="w-full border rounded px-3 py-2" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Nom d'utilisateur *</label>
          <input type="text" required className="w-full border rounded px-3 py-2" value={form.username} onChange={(e) => update('username', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input type="email" required className="w-full border rounded px-3 py-2" value={form.email} onChange={(e) => update('email', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Mot de passe *</label>
            <input type="password" required minLength={8} className="w-full border rounded px-3 py-2" value={form.password} onChange={(e) => update('password', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmer *</label>
            <input type="password" required className="w-full border rounded px-3 py-2" value={form.password_confirm} onChange={(e) => update('password_confirm', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Rôle *</label>
          <select className="w-full border rounded px-3 py-2" value={form.role} onChange={(e) => update('role', e.target.value)}>
            <option value="patient">Patient</option>
            <option value="student">Étudiant en médecine</option>
            <option value="doctor">Médecin / Professionnel de santé</option>
          </select>
        </div>
        {form.role === 'doctor' && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">Numéro INPE *</label>
              <input type="text" required className="w-full border rounded px-3 py-2" value={form.inpe_number} onChange={(e) => update('inpe_number', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Diplôme</label>
              <input type="text" className="w-full border rounded px-3 py-2" value={form.diploma} onChange={(e) => update('diploma', e.target.value)} />
            </div>
          </>
        )}
        {registerError && (
          <p className="text-red-600 text-sm">
            {(registerError as AxiosError<{ detail?: string }>)?.response?.data?.detail || 'Erreur lors de l\'inscription. Vérifiez les champs.'}
          </p>
        )}
        <button
          type="submit"
          disabled={isRegisterLoading}
          className="w-full bg-medical-600 text-white py-2 rounded font-semibold hover:bg-medical-700 transition disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isRegisterLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Créer mon compte
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Déjà un compte ?{' '}
        <Link to="/login" className="text-medical-600 font-semibold hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  )
}
