import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Question } from '../types'
import { MessageCircle, Eye, ThumbsUp, Rss } from 'lucide-react'

export default function Feed() {
  const { data, isLoading } = useQuery<Question[]>({
    queryKey: ['feed'],
    queryFn: async () => {
      const res = await apiClient.get('/questions/feed/')
      return res.data.results || res.data
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Rss className="w-6 h-6 text-medical-600" />
        <h1 className="text-2xl font-bold text-gray-900">Fil d'actualité</h1>
      </div>
      <p className="text-sm text-gray-500">
        Questions personnalisées selon vos spécialités et abonnements.
      </p>

      {isLoading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : (
        <div className="space-y-3">
          {data?.map((q) => (
            <div key={q.id} className="bg-white p-4 rounded-lg shadow-sm border hover:shadow transition">
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1 text-sm text-gray-600 min-w-[3rem]">
                  <div className="flex items-center gap-1 font-semibold text-medical-700">
                    <ThumbsUp className="w-4 h-4" />
                    {q.score}
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    {q.answer_count}
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <Eye className="w-3 h-3" />
                    {q.views_count}
                  </div>
                </div>
                <div className="flex-1">
                  <Link to={`/questions/${q.id}`} className="text-lg font-semibold text-medical-700 hover:underline">
                    {q.title}
                  </Link>
                  <p className="text-gray-600 text-sm line-clamp-2 mt-1">{q.content.substring(0, 200)}...</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {q.tags.map((t) => (
                      <span key={t.id} className="bg-medical-50 text-medical-700 text-xs px-2 py-0.5 rounded-full">
                        {t.name}
                      </span>
                    ))}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${q.status === 'resolved' ? 'bg-green-100 text-green-700' : q.status === 'closed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {q.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    par {q.author.username} • {new Date(q.created_at).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {data?.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              <p>Aucune question dans votre fil.</p>
              <p className="text-sm mt-1">Suivez des tags ou des utilisateurs pour personnaliser votre fil.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
