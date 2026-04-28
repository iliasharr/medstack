import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { User } from '../types'
import ReactMarkdown from 'react-markdown'
import { MessageSquare, Send } from 'lucide-react'

interface CommentItem {
  id: number
  content: string
  author: User
  parent: number | null
  replies: CommentItem[]
  created_at: string
}

interface CommentSectionProps {
  questionId?: number
  answerId?: number
}

export default function CommentSection({ questionId, answerId }: CommentSectionProps) {
  const queryClient = useQueryClient()
  const [newComment, setNewComment] = useState('')
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [replyContent, setReplyContent] = useState('')

  const endpoint = questionId ? `/comments/question/${questionId}/` : `/comments/answer/${answerId}/`

  const { data: comments, isLoading } = useQuery<CommentItem[]>({
    queryKey: ['comments', questionId, answerId],
    queryFn: async () => {
      const res = await apiClient.get(endpoint)
      return res.data
    },
  })

  const postComment = useMutation({
    mutationFn: async (content: string) => {
      await apiClient.post(endpoint, { content })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', questionId, answerId] })
      setNewComment('')
    },
  })

  const postReply = useMutation({
    mutationFn: async ({ content, parent }: { content: string; parent: number }) => {
      await apiClient.post(endpoint, { content, parent })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', questionId, answerId] })
      setReplyContent('')
      setReplyTo(null)
    },
  })

  return (
    <div className="mt-4 border-t pt-4">
      <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-1 mb-3">
        <MessageSquare className="w-4 h-4" />
        Commentaires
      </h4>

      {isLoading ? (
        <p className="text-xs text-gray-400">Chargement...</p>
      ) : (
        <div className="space-y-3">
          {comments?.map((c) => (
            <div key={c.id} className="text-sm">
              <div className="bg-gray-50 p-3 rounded">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-gray-800 text-xs">{c.author.username}</span>
                  <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="prose prose-sm max-w-none text-gray-700 mt-1">
                  <ReactMarkdown>{c.content}</ReactMarkdown>
                </div>
                <button
                  onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
                  className="text-xs text-medical-600 hover:underline mt-1"
                >
                  Répondre
                </button>
              </div>

              {replyTo === c.id && (
                <div className="mt-2 ml-4 flex gap-2">
                  <input
                    type="text"
                    className="flex-1 border rounded px-2 py-1 text-sm"
                    placeholder="Votre réponse..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && replyContent.trim()) {
                        postReply.mutate({ content: replyContent, parent: c.id })
                      }
                    }}
                  />
                  <button
                    onClick={() => postReply.mutate({ content: replyContent, parent: c.id })}
                    disabled={!replyContent.trim()}
                    className="text-medical-600 disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}

              {c.replies?.length > 0 && (
                <div className="ml-4 mt-2 space-y-2 border-l-2 border-gray-200 pl-3">
                  {c.replies.map((r) => (
                    <div key={r.id} className="bg-gray-50 p-2 rounded text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-gray-800">{r.author.username}</span>
                        <span className="text-gray-400">{new Date(r.created_at).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="prose prose-sm max-w-none text-gray-700 mt-1">
                        <ReactMarkdown>{r.content}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {comments?.length === 0 && <p className="text-xs text-gray-400">Aucun commentaire.</p>}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          className="flex-1 border rounded px-3 py-2 text-sm"
          placeholder="Ajouter un commentaire..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newComment.trim()) {
              postComment.mutate(newComment)
            }
          }}
        />
        <button
          onClick={() => postComment.mutate(newComment)}
          disabled={!newComment.trim()}
          className="bg-medical-600 text-white px-3 py-2 rounded text-sm hover:bg-medical-700 transition disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
