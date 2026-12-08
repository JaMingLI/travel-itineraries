import { View } from 'react-native';

import { RichBlocks } from '@/components/rich-content/RichBlocks';
import { Disclosure } from '@/components/ui/Disclosure';
import { spacing } from '@/theme/tokens';
import type { Guide } from '@/types/content';

/** Collapsed reference topics shown at the bottom of a tab. */
export function GuideList({ guides }: { guides: Guide[] }) {
  if (guides.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      {guides.map((guide) => (
        <Disclosure key={guide.title} title={guide.title}>
          <RichBlocks blocks={guide.blocks} />
        </Disclosure>
      ))}
    </View>
  );
}
