import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/client'
import type { User } from '../types'

interface NotificationItem {
  id: number
  actor: User | null
  verb: string
  target_url: string
  read: boolean
  created_at: string
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: notifications } = useQuery<NotificationItem[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await apiClient.get('/notifications/')
      return res.data.results || res.data
    },
    refetchInterval: 30000, // poll every 30s
  })

  const unreadCount = notifications?.filter((n) => !n.read).length || 0

  const markRead = useMutation({
    mutationFn: async (id: number) => {
      await apiClient.patch(`/notifications/${id}/read/`, { read: true })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-1.5 rounded-full hover:bg-medical-600 transition"
        title="Notifications"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-3 border-b font-semibold text-sm">Notifications</div>
          <div className="max-h-64 overflow-y-auto">
            {notifications && notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (!n.read) markRead.mutate(n.id)
                    if (n.target_url) window.location.href = n.target_url
                  }}
                  className={`p-3 text-sm border-b cursor-pointer hover:bg-gray-50 transition ${
                    !n.read ? 'bg-medical-50 font-medium' : 'text-gray-600'
                  }`}
                >
                  <p>{n.verb}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(n.created_at).toLocaleString('fr-FR')}</p>
                </div>
              ))
            ) : (
              <p className="p-4 text-sm text-gray-400 text-center">Aucune notification</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
