import { Languages } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { changeLocale } from '@/lib/rtl'
import { useLocale } from '@/lib/use-locale'

/**
 * Before sign in: shows the other language and switches to it. The app restarts to apply the
 * direction. Not saved to `User.locale` (no one is signed in); Settings does that later.
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const { t } = useTranslation()
  const current = useLocale()
  const [pending, setPending] = useState(false)
  const next = current === 'ar' ? 'en' : 'ar'
  const name = t(next === 'ar' ? 'settings.languageAr' : 'settings.languageEn')

  return (
    <Button
      label={name}
      icon={Languages}
      variant="ghost"
      size="sm"
      loading={pending}
      className={cn('px-3', className)}
      accessibilityLabel={`${t('settings.language')}: ${name}`}
      onPress={() => {
        setPending(true)
        void changeLocale(next)
      }}
    />
  )
}
