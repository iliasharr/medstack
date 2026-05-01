import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Tag, Specialty, Question } from '../types'
import { Loader2, ImagePlus } from 'lucide-react'

export default function AskQuestion() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [qType, setQType] = useState('theoretical')
  const [selectedTags, setSelectedTags] = useState<number[]>([])
  const [specialty, setSpecialty] = useState<number | ''>('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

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
      const formData = new FormData()
      formData.append('title', title)
      formData.append('content', content)
      formData.append('question_type', qType)
      if (specialty) formData.append('specialty', String(specialty))
      selectedTags.forEach((tid) => formData.append('tag_ids', String(tid)))
      if (image) formData.append('image', image)

      const res = await apiClient.post('/questions/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setImage(file)
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    } else {
      setImagePreview(null)
    }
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

        <div>
          <label className="block text-sm font-medium mb-1">Image (anonymisée)</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 border border-dashed border-gray-300 rounded px-4 py-3 text-sm text-gray-600 hover:border-medical-500 hover:text-medical-600 transition w-full justify-center"
          >
            <ImagePlus className="w-5 h-5" />
            {image ? image.name : 'Cliquez pour ajouter une image (radio, ECG, histologie...)'}
          </button>
          {imagePreview && (
            <img src={imagePreview} alt="Prévisualisation" className="mt-2 max-h-48 rounded border" />
          )}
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
