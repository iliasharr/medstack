import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { User } from '../types'
import { Award, MessageCircle, ThumbsUp, Calendar, ShieldCheck } from 'lucide-react'

export default function Profile() {
  const { username } = useParams<{ username: string }>()

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['user', username],
    queryFn: async () => {
      const res = await apiClient.get(`/auth/profile/${username}/`)
      return res.data
    },
  })

  if (isLoading || !user) return <p className="text-gray-500">Chargement...</p>

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center gap-4">
        <div className="w-16 h-16 bg-medical-100 rounded-full flex items-center justify-center text-medical-700 text-2xl font-bold">
          {user.username[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{user.first_name} {user.last_name}</h1>
          <p className="text-gray-500 text-sm">@{user.username}</p>
          <div className="flex gap-3 mt-2 text-sm">
            <span className="bg-medical-50 text-medical-700 px-2 py-0.5 rounded-full capitalize">{user.role}</span>
            {user.is_verified && (
              <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Vérifié
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <ThumbsUp className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{user.reputation_score}</div>
          <div className="text-xs text-gray-500">Réputation</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <MessageCircle className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">-</div>
          <div className="text-xs text-gray-500">Questions</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <Award className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{user.badges?.length ?? 0}</div>
          <div className="text-xs text-gray-500">Badges</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-bold mb-3">À propos</h2>
        <p className="text-gray-600 text-sm">{user.bio || "Aucune biographie renseignée."}</p>
        {user.specialties && user.specialties.length > 0 && (
          <div className="mt-3">
            <span className="text-sm font-semibold">Spécialités :</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.specialties.map((s) => (
                <span key={s.id} className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">{s.name}</span>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 text-xs text-gray-400 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Membre depuis {new Date(user.created_at).toLocaleDateString('fr-FR')}
        </div>
      </div>

      {user.badges && user.badges.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-bold mb-3">Badges</h2>
          <div className="flex flex-wrap gap-2">
            {user.badges.map((b, idx) => (
              <span key={idx} className="bg-yellow-50 text-yellow-700 text-xs px-3 py-1 rounded-full border border-yellow-200 flex items-center gap-1">
                <Award className="w-3 h-3" />
                {b.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
