import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

import { colors } from '@/theme/tokens';

/** Document shell for the static web export. Runs at build time only. */
export default function Root({ children }: PropsWithChildren) {
  // Expo supplies the page title, stylesheets and bundle scripts through this
  // context; a shell that does not render them ships pages with no JavaScript.
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html lang="zh-Hant" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={colors.bg} />
        <meta name="color-scheme" content="dark" />
        {/* Stops iOS Safari from turning times such as 09:30 into phone links. */}
        <meta name="format-detection" content="telephone=no" />
        <ScrollViewStyleReset />
        {/* Paint the page dark before the bundle loads to avoid a white flash. */}
        <style dangerouslySetInnerHTML={{ __html: `body{background:${colors.bg}}` }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
