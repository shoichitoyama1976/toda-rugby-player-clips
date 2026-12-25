import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayerCard } from "@/components/player-card";
import { playersByJoinYear } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/joined/$year")({
  component: JoinedPage,
  head: ({ params }) => {
    const year = decodeURIComponent(params.year);
    const title = `${year}年加入｜${SITE_NAME}`;
    return {
      meta: [
        { title },
        { name: "description", content: `${year}年に加入した選手一覧` },
      ],
    };
  },
});

function JoinedPage() {
  const { year } = Route.useParams();
  const { players, countBySlug } = useCatalog();
  const joinYear = decodeURIComponent(year);
  const list = playersByJoinYear(players, joinYear);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/players" className="text-sm text-accent hover:text-foreground">
          ← 名簿へ戻る
        </Link>
        <h1 className="mt-2 font-display text-2xl tracking-tight">{joinYear}年加入</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {joinYear}年に加入した選手 {list.length}人
        </p>
      </div>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">該当する選手がいません。</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {list.map((player) => (
            <PlayerCard key={player.slug} player={player} count={countBySlug.get(player.slug) ?? 0} />
          ))}
        </div>
      )}
    </div>
  );
}
