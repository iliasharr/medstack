export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: 'patient' | 'student' | 'doctor' | 'moderator'
  bio: string
  reputation_score: number
  is_verified: boolean
  is_staff?: boolean
  inpe_number?: string
  diploma?: string
  specialties: Specialty[]
  badges: Badge[]
  avatar?: string
  created_at: string
  following_count: number
  followers_count: number
}

export interface Specialty {
  id: number
  name: string
  description: string
}

export interface Badge {
  name: string
  awarded_at: string
}

export interface Tag {
  id: number
  name: string
  description: string
  category: string
}

export interface Question {
  id: number
  title: string
  content: string
  author: User
  tags: Tag[]
  status: 'open' | 'resolved' | 'closed'
  question_type: 'clinical_case' | 'theoretical'
  specialty: Specialty | null
  score: number
  answer_count: number
  views_count: number
  created_at: string
  updated_at: string
  image?: string
  accepted_answer?: number | null
}

export interface Answer {
  id: number
  question: number
  content: string
  author: User
  references: string
  score: number
  is_accepted: boolean
  created_at: string
  updated_at: string
}
