export interface User {
  id: string
  email: string
  created_at: string
  updated_at?: string
  email_confirmed_at?: string
  role?: string
  user_metadata?: Record<string, any>
}

export interface AuthResponse {
  user: User | null
  session: {
    access_token: string
    refresh_token: string
    expires_in: number
    token_type: string
  } | null
}

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  errors?: any[]
}

export interface Character {
  id: string
  name: string
  age: number
  description: string
  personality: string[]
  image_url?: string
  created_at: string
  updated_at?: string
  user_id?: string
}

export interface Chat {
  id: string
  user_id: string
  character_id: string
  created_at: string
  updated_at?: string
}

export interface Message {
  id: string
  chat_id: string
  sender: 'user' | 'ai'
  content: string
  created_at: string
}

