import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, ExternalLink } from 'lucide-react'

interface Report {
  id: number
  reporter_username: string
  content_type: string
  object_id: number
  reason: string
  description: string
  status: string
  handled_by_username: string | null
  created_at: string
  resolved_at: string | null
}

const REASON_LABELS: Record<string, string> = {
  inappropriate: 'Contenu inapproprié',
  dangerous: 'Conseil dangereux',
  off_topic: 'Hors sujet',
  duplicate: 'Dupliqué',
  other: 'Autre',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  dismissed: 'bg-gray-100 text-gray-600',
}

export default function ModerationDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('pending')

  if (!user || (user.role !== 'moderator' && !user.is_staff)) {
    return (
      <div className="text-center py-16 text-gray-500">
        <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p className="text-lg font-semibold">Accès réservé aux modérateurs</p>
      </div>
    )
  }

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ['reports', statusFilter],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await apiClient.get('/moderation/', { params })
      return res.data.results || res.data
    },
  })

  const updateReport = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiClient.patch(`/moderation/${id}/`, { status })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })

  const contentLink = (report: Report) => {
    if (report.content_type === 'question') return `/questions/${report.object_id}`
    if (report.content_type === 'answer') return `/questions/`
    return '#'
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-7 h-7 text-medical-600" />
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord — Modération</h1>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['pending', 'resolved', 'dismissed', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              statusFilter === s
                ? 'bg-medical-600 text-white border-medical-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-medical-400'
            }`}
          >
            {s === 'pending' ? 'En attente' : s === 'resolved' ? 'Résolus' : s === 'dismissed' ? 'Rejetés' : 'Tous'}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-gray-500">Chargement...</p>}

      {!isLoading && (!reports || reports.length === 0) && (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-400" />
          <p>Aucun signalement {statusFilter !== 'all' ? `"${statusFilter}"` : ''}.</p>
        </div>
      )}

      <div className="space-y-4">
        {reports?.map((report) => (
          <div key={report.id} className="bg-white rounded-lg border shadow-sm p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[report.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {report.status === 'pending' ? (
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> En attente</span>
                    ) : report.status === 'resolved' ? (
                      <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Résolu</span>
                    ) : (
                      <span className="flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejeté</span>
                    )}
                  </span>
                  <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {REASON_LABELS[report.reason] ?? report.reason}
                  </span>
                  <span className="text-xs text-gray-400">
                    {report.content_type} #{report.object_id}
                  </span>
                </div>

                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-semibold">Signalé par :</span> {report.reporter_username}
                  {' '}&bull;{' '}
                  {new Date(report.created_at).toLocaleString('fr-FR')}
                </p>

                {report.description && (
                  <p className="text-sm text-gray-600 italic bg-gray-50 rounded px-3 py-1.5 mt-1">
                    « {report.description} »
                  </p>
                )}

                {report.handled_by_username && (
                  <p className="text-xs text-gray-400 mt-1">Traité par : {report.handled_by_username}</p>
                )}
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Link
                  to={contentLink(report)}
                  className="flex items-center gap-1 text-xs text-medical-600 hover:underline"
                  target="_blank"
                >
                  <ExternalLink className="w-3 h-3" />
                  Voir le contenu
                </Link>

                {report.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateReport.mutate({ id: report.id, status: 'resolved' })}
                      disabled={updateReport.isPending}
                      className="text-xs bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-1"
                    >
                      <CheckCircle className="w-3 h-3" /> Résoudre
                    </button>
                    <button
                      onClick={() => updateReport.mutate({ id: report.id, status: 'dismissed' })}
                      disabled={updateReport.isPending}
                      className="text-xs bg-gray-200 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-300 transition disabled:opacity-50 flex items-center gap-1"
                    >
                      <XCircle className="w-3 h-3" /> Rejeter
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
