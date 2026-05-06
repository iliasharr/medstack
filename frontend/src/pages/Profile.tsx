import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import { useAuth } from '../hooks/useAuth'
import type { User, Question, Answer } from '../types'
import { Award, MessageCircle, ThumbsUp, Calendar, ShieldCheck, UserPlus, UserCheck, Edit } from 'lucide-react'

export default function Profile() {
  const { username } = useParams<{ username: string }>()
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()
  const isMe = currentUser?.username === username

  const { data: profileUser, isLoading } = useQuery<User>({
    queryKey: ['user', username],
    queryFn: async () => {
      const res = await apiClient.get(`/auth/profile/${username}/`)
      return res.data
    },
  })

  const { data: userQuestions } = useQuery<Question[]>({
    queryKey: ['user-questions', username],
    queryFn: async () => {
      const res = await apiClient.get('/questions/', { params: { search: '', limit: 50 } })
      const all = (res.data.results || []) as Question[]
      return all.filter((q) => q.author.username === username)
    },
    enabled: !!profileUser,
  })

  const { data: userAnswers } = useQuery<Answer[]>({
    queryKey: ['user-answers', username],
    queryFn: async () => {
      // Fetch all answers via backend endpoint doesn't exist for user answers,
      // so we fetch questions and scan answers (not ideal but works for demo)
      const res = await apiClient.get('/questions/', { params: { search: '', limit: 100 } })
      const allQuestions = (res.data.results || []) as Question[]
      const answers: Answer[] = []
      for (const q of allQuestions) {
        const aRes = await apiClient.get(`/answers/question/${q.id}/`)
        const questionAnswers = (aRes.data || []) as Answer[]
        answers.push(...questionAnswers.filter((a) => a.author.username === username))
      }
      return answers
    },
    enabled: !!profileUser,
  })

  const { data: followStatus } = useQuery<{ is_following: boolean }>({
    queryKey: ['is-following', username],
    queryFn: async () => {
      const res = await apiClient.get(`/auth/is-following/${username}/`)
      return res.data
    },
    enabled: !!currentUser && !isMe,
  })

  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(`/auth/follow/${username}/`)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', username] })
      queryClient.invalidateQueries({ queryKey: ['is-following', username] })
    },
  })

  if (isLoading || !profileUser) return <p className="text-gray-500">Chargement...</p>

  const isFollowing = followStatus?.is_following ?? false

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center gap-4">
        <div className="w-16 h-16 bg-medical-100 rounded-full flex items-center justify-center text-medical-700 text-2xl font-bold">
          {profileUser.username[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">
            {profileUser.first_name} {profileUser.last_name}
          </h1>
          <p className="text-gray-500 text-sm">@{profileUser.username}</p>
          <div className="flex gap-3 mt-2 text-sm">
            <span className="bg-medical-50 text-medical-700 px-2 py-0.5 rounded-full capitalize">
              {profileUser.role}
            </span>
            {profileUser.is_verified && (
              <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Vérifié
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {isMe ? (
            <Link
              to={`/profile/${username}/edit`}
              className="flex items-center gap-1 text-sm border px-3 py-1.5 rounded hover:bg-gray-50 transition"
            >
              <Edit className="w-4 h-4" />
              Modifier
            </Link>
          ) : currentUser ? (
            <button
              onClick={() => followMutation.mutate()}
              disabled={followMutation.isPending}
              className="flex items-center gap-1 text-sm border px-3 py-1.5 rounded hover:bg-gray-50 transition disabled:opacity-50"
            >
              {isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {isFollowing ? 'Suivi' : 'Suivre'}
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <ThumbsUp className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{profileUser.reputation_score}</div>
          <div className="text-xs text-gray-500">Réputation</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <MessageCircle className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{userQuestions?.length ?? 0}</div>
          <div className="text-xs text-gray-500">Questions</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <MessageCircle className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{userAnswers?.length ?? 0}</div>
          <div className="text-xs text-gray-500">Réponses</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <Award className="w-6 h-6 text-medical-600 mx-auto mb-1" />
          <div className="text-xl font-bold">{profileUser.badges?.length ?? 0}</div>
          <div className="text-xs text-gray-500">Badges</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-bold mb-3">À propos</h2>
        <p className="text-gray-600 text-sm">{profileUser.bio || 'Aucune biographie renseignée.'}</p>
        {profileUser.specialties && profileUser.specialties.length > 0 && (
          <div className="mt-3">
            <span className="text-sm font-semibold">Spécialités :</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {profileUser.specialties.map((s) => (
                <span key={s.id} className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 text-xs text-gray-400 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Membre depuis {new Date(profileUser.created_at).toLocaleDateString('fr-FR')}
        </div>
      </div>

      {profileUser.badges && profileUser.badges.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-bold mb-3">Badges</h2>
          <div className="flex flex-wrap gap-2">
            {profileUser.badges.map((b, idx) => (
              <span
                key={idx}
                className="bg-yellow-50 text-yellow-700 text-xs px-3 py-1 rounded-full border border-yellow-200 flex items-center gap-1"
              >
                <Award className="w-3 h-3" />
                {b.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {userQuestions && userQuestions.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-bold mb-3">Questions posées</h2>
          <ul className="space-y-2">
            {userQuestions.map((q) => (
              <li key={q.id}>
                <Link to={`/questions/${q.id}`} className="text-medical-700 hover:underline text-sm">
                  {q.title}
                </Link>
                <span className="text-xs text-gray-400 ml-2">
                  {new Date(q.created_at).toLocaleDateString('fr-FR')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {userAnswers && userAnswers.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-bold mb-3">Réponses données</h2>
          <ul className="space-y-2">
            {userAnswers.map((a) => (
              <li key={a.id}>
                <Link to={`/questions/${a.question}`} className="text-medical-700 hover:underline text-sm">
                  Réponse à la question #{a.question}
                </Link>
                <span className="text-xs text-gray-400 ml-2">
                  Score: {a.score} {a.is_accepted ? '✅' : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
