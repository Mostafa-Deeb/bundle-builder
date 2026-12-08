import { useState } from 'react'
import { saveSystem } from './persistence'
import type { SelectionState } from './selection'
import { useSelection } from './selectionContext'

type Status = 'saved' | 'restored' | 'error'

const MESSAGES: Record<Status, string> = {
  saved: 'Saved! Your system will be here when you come back.',
  restored: 'Welcome back! We restored your saved system.',
  error: 'We couldn’t save your system. Your browser is blocking storage.',
}

/**
 * Saves the current system and reports the result. The message stays until the system changes:
 * the reducer returns a new state object on every real change, so comparing identity is enough.
 */
export function useSaveSystem(restored: boolean) {
  const { state } = useSelection()
  const [snapshot, setSnapshot] = useState<{ status: Status; state: SelectionState } | null>(() =>
    restored ? { status: 'restored', state } : null,
  )

  const save = () => setSnapshot({ status: saveSystem(state) ? 'saved' : 'error', state })
  const message = snapshot && snapshot.state === state ? MESSAGES[snapshot.status] : ''

  return { save, message }
}
