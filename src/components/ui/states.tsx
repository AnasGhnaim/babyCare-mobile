import { CloudOff, Inbox, type LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { errorCode } from '@/lib/api-error'
import { useBrandColors } from '@/theme/brand'
import { Button } from './button'
import { Text } from './text'

interface EmptyStateProps {
  title?: string
  body?: string
  icon?: LucideIcon
  action?: { label: string; onPress: () => void }
}

export function EmptyState({ title, body, icon: Icon = Inbox, action }: EmptyStateProps) {
  const colors = useBrandColors()
  const { t } = useTranslation()
  return (
    <View className="items-center gap-3 px-6 py-12">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-tint">
        <Icon size={28} color={colors.primary} />
      </View>
      <Text variant="heading" className="text-center">
        {title ?? t('states.emptyTitle')}
      </Text>
      {body && (
        <Text tone="muted" className="text-center">
          {body}
        </Text>
      )}
      {action && <Button label={action.label} onPress={action.onPress} variant="secondary" size="md" className="mt-2" />}
    </View>
  )
}

/** Shows the API error's message (errors.<code>) with a retry button. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const colors = useBrandColors()
  const { t } = useTranslation()
  return (
    <View className="items-center gap-3 px-6 py-12" accessibilityLiveRegion="polite">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-soft">
        <CloudOff size={28} color={colors.destructive} />
      </View>
      <Text variant="heading" className="text-center">
        {t('states.errorTitle')}
      </Text>
      <Text tone="muted" className="text-center">
        {t(`errors.${errorCode(error)}`)}
      </Text>
      {onRetry && <Button label={t('common.retry')} onPress={onRetry} variant="secondary" size="md" className="mt-2" />}
    </View>
  )
}
