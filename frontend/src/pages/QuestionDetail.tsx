import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import { useAuth } from '../hooks/useAuth'
import type { Question, Answer } from '../types'
import ReactMarkdown from 'react-markdown'
import { ThumbsUp, ThumbsDown, CheckCircle, MessageSquare, ArrowLeft, Loader2, Lock, BookmarkPlus, AlertTriangle } from 'lucide-react'
import CommentSection from '../components/CommentSection'
import ReportButton from '../components/ReportButton'

export default function QuestionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [answerContent, setAnswerContent] = useState('')
  const [answerRefs, setAnswerRefs] = useState('')
  const [answerAiWarning, setAnswerAiWarning] = useState<string | null>(null)

  const { data: question, isLoading } = useQuery<Question>({
    queryKey: ['question', id],
    queryFn: async () => {
      const res = await apiClient.get(`/questions/${id}/`)
      return res.data
    },
  })

  const { data: answers } = useQuery<Answer[]>({
    queryKey: ['answers', id],
    queryFn: async () => {
      const res = await apiClient.get(`/answers/question/${id}/`)
      return res.data
    },
    enabled: !!id,
  })

  const voteQuestion = useMutation({
    mutationFn: async (value: number) => {
      await apiClient.post(`/votes/question/${id}/`, { value })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['question', id] }),
  })

  const voteAnswer = useMutation({
    mutationFn: async ({ answerId, value }: { answerId: number; value: number }) => {
      await apiClient.post(`/votes/answer/${answerId}/`, { value })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['answers', id] }),
  })

  const acceptAnswer = useMutation({
    mutationFn: async (answerId: number) => {
      await apiClient.post(`/questions/${id}/accept/`, { answer_id: answerId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['question', id] })
      queryClient.invalidateQueries({ queryKey: ['answers', id] })
    },
  })

  const postAnswer = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/answers/question/${id}/`, { content: answerContent, references: answerRefs })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', id] })
      queryClient.invalidateQueries({ queryKey: ['question', id] })
      setAnswerContent('')
      setAnswerRefs('')
    },
  })

  const answerAiCheck = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiClient.post('/moderation/ai-check/', { text })
      return res.data as { risk_level: string; message: string }
    },
    onSuccess: (data) => {
      if (data.risk_level === 'high' || data.risk_level === 'medium') {
        setAnswerAiWarning(data.message)
      } else {
        setAnswerAiWarning(null)
      }
    },
  })

  const runAnswerAiCheck = useCallback(
    (text: string) => { answerAiCheck.mutate(text) },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      if (answerContent.length > 20) {
        runAnswerAiCheck(answerContent)
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [answerContent, runAnswerAiCheck])

  const closeQuestion = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/questions/${id}/close/`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['question', id] }),
  })

  const followTag = useMutation({
    mutationFn: async (tagId: number) => {
      const res = await apiClient.post(`/auth/follow-tag/${tagId}/`)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['question', id] }),
  })

  if (isLoading || !question) return <p className="text-gray-500">Chargement...</p>

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/questions')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
        <ArrowLeft className="w-4 h-4" /> Retour aux questions
      </button>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <button onClick={() => voteQuestion.mutate(1)} className="text-gray-400 hover:text-green-600">
              <ThumbsUp className="w-6 h-6" />
            </button>
            <span className="font-bold text-lg">{question.score}</span>
            <button onClick={() => voteQuestion.mutate(-1)} className="text-gray-400 hover:text-red-600">
              <ThumbsDown className="w-6 h-6" />
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{question.title}</h1>
            <div className="flex gap-2 mt-2 mb-4 flex-wrap items-center">
              {question.tags.map((t) => (
                <span key={t.id} className="flex items-center gap-1 bg-medical-50 text-medical-700 text-xs px-2 py-0.5 rounded-full">
                  {t.name}
                  {user && (
                    <button
                      onClick={() => followTag.mutate(t.id)}
                      title="Suivre ce tag"
                      className="hover:text-medical-900"
                    >
                      <BookmarkPlus className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
              <span className={`text-xs px-2 py-0.5 rounded-full ${question.status === 'resolved' ? 'bg-green-100 text-green-700' : question.status === 'closed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{question.status}</span>
              {user && (user.role === 'moderator' || user.role === 'doctor' || user.id === question.author.id) && question.status !== 'closed' && (
                <button
                  onClick={() => closeQuestion.mutate()}
                  disabled={closeQuestion.isPending}
                  className="text-xs flex items-center gap-1 text-red-600 hover:underline disabled:opacity-50"
                >
                  <Lock className="w-3 h-3" />
                  Clôturer
                </button>
              )}
            </div>
            <div className="prose max-w-none text-gray-700">
              <ReactMarkdown>{question.content}</ReactMarkdown>
            </div>
            {question.image && (
              <img src={`http://127.0.0.1:8000${question.image}`} alt="Question" className="mt-4 max-h-64 rounded border" />
            )}
            <div className="mt-4 text-xs text-gray-400 flex justify-between items-center">
              <span>Posée par {question.author.username} • {new Date(question.created_at).toLocaleString('fr-FR')}</span>
              <ReportButton contentType="question" objectId={question.id} />
            </div>
            <CommentSection questionId={question.id} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          {answers?.length || 0} Réponse(s)
        </h2>
        {answers?.map((a) => (
          <div key={a.id} className={`bg-white p-5 rounded-lg shadow-sm border ${a.is_accepted ? 'border-green-400 ring-1 ring-green-200' : ''}`}>
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-2">
                <button onClick={() => voteAnswer.mutate({ answerId: a.id, value: 1 })} className="text-gray-400 hover:text-green-600">
                  <ThumbsUp className="w-5 h-5" />
                </button>
                <span className="font-bold">{a.score}</span>
                <button onClick={() => voteAnswer.mutate({ answerId: a.id, value: -1 })} className="text-gray-400 hover:text-red-600">
                  <ThumbsDown className="w-5 h-5" />
                </button>
                {a.is_accepted && <CheckCircle className="w-6 h-6 text-green-600" />}
              </div>
              <div className="flex-1">
                <div className="prose max-w-none text-gray-700 text-sm">
                  <ReactMarkdown>{a.content}</ReactMarkdown>
                </div>
                {a.references && (
                  <div className="mt-3 text-sm text-gray-500">
                    <span className="font-semibold">Références :</span>
                    <p className="italic">{a.references}</p>
                  </div>
                )}
                <div className="mt-3 text-xs text-gray-400 flex justify-between items-center">
                  <span>par {a.author.username} • {new Date(a.created_at).toLocaleString('fr-FR')}</span>
                  <div className="flex items-center gap-3">
                    {!a.is_accepted && user && question.author.id === user.id && (
                      <button
                        onClick={() => acceptAnswer.mutate(a.id)}
                        className="text-green-600 hover:underline text-xs font-semibold"
                      >
                        Accepter cette réponse
                      </button>
                    )}
                    <ReportButton contentType="answer" objectId={a.id} />
                  </div>
                </div>
                <CommentSection answerId={a.id} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-5 rounded-lg shadow-sm border">
        <h3 className="font-bold mb-3">Votre réponse</h3>
        <textarea
          className="w-full border rounded px-3 py-2 h-32 focus:outline-none focus:ring-2 focus:ring-medical-500"
          placeholder="Rédigez votre réponse en Markdown..."
          value={answerContent}
          onChange={(e) => setAnswerContent(e.target.value)}
        />
        {answerAiWarning && (
          <div className="mt-2 flex items-start gap-2 bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{answerAiWarning}</p>
              <p className="text-xs mt-1">La plateforme ne remplace pas une consultation médicale. Un modérateur pourra examiner ce contenu.</p>
            </div>
          </div>
        )}
        {answerAiCheck.isPending && (
          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            Analyse IA du contenu en cours...
          </p>
        )}
        <input
          type="text"
          className="w-full border rounded px-3 py-2 mt-2 text-sm"
          placeholder="Références bibliographiques (optionnel)"
          value={answerRefs}
          onChange={(e) => setAnswerRefs(e.target.value)}
        />
        <button
          onClick={() => postAnswer.mutate()}
          disabled={postAnswer.isPending || !answerContent.trim()}
          className="mt-3 bg-medical-600 text-white px-4 py-2 rounded font-semibold hover:bg-medical-700 transition disabled:opacity-50 flex items-center gap-2"
        >
          {postAnswer.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Publier la réponse
        </button>
      </div>
    </div>
  )
}
