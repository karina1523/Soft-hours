import type { Task } from '../types'

const STORAGE_KEY = 'aesthetic-organizer-v1'

export type PlanningHorizon = 'day' | 'month' | 'quarter' | 'year'

export interface OrganizerState {
  tasksByDate: Record<string, Task[]>
  diaryByDate: Record<string, string>
  planning: Record<PlanningHorizon, string>
}

const defaultState = (): OrganizerState => ({
  tasksByDate: {},
  diaryByDate: {},
  planning: {
    day: '',
    month: '',
    quarter: '',
    year: '',
  },
})

export function loadState(): OrganizerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<OrganizerState>
    return {
      ...defaultState(),
      ...parsed,
      planning: { ...defaultState().planning, ...parsed.planning },
    }
  } catch {
    return defaultState()
  }
}

export function saveState(state: OrganizerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* ignore quota */
  }
}
