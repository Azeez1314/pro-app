'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import { Journal, JOURNAL_STATUS, JOURNAL_MOOD } from '@/db/schema'
import Button from './ui/Button'
import {
  Form,
  FormGroup,
  FormLabel,
  FormInput,
  FormTextarea,
  FormSelect,
  FormError,
} from './ui/Form'
import { createJournal, updateJournal, ActionResponse } from '@/app/actions/journals'

interface JournalFormProps {
  Journal?: Journal
  userId: string
  isEditing?: boolean
}

const initialState: ActionResponse = {
  success: false,
  message: '',
  errors: undefined,
}

export default function JournalForm({
  Journal,
  userId,
  isEditing = false,
}: JournalFormProps) {
  const router = useRouter()

  // Use useActionState hook for the form submission action
  const [state, formAction, isPending] = useActionState<
    ActionResponse,
    FormData
  >(async (prevState: ActionResponse, formData: FormData) => {
    // Extract data from form
    const data = {
      sleepHours: formData.get('sleepHours') as string,
      note: formData.get('note') as string,
      goal: formData.get('goal') as string,
      status: formData.get('status') as
        | 'backlog'
        | 'todo'
        | 'in_progress'
        | 'done',
      mood: formData.get('mood') as 'happy' | 'sad' | 'stressed' | 'calm',
      userId,
    }

    try {
      // Call the appropriate action based on whether we're editing or creating
      const result = isEditing
        ? await updateJournal(Number(Journal!.id), data)
        : await createJournal(data)

      // Handle successful submission
      if (result.success) {
        router.refresh()
        if (!isEditing) {
          router.push('/dashboard')
        }
      }

      return result
    } catch (err) {
      return {
        success: false,
        message: (err as Error).message || 'An error occurred',
        errors: undefined,
      }
    }
  }, initialState)

  const statusOptions = Object.values(JOURNAL_STATUS).map(({ label, value }) => ({
    label,
    value,
  }))

  const moodOptions = Object.values(JOURNAL_MOOD).map(
    ({ label, value }) => ({
      label,
      value,
    })
  )

  return (
    <Form action={formAction}>
      {state?.message && (
        <FormError
          className={`mb-4 ${
            state.success ? 'bg-green-100 text-green-800 border-green-300' : ''
          }`}
        >
          {state.message}
        </FormError>
      )}

      <FormGroup>
        <FormLabel htmlFor="sleepHours">Sleep hours</FormLabel>
        <FormInput
          id="sleepHours"
          name="sleepHours"
          placeholder="Journal title"
          defaultValue={Journal?.sleepHours || ''}
          required
          minLength={3}
          maxLength={100}
          disabled={isPending}
          aria-describedby="sleepHours-error"
          className={state?.errors?.sleepHours ? 'border-red-500' : ''}
        />
        {state?.errors?.sleepHours && (
          <p id="sleepHours-error" className="text-sm text-red-500">
            {state.errors.sleepHours[0]}
          </p>
        )}
      </FormGroup>

      <FormGroup>
        <FormLabel htmlFor="note">Note or Thoughts</FormLabel>
        <FormTextarea
          id="note"
          name="note"
          placeholder="Describe the Journal..."
          rows={4}
          defaultValue={Journal?.note || ''}
          disabled={isPending}
          aria-describedby="note-error"
          className={state?.errors?.note ? 'border-red-500' : ''}
        />
        {state?.errors?.note && (
          <p id="note-error" className="text-sm text-red-500">
            {state.errors.note[0]}
          </p>
        )}
      </FormGroup>

      <FormGroup>
        <FormLabel htmlFor="goal">Goals for tomorrow</FormLabel>
        <FormTextarea
          id="goal"
          name="goal"
          placeholder="Describe the Journal..."
          rows={4}
          defaultValue={Journal?.goal || ''}
          disabled={isPending}
          aria-describedby="goal-error"
          className={state?.errors?.goal ? 'border-red-500' : ''}
        />
        {state?.errors?.goal && (
          <p id="goal-error" className="text-sm text-red-500">
            {state.errors.goal[0]}
          </p>
        )}
      </FormGroup>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormGroup>
          <FormLabel htmlFor="status">Status</FormLabel>
          <FormSelect
            id="status"
            name="status"
            defaultValue={Journal?.status || 'backlog'}
            options={statusOptions}
            disabled={isPending}
            required
            aria-describedby="status-error"
            className={state?.errors?.status ? 'border-red-500' : ''}
          />
          {state?.errors?.status && (
            <p id="status-error" className="text-sm text-red-500">
              {state.errors.status[0]}
            </p>
          )}
        </FormGroup>

        <FormGroup>
          <FormLabel htmlFor="mood">Mood</FormLabel>
          <FormSelect
            id="mood"
            name="mood"
            defaultValue={Journal?.mood || 'calm'}
            options={moodOptions}
            disabled={isPending}
            required
            aria-describedby="mood-error"
            className={state?.errors?.mood ? 'border-red-500' : ''}
          />
          {state?.errors?.mood && (
            <p id="mood-error" className="text-sm text-red-500">
              {state.errors.mood[0]}
            </p>
          )}
        </FormGroup>
      </div>

      <div className="flex justify-end gap-2 mt-6">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {isEditing ? 'Update Journal' : 'Create Journal'}
        </Button>
      </div>
    </Form>
  )
}
