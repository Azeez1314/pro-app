import { Journal } from '@/db/schema'

export type Status = 'backlog' | 'todo' | 'in_progress' | 'done'
export type Mood = 'happy' | 'sad' | 'stressed' | 'calm'

export type JournalWithUser = Journal & {
  user: {
    id: string
    email: string
  }
}
