import { createFileRoute, Link } from "@tanstack/react-router";
import { MatchHeading } from "@/components/match-heading";
import { matchesAgainst } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { SITE_NAME } from "@/lib/seo";
import { HISTORICAL_LINEUPS } from "@/data/historical-lineups";

export const Route = createFileRoute("/h2h/$opponent")({
  component: H2HPage,
  head: ({ params }) => {
    const opponent = decodeURIComponent(params.opponent);
    const title = `${opponent}との過去の対戦記録｜${SITE_NAME}`;
    return {
      meta: [
        { title },
        { name: "description", content: `ヤクルトレビンズ戸田の今期の${opponent}戦の対戦記録` },
      ],
    };
  },
});

function H2HPage() {
  const { opponent } = Route.useParams();
  const { lineups, teams } = useCatalog();
  const name = decodeURIComponent(opponent);
  const currentList = matchesAgainst(lineups, name);
  const historicalList = HISTORICAL_LINEUPS.filter((l) => l.opponent === name);
  const list = [...currentList, ...historicalList].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div>
        <Link to="/matches" className="text-sm text-accent hover:text-foreground">
          ← 試合メンバーへ戻る
        </Link>
        <h1 className="mt-2 font-display text-2xl tracking-tight">📊 過去の対戦記録</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {name} 戦 {list.length}試合（全シーズン）
        </p>
      </div>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">今期の対戦記録はありません。</p>
      ) : (
        <div className="grid gap-3">
          {list.map((lineup) => (
            <Link
              key={lineup.id}
              to="/matches/$id"
              params={{ id: lineup.id }}
              className="block rounded-[var(--radius-lg)] bg-card p-4 shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]"
            >
              <MatchHeading lineup={lineup} teams={teams} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
