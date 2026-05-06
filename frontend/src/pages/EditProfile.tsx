import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Specialty } from '../types'
import { Loader2, Save } from 'lucide-react'

export default function EditProfile() {
  const { user, isLoading: authLoading } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: specialties } = useQuery<Specialty[]>({
    queryKey: ['specialties'],
    queryFn: async () => {
      const res = await apiClient.get('/auth/specialties/')
      return res.data.results || res.data
    },
  })

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    bio: user?.bio || '',
    selectedSpecialties: user?.specialties?.map((s) => s.id) || [],
  })

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiClient.patch('/auth/me/', data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      navigate(`/profile/${user?.username}`)
    },
  })

  const update = (field: string, value: string | number[]) =>
    setForm((f) => ({ ...f, [field]: value }))

  const toggleSpecialty = (id: number) => {
    setForm((f) => ({
      ...f,
      selectedSpecialties: f.selectedSpecialties.includes(id)
        ? f.selectedSpecialties.filter((s) => s !== id)
        : [...f.selectedSpecialties, id],
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate({
      first_name: form.first_name,
      last_name: form.last_name,
      bio: form.bio,
      specialties: form.selectedSpecialties,
    })
  }

  if (authLoading || !user) return <p className="text-gray-500">Chargement...</p>

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <h1 className="text-2xl font-bold mb-6">Modifier mon profil</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Prénom</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2"
              value={form.first_name}
              onChange={(e) => update('first_name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2"
              value={form.last_name}
              onChange={(e) => update('last_name', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Biographie</label>
          <textarea
            className="w-full border rounded px-3 py-2 h-24"
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Spécialités</label>
          <div className="flex flex-wrap gap-2">
            {specialties?.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSpecialty(s.id)}
                className={`text-xs px-3 py-1 rounded-full border transition ${
                  form.selectedSpecialties.includes(s.id)
                    ? 'bg-medical-600 text-white border-medical-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-medical-500'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
        {updateMutation.isError && (
          <p className="text-red-600 text-sm">Erreur lors de la mise à jour.</p>
        )}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="bg-medical-600 text-white px-4 py-2 rounded font-semibold hover:bg-medical-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {updateMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" />
            Enregistrer
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="border px-4 py-2 rounded text-sm hover:bg-gray-50 transition"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}
