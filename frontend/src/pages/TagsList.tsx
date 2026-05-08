import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { Tag as TagIcon, Search, BookmarkPlus, BookmarkCheck } from 'lucide-react'

interface Tag {
  id: number
  name: string
  description: string
  category: string
  question_count: number
}

const CATEGORY_LABELS: Record<string, string> = {
  cim10: 'CIM-10',
  specialty: 'Spécialité',
  type: 'Type',
  general: 'Général',
}

const CATEGORY_COLORS: Record<string, string> = {
  cim10: 'bg-blue-50 text-blue-700 border-blue-200',
  specialty: 'bg-purple-50 text-purple-700 border-purple-200',
  type: 'bg-orange-50 text-orange-700 border-orange-200',
  general: 'bg-gray-50 text-gray-700 border-gray-200',
}

export default function TagsList() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const { data: tags, isLoading } = useQuery<Tag[]>({
    queryKey: ['tags-full'],
    queryFn: async () => {
      const res = await apiClient.get('/tags/')
      return res.data.results || res.data
    },
  })

  const { data: followedTags } = useQuery<number[]>({
    queryKey: ['followed-tags'],
    queryFn: async () => {
      const res = await apiClient.get('/auth/me/')
      return (res.data.followed_tags ?? []) as number[]
    },
    enabled: !!user,
  })

  const followTag = useMutation({
    mutationFn: async (tagId: number) => {
      await apiClient.post(`/auth/follow-tag/${tagId}/`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followed-tags'] })
    },
  })

  const filtered = (tags ?? []).filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase())
    const matchCategory = categoryFilter === 'all' || t.category === categoryFilter
    return matchSearch && matchCategory
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <TagIcon className="w-7 h-7 text-medical-600" />
        <h1 className="text-2xl font-bold text-gray-900">Tags médicaux</h1>
        <span className="text-sm text-gray-400 ml-auto">{filtered.length} tags</span>
      </div>

      <p className="text-sm text-gray-500">
        Les tags permettent d'indexer les questions selon la nomenclature médicale (CIM-10, SNOMED CT, spécialités).
        Abonnez-vous aux tags qui vous intéressent pour personnaliser votre fil d'actualité.
      </p>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex items-center bg-white border rounded px-3 py-1.5 flex-1 min-w-48">
          <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher un tag..."
            className="outline-none text-sm w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'cim10', 'specialty', 'type', 'general'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs rounded-full border font-medium transition ${
                categoryFilter === cat
                  ? 'bg-medical-600 text-white border-medical-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-medical-400'
              }`}
            >
              {cat === 'all' ? 'Tous' : CATEGORY_LABELS[cat] ?? cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-gray-500">Chargement des tags...</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filtered.map((tag) => {
          const isFollowed = followedTags?.includes(tag.id) ?? false
          return (
            <div key={tag.id} className="bg-white border rounded-lg p-4 hover:shadow-sm transition flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    onClick={() => navigate(`/questions?tag=${tag.name}`)}
                    className="font-semibold text-medical-700 hover:underline text-sm"
                  >
                    {tag.name}
                  </button>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[tag.category] ?? CATEGORY_COLORS.general}`}>
                    {CATEGORY_LABELS[tag.category] ?? tag.category}
                  </span>
                </div>
                {user && (
                  <button
                    onClick={() => followTag.mutate(tag.id)}
                    title={isFollowed ? 'Se désabonner' : "S'abonner"}
                    className={`shrink-0 transition ${isFollowed ? 'text-medical-600' : 'text-gray-300 hover:text-medical-500'}`}
                  >
                    {isFollowed ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                  </button>
                )}
              </div>
              {tag.description && (
                <p className="text-xs text-gray-500 line-clamp-2">{tag.description}</p>
              )}
              <div className="text-xs text-gray-400 mt-auto">
                <Link to={`/questions?tag=${tag.name}`} className="hover:underline">
                  {tag.question_count ?? 0} question{(tag.question_count ?? 0) !== 1 ? 's' : ''}
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {!isLoading && filtered.length === 0 && (
        <p className="text-center text-gray-400 py-8">Aucun tag trouvé.</p>
      )}
    </div>
  )
}
