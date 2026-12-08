import { View } from 'react-native';

import { AppText } from './AppText';

interface PageHeadingProps {
  kicker: string;
  title: string;
  lead?: string;
}

export function PageHeading({ kicker, title, lead }: PageHeadingProps) {
  return (
    <View>
      <AppText size="xs" tone="accent" style={{ letterSpacing: 1.5 }}>
        {kicker}
      </AppText>
      <AppText size="xxl" bold accessibilityRole="header">
        {title}
      </AppText>
      {lead ? <AppText tone="muted">{lead}</AppText> : null}
    </View>
  );
}
