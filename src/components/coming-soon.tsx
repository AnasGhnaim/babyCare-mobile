import { Sparkles } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Screen } from './ui/screen'
import { EmptyState } from './ui/states'
import { Text } from './ui/text'

/** Placeholder for tabs built in later steps of the build order. */
export function ComingSoon({ title }: { title: string }) {
  const { t } = useTranslation()
  return (
    <Screen>
      <Text variant="title">{title}</Text>
      <EmptyState icon={Sparkles} title={t('common.comingSoon')} body={t('common.comingSoonBody')} />
    </Screen>
  )
}
