import { useCallback, useEffect, useState } from 'react'
import {
  loadState,
  saveState,
  type OrganizerState,
  type PlanningHorizon,
} from '../lib/storage'
import { toDateKey } from '../lib/dateUtils'

export function useOrganizerData() {
  const [state, setState] = useState<OrganizerState>(() => loadState())
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()))

  useEffect(() => {
    saveState(state)
  }, [state])

  const tasks = state.tasksByDate[selectedDate] ?? []

  const addTask = useCallback(
    (text: string, time: string) => {
      const id = crypto.randomUUID()
      setState((s) => ({
        ...s,
        tasksByDate: {
          ...s.tasksByDate,
          [selectedDate]: [
            ...(s.tasksByDate[selectedDate] ?? []),
            { id, text, time, done: false },
          ],
        },
      }))
    },
    [selectedDate],
  )

  const toggleTask = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        tasksByDate: {
          ...s.tasksByDate,
          [selectedDate]: (s.tasksByDate[selectedDate] ?? []).map((t) =>
            t.id === id ? { ...t, done: !t.done } : t,
          ),
        },
      }))
    },
    [selectedDate],
  )

  const deleteTask = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        tasksByDate: {
          ...s.tasksByDate,
          [selectedDate]: (s.tasksByDate[selectedDate] ?? []).filter(
            (t) => t.id !== id,
          ),
        },
      }))
    },
    [selectedDate],
  )

  const diaryText = state.diaryByDate[selectedDate] ?? ''

  const setDiaryText = useCallback((value: string) => {
    setState((s) => ({
      ...s,
      diaryByDate: { ...s.diaryByDate, [selectedDate]: value },
    }))
  }, [selectedDate])

  const setPlanningField = useCallback(
    (horizon: PlanningHorizon, value: string) => {
      setState((s) => ({
        ...s,
        planning: { ...s.planning, [horizon]: value },
      }))
    },
    [],
  )

  return {
    state,
    selectedDate,
    setSelectedDate,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    diaryText,
    setDiaryText,
    setPlanningField,
  }
}
