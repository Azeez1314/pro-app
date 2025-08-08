import { db } from '@/db'
import { getSession } from './auth'
import { eq } from 'drizzle-orm'
import { cache } from 'react'
import { journals, users } from '@/db/schema'
import { mockDelay } from './utils'
import { unstable_cacheTag as cacheTag } from 'next/cache'

// Current user
export const getCurrentUser = cache(async () => {
  const session = await getSession()
  if (!session) return null

  // Skip database query during prerendering if we don't have a session
  // hack until we have PPR https://nextjs.org/docs/app/building-your-application/rendering/partial-prerendering
  if (
    typeof window === 'undefined' &&
    process.env.NEXT_PHASE === 'phase-production-build'
  ) {
    return null
  }

  await mockDelay(700)
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))

    return result[0] || null
  } catch (error) {
    console.error('Error getting user by ID:', error)
    return null
  }
})

// Get user by email
export const getUserByEmail = cache(async (email: string) => {
  try {
    const result = await db.select().from(users).where(eq(users.email, email))
    return result[0] || null
  } catch (error) {
    console.error('Error getting user by email:', error)
    return null
  }
})

// Fetcher functions for React Query
export async function getJournal(id: number) {
  try {
    await mockDelay(700)
    const result = await db.query.journals.findFirst({
      where: eq(journals.id, id),
      with: {
        user: true,
      },
    })
    return result
  } catch (error) {
    console.error(`Error fetching journal ${id}:`, error)
    throw new Error('Failed to fetch journal')
  }
}

export async function getJournals() {
  'use cache'
  cacheTag('journals')
  try {
    await mockDelay(700)
    const result = await db.query.journals.findMany({
      with: {
        user: true,
      },
      orderBy: (journals, { desc }) => [desc(journals.createdAt)],
    })
    return result
  } catch (error) {
    console.error('Error fetching journals:', error)
    throw new Error('Failed to fetch journals')
  }
}
