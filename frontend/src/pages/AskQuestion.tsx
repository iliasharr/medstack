import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { Tag, Specialty, Question } from '../types'
import { Loader2, ImagePlus, AlertTriangle } from 'lucide-react'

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
  const [aiWarning, setAiWarning] = useState<string | null>(null)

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

  const { data: similarQuestions } = useQuery<Question[]>({
    queryKey: ['similar-questions', title],
    queryFn: async () => {
      if (title.length < 5) return []
      const res = await apiClient.get('/questions/', { params: { search: title, limit: 3 } })
      return (res.data.results || []).slice(0, 3) as Question[]
    },
    enabled: title.length >= 5,
  })

  const aiCheck = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiClient.post('/moderation/ai-check/', { text })
      return res.data as { risk_level: string; message: string }
    },
    onSuccess: (data) => {
      if (data.risk_level === 'high' || data.risk_level === 'medium') {
        setAiWarning(data.message)
      } else {
        setAiWarning(null)
      }
    },
  })

  const runAiCheck = useCallback(
    (text: string) => { aiCheck.mutate(text) },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      if (content.length > 20) {
        runAiCheck(content)
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [content, runAiCheck])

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
          {similarQuestions && similarQuestions.length > 0 && (
            <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded p-2 text-sm">
              <p className="font-semibold text-yellow-800 mb-1">Questions similaires trouvées :</p>
              <ul className="space-y-1">
                {similarQuestions.map((q) => (
                  <li key={q.id}>
                    <Link to={`/questions/${q.id}`} className="text-medical-700 hover:underline">
                      {q.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Type de question *</label>
          <select className="w-full border rounded px-3 py-2" value={qType} onChange={(e) => setQType(e.target.value)}>
            <option value="theoretical">Théorique</option>
            <option value="clinical_case">Cas clinique</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Specialite</label>
          <select className="w-full border rounded px-3 py-2" value={specialty} onChange={(e) => setSpecialty(Number(e.target.value) || '')}>
            <option value="">-- Selectionner --</option>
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
          <label className="block text-sm font-medium mb-1">Description detaillee (Markdown) *</label>
          <textarea
            required
            className="w-full border rounded px-3 py-2 h-48 focus:outline-none focus:ring-2 focus:ring-medical-500 font-mono text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Decrivez votre question en detail... Vous pouvez utiliser du Markdown."
          />
          {aiWarning && (
            <div className="mt-2 flex items-start gap-2 bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{aiWarning}</p>
                <p className="text-xs mt-1">La plateforme ne remplace pas une consultation medicale. Un moderateur pourra examiner ce contenu.</p>
              </div>
            </div>
          )}
          {aiCheck.isPending && (
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              Analyse IA du contenu en cours...
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Image (anonymisee)</label>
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
            <img src={imagePreview} alt="Previsualisation" className="mt-2 max-h-48 rounded border" />
          )}
        </div>

        {createQuestion.isError && (
          <p className="text-red-600 text-sm">Erreur lors de la creation. Verifiez les champs.</p>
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
