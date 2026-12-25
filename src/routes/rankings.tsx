import { createFileRoute, Link } from "@tanstack/react-router";
import { HISTORICAL_LINEUPS } from "@/data/historical-lineups";
import { SITE_NAME } from "@/lib/seo";
import { useCatalog } from "@/lib/use-catalog";
import { matchPlayerSlug } from "@/lib/catalog";

export const Route = createFileRoute("/rankings")({
  component: RankingsPage,
  head: () => ({
    meta: [{ title: `ランキング｜${SITE_NAME}` }],
  }),
});

function RankingsPage() {
  const { players } = useCatalog();
  
  // Calculate stats
  const appearances = new Map<string, number>();
  const tries = new Map<string, number>();
  
  for (const lineup of HISTORICAL_LINEUPS) {
    for (const slot of lineup.slots) {
      appearances.set(slot.name, (appearances.get(slot.name) ?? 0) + 1);
    }
    if (lineup.tries) {
      for (const t of lineup.tries) {
        if (t.team?.includes("戸田")) {
          const name = t.scorer?.replace(/^\d+\./, "") ?? "";
          tries.set(name, (tries.get(name) ?? 0) + 1);
        }
      }
    }
  }
  
  const topAppearances = [...appearances.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  const topTries = [...tries.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  
  // Position stats
  const positionApps = new Map<string, number>();
  for (const lineup of HISTORICAL_LINEUPS) {
    for (const slot of lineup.slots) {
      if (slot.position) {
        positionApps.set(slot.position, (positionApps.get(slot.position) ?? 0) + 1);
      }
    }
  }
  const topPositions = [...positionApps.entries()].sort((a, b) => b[1] - a[1]);
  
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl tracking-tight">ランキング</h1>
        <p className="mt-2 text-sm text-muted-foreground">2024-25 / 2025-26シーズン</p>
      </header>
      
      <section>
        <h2 className="font-display text-xl">出場回数</h2>
        <div className="mt-3 space-y-1">
          {topAppearances.map(([name, count], i) => {
            const slug = matchPlayerSlug(name, players);
            return (
              <div key={name} className="flex items-center gap-3 rounded-lg bg-card px-3 py-2">
                <span className="w-6 text-center tabular-nums text-muted-foreground">{i + 1}</span>
                {slug ? (
                  <Link to="/players/$slug" params={{ slug }} className="flex-1 hover:text-accent">{name}</Link>
                ) : (
                  <span className="flex-1">{name}</span>
                )}
                <span className="tabular-nums font-medium">{count}試合</span>
              </div>
            );
          })}
        </div>
      </section>
      
      <section>
        <h2 className="font-display text-xl">ポジション別出場</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {topPositions.map(([pos, count]) => (
            <div key={pos} className="rounded-lg bg-card px-3 py-2 text-center">
              <div className="font-medium">{pos}</div>
              <div className="text-sm text-muted-foreground">{count}回</div>
            </div>
          ))}
        </div>
      </section>
      
      <section>
        <h2 className="font-display text-xl">トライ数</h2>
        <div className="mt-3 space-y-1">
          {topTries.map(([name, count], i) => {
            const slug = matchPlayerSlug(name, players);
            return (
              <div key={name} className="flex items-center gap-3 rounded-lg bg-card px-3 py-2">
                <span className="w-6 text-center tabular-nums text-muted-foreground">{i + 1}</span>
                {slug ? (
                  <Link to="/players/$slug" params={{ slug }} className="flex-1 hover:text-accent">{name}</Link>
                ) : (
                  <span className="flex-1">{name}</span>
                )}
                <span className="tabular-nums font-medium">{count}トライ</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
