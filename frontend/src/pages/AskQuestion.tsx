import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Tag, Specialty, Question } from '../types'
import { Loader2 } from 'lucide-react'

export default function AskQuestion() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [qType, setQType] = useState('theoretical')
  const [selectedTags, setSelectedTags] = useState<number[]>([])
  const [specialty, setSpecialty] = useState<number | ''>('')

  const { data: tags } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      const res = await apiClient.get('/tags/')
      return res.data.results || res.data
    },
  })

  const { data: specialties } = useQuery<Specialty[]>({
    queryKey: ['specialties'],
    queryFn: async () => {
      const res = await apiClient.get('/auth/specialties/')
      return res.data.results || res.data
    },
  })

  const createQuestion = useMutation<Question, Error, void>({
    mutationFn: async () => {
      const res = await apiClient.post('/questions/', {
        title,
        content,
        question_type: qType,
        specialty: specialty || undefined,
        tag_ids: selectedTags,
      })
      return res.data as Question
    },
    onSuccess: (data: Question) => {
      navigate(`/questions/${data.id}`)
    },
  })

  const toggleTag = (id: number) => {
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <h1 className="text-2xl font-bold mb-6">Poser une question</h1>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Titre *</label>
          <input
            type="text"
            required
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-medical-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Résumez votre question en une phrase"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Type de question *</label>
          <select className="w-full border rounded px-3 py-2" value={qType} onChange={(e) => setQType(e.target.value)}>
            <option value="theoretical">Théorique</option>
            <option value="clinical_case">Cas clinique</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Spécialité</label>
          <select className="w-full border rounded px-3 py-2" value={specialty} onChange={(e) => setSpecialty(Number(e.target.value) || '')}>
            <option value="">-- Sélectionner --</option>
            {specialties?.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tags</label>
          <div className="flex flex-wrap gap-2">
            {tags?.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTag(t.id)}
                className={`text-xs px-3 py-1 rounded-full border transition ${selectedTags.includes(t.id) ? 'bg-medical-600 text-white border-medical-600' : 'bg-white text-gray-600 border-gray-300 hover:border-medical-500'}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description détaillée (Markdown) *</label>
          <textarea
            required
            className="w-full border rounded px-3 py-2 h-48 focus:outline-none focus:ring-2 focus:ring-medical-500 font-mono text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Décrivez votre question en détail... Vous pouvez utiliser du Markdown."
          />
        </div>
        {createQuestion.isError && (
          <p className="text-red-600 text-sm">Erreur lors de la création. Vérifiez les champs.</p>
        )}
        <button
          onClick={() => createQuestion.mutate()}
          disabled={createQuestion.isPending || !title.trim() || !content.trim()}
          className="bg-medical-600 text-white px-6 py-2 rounded font-semibold hover:bg-medical-700 transition disabled:opacity-50 flex items-center gap-2"
        >
          {createQuestion.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Publier la question
        </button>
      </div>
    </div>
  )
}
