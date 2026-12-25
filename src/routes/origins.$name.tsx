import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayerCard } from "@/components/player-card";
import { playersByOrigin } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/origins/$name")({
  component: OriginPage,
  head: ({ params }) => {
    const origin = decodeURIComponent(params.name);
    const title = `${origin}出身｜${SITE_NAME}`;
    return {
      meta: [
        { title },
        { name: "description", content: `${origin}出身の選手一覧` },
      ],
    };
  },
});

function OriginPage() {
  const { name } = Route.useParams();
  const { players, countBySlug } = useCatalog();
  const origin = decodeURIComponent(name);
  const list = playersByOrigin(players, origin);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/players" className="text-sm text-accent hover:text-foreground">
          ← 名簿へ戻る
        </Link>
        <h1 className="mt-2 font-display text-2xl tracking-tight">{origin}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          出身の選手 {list.length}人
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
