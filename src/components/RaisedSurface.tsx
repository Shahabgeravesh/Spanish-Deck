import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, lift, liftHero, liftSoft, radius, sheen } from '../theme/tokens'

type Depth = 'soft' | 'card' | 'hero'

type Props = {
  children: ReactNode
  depth?: Depth
  /** Soft tint wash under content */
  tint?: string
  style?: StyleProp<ViewStyle>
}

const DEPTH = {
  soft: liftSoft,
  card: lift,
  hero: liftHero,
} as const

/**
 * Raised porcelain surface — white face, soft depth, top-edge sheen.
 * Reads expensive without glow or stacked shadows.
 */
export function RaisedSurface({
  children,
  depth = 'card',
  tint,
  style,
}: Props) {
  return (
    <View style={[styles.base, DEPTH[depth], style]}>
      {tint ? (
        <View style={[styles.tint, { backgroundColor: tint }]} />
      ) : null}
      <LinearGradient
        colors={[...sheen.colors]}
        style={styles.sheen}
        pointerEvents="none"
      />
      <View style={styles.content}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
  },
  tint: {
    ...StyleSheet.absoluteFill,
    opacity: 0.22,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: sheen.height,
  },
  content: {
    position: 'relative',
  },
})
