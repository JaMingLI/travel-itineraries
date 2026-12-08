import { AppText, type AppTextProps } from '@/components/ui/AppText';
import { colors, fontSize } from '@/theme/tokens';

interface MoneyProps extends AppTextProps {
  yen: string;
  twd: string;
}

/** A yen amount followed by its smaller TWD conversion. */
export function Money({ yen, twd, ...rest }: MoneyProps) {
  return (
    <AppText {...rest}>
      {yen}
      <AppText style={{ fontSize: fontSize.xs, color: colors.muted, fontWeight: '400' }}> {twd}</AppText>
    </AppText>
  );
}
