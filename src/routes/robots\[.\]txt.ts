import { createRootRoute, HeadContent, Outlet, Scripts, redirect } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SiteShell } from "@/components/site-shell";
import { loadPublicSheet } from "@/lib/load-sheet";
import { loadPlayerNotices } from "@/lib/profile-requests";
import { loadRequestOrigin } from "@/lib/seo";
import appCss from "../styles.css?url";

const APP_NAME = "戸田ラグビー選手記事帖";

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    // Redirect trailing slashes to non-trailing versions (except root)
    const path = location.pathname;
    if (path.length > 1 && path.endsWith("/")) {
      throw redirect({
        to: path.slice(0, -1),
        search: location.search,
        statusCode: 301,
      });
    }
  },
  loader: async () => {
    const [sheet, notices, origin] = await Promise.all([
      loadPublicSheet(),
      loadPlayerNotices().catch(() => []),
      loadRequestOrigin().catch(() => ""),
    ]);
    return {
      sheet,
      origin,
      notices,
    };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "ヤクルトレビンズ戸田の選手が登場した記事を、選手や媒体ごとにたどる非公式の一覧です。本文は転載しません。",
      },
      { name: "theme-color", content: "#0c1018" },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ja_JP" },
      { property: "og:image", content: "https://toda-rugby-player-clips.app/og.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://toda-rugby-player-clips.app/og.jpg" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      { rel: "preconnect", href: "https://league-one.jp" },
      { rel: "dns-prefetch", href: "https://league-one.jp" },
      { rel: "preconnect", href: "https://www.google.com" },
      { rel: "dns-prefetch", href: "https://www.google.com" },
    ],
  }),
  component: () => (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("outdoor-display")==="1"){document.documentElement.setAttribute("data-outdoor","1");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#f4f1e8")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        <PreviewHostBridge />
        <AuthProvider>
          <SiteShell>
            <Outlet />
          </SiteShell>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
