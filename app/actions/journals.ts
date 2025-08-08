'use server'

import { db } from '@/db'
import { journals } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getCurrentUser } from '@/lib/dal'
import { z } from 'zod'
import { revalidateTag } from 'next/cache'
// Define Zod schema for issue validation
const JournalSchema = z.object({
  sleepHours: z
    .string()
    .min(3, 'Sleep hours must be at least 3 characters')
    .max(100, 'Sleep hours must be less than 100 characters'),

  note: z.string().optional().nullable(),

  goal: z.string().optional().nullable(),

  status: z.enum(['backlog', 'todo', 'in_progress', 'done'], {
    errorMap: () => ({ message: 'Please select a valid status' }),
  }),

  mood: z.enum(['happy', 'sad', 'stressed', 'calm'], {
    errorMap: () => ({ message: 'Please select a valid mood' }),
  }),
  userId: z.string().min(1, 'User ID is required'),
})

export type JournalData = z.infer<typeof JournalSchema>

export type ActionResponse = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
  error?: string
}

export async function createJournal(data: JournalData): Promise<ActionResponse> {
  try {
    // Security check - ensure user is authenticated
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        message: 'Unauthorized access',
        error: 'Unauthorized',
      }
    }

    // Validate with Zod
    const validationResult = JournalSchema.safeParse(data)
    if (!validationResult.success) {
      return {
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.flatten().fieldErrors,
      }
    }

    // Create issue with validated data
    const validatedData = validationResult.data
    await db.insert(journals).values({
      sleepHours: validatedData.sleepHours,
      note: validatedData.note || null,
      goal: validatedData.goal || null,
      status: validatedData.status,
      mood: validatedData.mood,
      userId: validatedData.userId,
    })

    revalidateTag('journals')

    return { success: true, message: 'Journal created successfully' }
  } catch (error) {
    console.error('Error creating journal:', error)
    return {
      success: false,
      message: 'An error occurred while creating the journal',
      error: 'Failed to create journal',
    }
  }
}

export async function updateJournal(
  id: number,
  data: Partial<JournalData>
): Promise<ActionResponse> {
  try {
    // Security check - ensure user is authenticated
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        message: 'Unauthorized access',
        error: 'Unauthorized',
      }
    }

    // Allow partial validation for updates
    const UpdateJournalSchema = JournalSchema.partial()
    const validationResult = UpdateJournalSchema.safeParse(data)

    if (!validationResult.success) {
      return {
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.flatten().fieldErrors,
      }
    }

    // Type safe update object with validated data
    const validatedData = validationResult.data
    const updateData: Record<string, unknown> = {}

    if (validatedData.sleepHours !== undefined)
      updateData.sleepHours = validatedData.sleepHours
    if (validatedData.note !== undefined)
      updateData.note = validatedData.note
    if (validatedData.goal !== undefined)
      updateData.goal = validatedData.goal
    if (validatedData.status !== undefined)
      updateData.status = validatedData.status
    if (validatedData.mood !== undefined)
      updateData.mood = validatedData.mood

    // Update issue
    await db.update(journals).set(updateData).where(eq(journals.id, id))

    return { success: true, message: 'Journal updated successfully' }
  } catch (error) {
    console.error('Error updating journal:', error)
    return {
      success: false,
      message: 'An error occurred while updating the journal',
      error: 'Failed to update journal',
    }
  }
}

export async function deleteJournal(id: number) {
  try {
    // Security check - ensure user is authenticated
    const user = await getCurrentUser()
    if (!user) {
      throw new Error('Unauthorized')
    }

    // Delete issue
    await db.delete(journals).where(eq(journals.id, id))

    return { success: true, message: 'Journal deleted successfully' }
  } catch (error) {
    console.error('Error deleting journal:', error)
    return {
      success: false,
      message: 'An error occurred while deleting the journal',
      error: 'Failed to delete journal',
    }
  }
}
