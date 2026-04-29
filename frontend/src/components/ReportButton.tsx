import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import { Flag } from 'lucide-react'

interface ReportButtonProps {
  contentType: 'question' | 'answer'
  objectId: number
}

export default function ReportButton({ contentType, objectId }: ReportButtonProps) {
  const [showForm, setShowForm] = useState(false)
  const [reason, setReason] = useState('inappropriate')
  const [description, setDescription] = useState('')
  const queryClient = useQueryClient()

  const report = useMutation({
    mutationFn: async () => {
      await apiClient.post('/moderation/', {
        content_type: contentType,
        object_id: objectId,
        reason,
        description,
      })
    },
    onSuccess: () => {
      setShowForm(false)
      setDescription('')
      alert('Signalement envoyé. Merci pour votre vigilance.')
    },
  })

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShowForm(!showForm)}
        className="text-gray-400 hover:text-red-500 text-xs flex items-center gap-1 transition"
        title="Signaler"
      >
        <Flag className="w-3 h-3" />
        Signaler
      </button>

      {showForm && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-50 p-3">
          <p className="text-sm font-semibold mb-2">Signaler ce contenu</p>
          <select
            className="w-full border rounded px-2 py-1 text-sm mb-2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            <option value="inappropriate">Contenu inapproprié</option>
            <option value="dangerous">Conseil dangereux</option>
            <option value="off_topic">Hors sujet</option>
            <option value="duplicate">Dupliqué</option>
            <option value="other">Autre</option>
          </select>
          <textarea
            className="w-full border rounded px-2 py-1 text-sm h-16 mb-2"
            placeholder="Description (optionnelle)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowForm(false)}
              className="text-xs text-gray-500 hover:underline"
            >
              Annuler
            </button>
            <button
              onClick={() => report.mutate()}
              disabled={report.isPending}
              className="bg-red-500 text-white text-xs px-3 py-1 rounded hover:bg-red-600 transition disabled:opacity-50"
            >
              {report.isPending ? 'Envoi...' : 'Envoyer'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
