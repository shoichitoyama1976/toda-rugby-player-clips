import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayerCard } from "@/components/player-card";
import { playersBySchool } from "@/lib/catalog";
import { useCatalog } from "@/lib/use-catalog";
import { SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/schools/$kind/$name")({
  component: SchoolPage,
  head: ({ params }) => {
    const label = params.kind === "uni" ? "大学" : params.kind === "rs" ? "ラグビースクール" : "高校";
    const title = `${decodeURIComponent(params.name)}｜${label}出身選手｜${SITE_NAME}`;
    return {
      meta: [
        { title },
        { name: "description", content: `${decodeURIComponent(params.name)}出身の選手一覧` },
      ],
    };
  },
});

function SchoolPage() {
  const { kind, name } = Route.useParams();
  const { players, countBySlug } = useCatalog();
  const schoolName = decodeURIComponent(name);
  const schoolKind = kind === "uni" ? "uni" : kind === "rs" ? "rs" : "hs";
  const label = schoolKind === "uni" ? "大学" : schoolKind === "rs" ? "ラグビースクール" : "高校";
  const list = playersBySchool(players, schoolKind, schoolName);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/players" className="text-sm text-accent hover:text-foreground">
          ← 名簿へ戻る
        </Link>
        <h1 className="mt-2 font-display text-2xl tracking-tight">{schoolName}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {label}出身の選手 {list.length}人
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
