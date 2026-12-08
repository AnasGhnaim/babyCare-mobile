import { Text as RNText, type TextProps as RNTextProps } from 'react-native'
import { cn } from '@/lib/cn'

const variants = {
  display: 'text-[28px] leading-[40px] font-plex-semibold',
  title: 'text-[22px] leading-[32px] font-plex-semibold',
  heading: 'text-[17px] leading-[26px] font-plex-semibold',
  body: 'text-[15px] leading-[24px] font-plex',
  label: 'text-[14px] leading-[22px] font-plex-medium',
  caption: 'text-[13px] leading-[20px] font-plex',
} as const

const tones = {
  default: 'text-text',
  muted: 'text-muted',
  primary: 'text-primary',
  /** On the primary color (white, or ink on a light nursery color). */
  inverse: 'text-primary-foreground',
  white: 'text-white',
  destructive: 'text-destructive',
  success: 'text-success',
  warning: 'text-warning',
} as const

export interface TextProps extends RNTextProps {
  variant?: keyof typeof variants
  tone?: keyof typeof tones
  className?: string
}

/** Typography in IBM Plex Sans Arabic. Text aligns to the start in both directions. */
export function Text({ variant = 'body', tone = 'default', className, ...props }: TextProps) {
  return <RNText className={cn('text-start', variants[variant], tones[tone], className)} {...props} />
}

/** For content that is always left-to-right (phone numbers, codes), even in Arabic. */
export function LtrText({ style, ...props }: TextProps) {
  return <Text {...props} style={[{ writingDirection: 'ltr' }, style]} />
}
