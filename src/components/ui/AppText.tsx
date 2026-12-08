import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fontSize } from '@/theme/tokens';

type Tone = 'default' | 'muted' | 'faint' | 'accent';
type Size = keyof typeof fontSize;

export interface AppTextProps extends TextProps {
  tone?: Tone;
  size?: Size;
  bold?: boolean;
}

const toneColor: Record<Tone, string> = {
  default: colors.text,
  muted: colors.muted,
  faint: colors.faint,
  accent: colors.accent,
};

/** Base text. Line height scales with size because CJK glyphs need extra leading. */
export function AppText({ tone = 'default', size = 'md', bold, style, ...rest }: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        { color: toneColor[tone], fontSize: fontSize[size], lineHeight: Math.round(fontSize[size] * 1.6) },
        bold && styles.bold,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({ bold: { fontWeight: '700' } });
