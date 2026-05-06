import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Question } from '../types'
import { MessageCircle, Eye, ThumbsUp, Search } from 'lucide-react'

export default function QuestionList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')

  const status = searchParams.get('status') || ''
  const qType = searchParams.get('type') || ''
  const tag = searchParams.get('tag') || ''

  const { data, isLoading } = useQuery({
    queryKey: ['questions', status, qType, tag, search],
    queryFn: async () => {
      const res = await apiClient.get('/questions/', {
        params: { status: status || undefined, type: qType || undefined, tag: tag || undefined, search: search || undefined },
      })
      return res.data.results as Question[]
    },
  })

  useEffect(() => {
    if (search) {
      setSearchParams({ search })
    }
  }, [search, setSearchParams])

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Questions récentes</h1>
        <div className="flex gap-2">
          <div className="flex items-center bg-white border rounded px-3 py-1.5">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="ml-2 outline-none text-sm w-40"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setSearchParams({ search })}
            />
          </div>
          <select
            className="border rounded px-2 py-1.5 text-sm bg-white"
            value={status}
            onChange={(e) => setSearchParams({ status: e.target.value, type: qType, tag })}
          >
            <option value="">Tous statuts</option>
            <option value="open">Ouvert</option>
            <option value="resolved">Résolu</option>
            <option value="closed">Clôturé</option>
          </select>
          <select
            className="border rounded px-2 py-1.5 text-sm bg-white"
            value={qType}
            onChange={(e) => setSearchParams({ status, type: e.target.value, tag })}
          >
            <option value="">Tous types</option>
            <option value="clinical_case">Cas clinique</option>
            <option value="theoretical">Théorique</option>
          </select>
        </div>
      </div>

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
          {data?.length === 0 && <p className="text-gray-500 text-center py-10">Aucune question trouvée.</p>}
        </div>
      )}
    </div>
  )
}
