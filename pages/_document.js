import { Html, Head, Main, NextScript } from "next/document";

/**
 * Milestone 6.1: Custom Document setting canonical Vietnamese language attribute
 * on <html lang="vi"> across all 1,085+ SSG/ISR/SPA pages.
 */
export default function Document() {
  return (
    <Html lang="vi">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=Merriweather:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('grammar_theme');
                  var isDark = saved ? saved === 'dark' : false;
                  var mode = isDark ? 'dark' : 'light';
                  document.documentElement.setAttribute('data-theme', mode);
                  document.documentElement.style.backgroundColor = isDark ? '#090d16' : '#f3f6fb';
                } catch (e) {}
              })();
            `,
          }}
        />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
