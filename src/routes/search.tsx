import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArticleCard } from "@/components/article-card";
import { PlayerCard } from "@/components/player-card";
import { Input } from "@/components/ui/input";
import { searchArticles, searchPlayers } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/seo";
import { useCatalog } from "@/lib/use-catalog";

export const Route = createFileRoute("/search")({
  component: SearchPage,
  head: () => ({
    meta: [
      { title: `検索｜${SITE_NAME}` },
      { name: "description", content: "選手・記事・試合を検索します。" },
    ],
  }),
});

function SearchPage() {
  const { articles, players, lineups, countBySlug } = useCatalog();
  const [query, setQuery] = useState("");
  const q = query.trim();

  const playerHits = useMemo(() => (q ? searchPlayers(players, q).slice(0, 10) : []), [players, q]);
  const articleHits = useMemo(() => (q ? searchArticles(articles, q).slice(0, 15) : []), [articles, q]);
  const matchHits = useMemo(() => {
    if (!q) return [];
    const lower = q.toLowerCase();
    return lineups.filter((l) => l.opponent.toLowerCase().includes(lower) || l.label.toLowerCase().includes(lower)).slice(0, 5);
  }, [lineups, q]);

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <header>
        <h1 className="font-display text-3xl tracking-tight">検索</h1>
        <p className="mt-2 text-sm text-muted-foreground">選手名・記事タイトル・対戦相手で探せます。</p>
      </header>
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="選手名、記事、対戦相手…"
        className="h-12 text-base"
        autoFocus
      />
      {!q ? (
        <p className="text-sm text-muted-foreground">キーワードを入力してください。</p>
      ) : (
        <div className="space-y-8">
          {playerHits.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">選手 ({playerHits.length})</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {playerHits.map((p) => (
                  <div key={p.slug} className="space-y-1">
                    <PlayerCard player={p} count={countBySlug.get(p.slug) ?? 0} />
                    <Link to="/caps" search={{ player: p.slug }} className="text-xs text-accent hover:underline">
                      出場記録を見る
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
          {matchHits.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">試合 ({matchHits.length})</h2>
              <ul className="space-y-1">
                {matchHits.map((m) => (
                  <li key={m.id}>
                    <Link to="/matches/$id" params={{ id: m.id }} className="text-accent hover:underline">
                      {m.date} vs {m.opponent}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {articleHits.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">記事 ({articleHits.length})</h2>
              <div className="space-y-2">
                {articleHits.map((a) => (
                  <ArticleCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          )}
          {playerHits.length === 0 && matchHits.length === 0 && articleHits.length === 0 && (
            <p className="text-sm text-muted-foreground">該当なし</p>
          )}
        </div>
      )}
    </main>
  );
}
