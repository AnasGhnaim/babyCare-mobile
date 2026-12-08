import { Eye, EyeOff } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable } from 'react-native'
import { colors } from '@/theme/tokens'
import { Input, type InputProps } from './input'

/** Password field with a show/hide toggle. `isNew` tells password managers to suggest one. */
export function PasswordInput({ isNew, ...props }: Omit<InputProps, 'trailing' | 'secureTextEntry'> & { isNew?: boolean }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <Input
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={isNew ? 'new-password' : 'current-password'}
      textContentType={isNew ? 'newPassword' : 'password'}
      {...props}
      trailing={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
          hitSlop={4}
          className="h-12 w-12 items-center justify-center rounded-xl"
        >
          <Icon size={20} color={colors.muted} />
        </Pressable>
      }
    />
  )
}
