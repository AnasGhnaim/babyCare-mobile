import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
  type BottomSheetFooterProps,
} from '@gorhom/bottom-sheet'
import { useCallback, type ReactNode, type Ref } from 'react'
import { useWindowDimensions, View } from 'react-native'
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
  /**
   * Long content: the sheet stops at ~85% of the screen and its content scrolls.
   * Put the content directly in the sheet (no scroll view of your own).
   */
  scrollable?: boolean
  /** Pinned to the bottom of the sheet, above the scrolling content (e.g. a confirm button). */
  footer?: ReactNode
}

/** Room the footer takes: a large button (56) + its padding (12 top, 16 bottom). */
const FOOTER_HEIGHT = 56 + 12 + 16

/** Bottom sheet sized to its content. Open with ref.current?.present(). */
export function Sheet({ ref, title, children, onDismiss, scrollable, footer }: SheetProps) {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  // The sheet renders in a portal at the app root, outside the nursery colors: carry them in.
  const palette = useBrandPalette()
  const backdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.35} />
    ),
    [],
  )
  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) => (
      <BottomSheetFooter {...props}>
        <View
          style={{
            backgroundColor: colors.card,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <BrandProvider palette={palette}>{footer}</BrandProvider>
        </View>
      </BottomSheetFooter>
    ),
    [footer, insets.bottom, palette],
  )

  const paddingBottom = insets.bottom + (footer ? FOOTER_HEIGHT : 16)
  const body = (
    <BrandProvider palette={palette} style={{ gap: 16 }}>
      {title && <Text variant="heading">{title}</Text>}
      {children}
    </BrandProvider>
  )

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onDismiss}
      backdropComponent={backdrop}
      backgroundStyle={{ backgroundColor: colors.card, borderRadius: 28 }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40 }}
      topInset={insets.top}
      maxDynamicContentSize={Math.round(height * 0.85)}
      footerComponent={footer ? renderFooter : undefined}
    >
      {scrollable ? (
        <BottomSheetScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom }}>
          {body}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView style={{ paddingHorizontal: 20, paddingBottom }}>{body}</BottomSheetView>
      )}
    </BottomSheetModal>
  )
}
