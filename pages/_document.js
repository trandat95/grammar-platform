import { Html, Head, Main, NextScript } from "next/document";

/**
 * Milestone 6.1: Custom Document setting canonical Vietnamese language attribute
 * on <html lang="vi"> across all 1,085+ SSG/ISR/SPA pages.
 */
export default function Document() {
  return (
    <Html lang="vi">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
