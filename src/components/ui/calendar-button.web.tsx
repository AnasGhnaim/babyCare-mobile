/** The native date picker doesn't exist on web (preview only): the day/month/year boxes remain. */
export function CalendarButton(_props: {
  value: Date | null
  onPick: (date: Date) => void
  minimumDate?: Date
  maximumDate?: Date
  label: string
}) {
  return null
}
