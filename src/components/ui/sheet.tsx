import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet'
import { useCallback, type ReactNode, type Ref } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BrandProvider, useBrandPalette } from '@/theme/brand'
import { colors } from '@/theme/tokens'
import { Text } from './text'

export type SheetRef = BottomSheetModal

interface SheetProps {
  ref: Ref<BottomSheetModal>
  title?: string
  children: ReactNode
  onDismiss?: () => void
}

/** Bottom sheet sized to its content. Open with ref.current?.present(). */
export function Sheet({ ref, title, children, onDismiss }: SheetProps) {
  const insets = useSafeAreaInsets()
  // The sheet renders in a portal at the app root, outside the nursery colors: carry them in.
  const palette = useBrandPalette()
  const backdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.35} />
    ),
    [],
  )
  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onDismiss}
      backdropComponent={backdrop}
      backgroundStyle={{ backgroundColor: colors.card, borderRadius: 28 }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40 }}
    >
      <BottomSheetView style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 16 }}>
        <BrandProvider palette={palette} style={{ gap: 16 }}>
          {title && <Text variant="heading">{title}</Text>}
          {children}
        </BrandProvider>
      </BottomSheetView>
    </BottomSheetModal>
  )
}
