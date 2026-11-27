export const today = 6
export type Scene = { day: number; open: boolean }
export const initialScene: Scene = { day: today, open: false }

export function dayLabel(day: number) {
  if (day === today) return "Today"
  return day > 0 ? `${day} Nov` : `${day + 31} Oct`
}
