import { createFileRoute, Link } from "@tanstack/react-router";
import type { LineupSlot, LineupUnit } from "@/data/lineups";
import { matchPlayerSlug, matchesAgainst } from "@/lib/catalog";
import { MatchHeading, ReportLink } from "@/components/match-heading";
import { formatMonthDay } from "@/lib/format";
import { catalogFromHeadMatches, SITE_NAME, sportsEventJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { useCatalog } from "@/lib/use-catalog";
import historicalData from "@/data/historical-lineups.json";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/matches/$id")({
  component: MatchPage,
  head: ({ params, matches }) => {
    const { lineups } = catalogFromHeadMatches(matches);
    const lineup = lineups.find((item) => item.id === params.id);
    const title = lineup
      ? `${formatMonthDay(lineup.date)} ヤクルトレビンズ戸田 vs ${lineup.opponent}`
      : `試合が見つかりません｜${SITE_NAME}`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: lineup
            ? `ヤクルトレビンズ戸田の出場メンバーです。名前をタップすると、掲載記事へ進みます。`
            : "試合が見つかりません。",
        },
      ],
    };
  },
});

const UNITS: Array<{ id: LineupUnit; label: string; note?: string }> = [
  { id: "FW", label: "FW" },
  { id: "BK", label: "BK" },
  { id: "R", label: "リザーブ" },
  { id: "P", label: "変更前", note: "最初に発表されていた人です。" },
];

const LEGACY_MATCH_IDS: Record<string, string> = {
  "20261003-bluesharks": "20261003-blue-sharks",
  "20261121-hino": "20261121-red-dolphins",
  "20261031-akishima": "20261031-water-gush",
  "20261213-leleo": "20261213-luriro",
  "20261220-hino": "20261220-red-dolphins",
  "20270117-akishima": "20270117-water-gush",
  "20270131-narita": "20270131-momotaro",
  "20270213-chugoku": "20270213-red-regulions",
  "20270227-kamaishi": "20270227-seawaves",
  "20270307-hino": "20270307-red-dolphins",
  "202703-narita": "202703-momotaro",
  "20270327-akishima": "20270327-water-gush",
  "202704-leleo": "202704-luriro",
  "202705-kamaishi": "202705-seawaves",
  "202705-chugoku": "202705-red-regulions",
};

function MatchPage() {
  const { id } = Route.useParams();
  const resolved = LEGACY_MATCH_IDS[id] ?? id;
  const { players, countBySlug, lineups, teams } = useCatalog();
  const lineup = lineups.find((item) => item.id === resolved);
  
  // Check historical data if not found in lineups
  let historicalMatch = null;
  if (!lineup) {
    for (const season of Object.values(historicalData.seasons)) {
      const found = season.matches.find((m) => m.id === resolved);
      if (found) {
        historicalMatch = found;
        break;
      }
    }
  }

  if (!lineup && !historicalMatch) {
    return (
      <div className="space-y-3">
        <h1 className="font-display text-3xl">この試合は見当たりません</h1>
        <Link to="/matches" className="text-sm text-accent">
          試合メンバーへ戻る
        </Link>
      </div>
    );
  }

  const sourceUrl = lineup.postUrl;
  const eventLd = sportsEventJsonLd("https://toda-rugby-player-clips.app", {
    id: lineup.id,
    date: lineup.date,
    opponent: lineup.opponent,
    venue: lineup.venue,
    kickoff: lineup.kickoff,
  });

  // Historical match display
  if (historicalMatch) {
    return (
      <div className="space-y-6">
        <header className="max-w-2xl">
          <p className="text-[11px] tracking-[0.18em] text-accent">リーグワン</p>
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight">ヤクルトレビンズ戸田 vs {historicalMatch.opponent}</h1>
          {historicalMatch.score?.home != null && historicalMatch.score?.away != null && (
            <div className="mt-2 text-2xl font-bold">{historicalMatch.score.home} - {historicalMatch.score.away}</div>
          )}
          <div className="mt-3 space-y-1 text-sm text-muted-foreground">
            <p>📆 {historicalMatch.date}</p>
            {historicalMatch.kickoff && <p>🕜 {historicalMatch.kickoff} K.O.</p>}
            {historicalMatch.venue && (
              <p>
                🏟️ {historicalMatch.venue}（{historicalMatch.side || "未定"}）
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(historicalMatch.venue)}`} target="_blank" rel="noreferrer" className="ml-2 text-accent hover:underline">Google Map</a>
              </p>
            )}
          </div>
          {historicalMatch.referee && <p className="mt-3 text-sm">🎽 {historicalMatch.referee}</p>}
          {historicalMatch.tries && historicalMatch.tries.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">🏉 トライ</p>
              <ul className="mt-1 text-sm text-muted-foreground">
                {historicalMatch.tries?.filter((t) => t.team?.includes("戸田")).map((t, i) => (
                  <li key={i}>{t.minute} {t.scorer}</li>
                ))}
              </ul>
            </div>
          )}
        </header>
        <section>
          <h2 className="font-display text-xl tracking-tight">先発</h2>
          <div className="mt-3 grid gap-2">
            {historicalMatch.starters?.map((s) => {
              const slug = matchPlayerSlug(s.name, players);
              const player = slug ? players.find((item) => item.slug === slug) : undefined;
              return (
                <div key={s.num} className="flex items-center gap-2 rounded-lg bg-card px-3 py-2">
                  <span className="w-6 text-center tabular-nums">{s.num}</span>
                  {player ? (
                    <Link to="/players/$slug" params={{ slug: player.slug }} className="hover:text-accent">{s.name}</Link>
                  ) : (
                    <span>{s.name}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl tracking-tight">リザーブ</h2>
          <div className="mt-3 grid gap-2">
            {historicalMatch.reserves?.map((r) => {
              const slug = matchPlayerSlug(r.name, players);
              const player = slug ? players.find((item) => item.slug === slug) : undefined;
              return (
                <div key={r.num} className="flex items-center gap-2 rounded-lg bg-card px-3 py-2">
                  <span className="w-6 text-center tabular-nums">{r.num}</span>
                  {player ? (
                    <Link to="/players/$slug" params={{ slug: player.slug }} className="hover:text-accent">{r.name}</Link>
                  ) : (
                    <span>{r.name}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        <Link to="/matches" className="text-sm text-accent">試合メンバーへ戻る</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {eventLd ? <JsonLd data={eventLd} /> : null}
      <header className="max-w-2xl">
        <MatchHeading lineup={lineup} teams={teams} titleAs="h1" />
        {matchesAgainst(lineups, lineup.opponent).length >= 2 ? (
          <p className="mt-3">
            <span className="inline-flex items-center text-sm">
              📊{" "}
              <Link
                to="/h2h/$opponent"
                params={{ opponent: encodeURIComponent(lineup.opponent) }}
                className="text-accent hover:underline"
              >
                過去の対戦記録
              </Link>
            </span>
          </p>
        ) : null}
        {lineup.reportUrl ? (
          <p className="mt-3">
            <ReportLink href={lineup.reportUrl} />
            {lineup.highlightUrl && (
              <a href={lineup.highlightUrl} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">
                試合ハイライト
              </a>
            )}
          </p>
        ) : null}
        {(lineup.attendance || lineup.weather || lineup.referee || lineup.tries) && (
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {lineup.attendance && <span>👥 {lineup.attendance}人</span>}
              {lineup.weather && <span>🌤️ {lineup.weather}</span>}
            </div>
            {lineup.referee && <p>🎽 {lineup.referee}</p>}
            {lineup.assistantReferees && lineup.assistantReferees.length > 0 && (
              <p>アシスタント: {lineup.assistantReferees.join("、")}</p>
            )}
            {lineup.tries && lineup.tries.length > 0 && (
              <div>
                <p className="font-medium">🏉 トライ</p>
                <ul className="mt-1 space-y-0.5">
                  {lineup.tries.map((t, i) => (
                    <li key={i}>{t.half} {t.minute}分 {t.scorer}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          名前をタップすると、その選手の記事一覧へ進みます。下の参照元が、このメンバーの元の投稿です。
        </p>
        <p className="mt-4 text-[11px] tracking-[0.18em] text-muted-foreground">参照元</p>
        <div className="mt-1 flex flex-col items-start">
          <XLink href={sourceUrl} label="レビンズの公式Xの投稿を開く" />
          {lineup.opponentUrl ? (
            <XLink href={lineup.opponentUrl} label={`${lineup.opponent}の公式Xの投稿を開く`} />
          ) : null}
        </div>
      </header>

      {UNITS.map((unit) => {
        const slots = lineup.slots.filter((slot) => slot.unit === unit.id);
        if (slots.length === 0) return null;
        return (
          <section key={unit.id}>
            <h2 className="font-display text-xl tracking-tight">{unit.label}</h2>
            {unit.note ? <p className="mt-1 text-sm text-muted-foreground">{unit.note}</p> : null}
            <div className="mt-3 grid gap-2">
              {slots.map((slot) => (
                <SlotRow
                  key={`${slot.unit}-${slot.number}-${slot.name}`}
                  slot={slot}
                  players={players}
                  countBySlug={countBySlug}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function XLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-2 text-sm text-accent hover:text-foreground"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[18px] fill-current">
        <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
      </svg>
      {label}
    </a>
  );
}

function SlotRow({
  slot,
  players,
  countBySlug,
}: {
  slot: LineupSlot;
  players: ReturnType<typeof useCatalog>["players"];
  countBySlug: Map<string, number>;
}) {
  const slug = matchPlayerSlug(slot.name, players);
  const player =
    (slot.playerId ? players.find((item) => item.sheetId === slot.playerId) : undefined) ??
    (slug ? players.find((item) => item.slug === slug) : undefined);
  const count = player ? (countBySlug.get(player.slug) ?? 0) : 0;
  const label = player?.name || slot.name;
  const reading = player?.nameKana?.trim();
  const aside = reading && reading !== label ? reading : "";
  const position = slot.position?.trim() || player?.position || "";
  const className = cn(
    "flex min-h-14 items-center gap-3 rounded-[var(--radius-lg)] bg-card px-3 py-2 shadow-[var(--shadow-border)]",
    player && "transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]",
  );
  const body = (
    <>
      <span className="w-8 shrink-0 text-center font-display text-lg tabular-nums text-accent">
        {slot.number > 0 ? slot.number : null}
      </span>
      <span className="w-10 shrink-0 text-center text-xs tracking-wide text-muted-foreground">
        {position}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug">
          {label}
          {slot.captain ? <span className="text-accent">（C）</span> : null}
        </span>
        {aside ? <span className="block text-sm leading-snug text-muted-foreground">{aside}</span> : null}
        {slot.shirt ? (
          <span className="text-[11px] text-muted-foreground">着番号 {slot.shirt}</span>
        ) : (
          <span className="text-[11px] text-muted-foreground">着番号</span>
        )}
      </span>
      <span className="shrink-0 text-right">
        {player ? (
          <>
            <span className="font-display text-lg tabular-nums leading-none">{count}</span>
            <span className="mt-1 block text-[10px] text-muted-foreground">件</span>
          </>
        ) : (
          <span className="text-[11px] text-muted-foreground">名簿にない</span>
        )}
      </span>
    </>
  );

  if (!player) return <div className={className}>{body}</div>;
  return (
    <Link to="/players/$slug" params={{ slug: player.slug }} className={className}>
      {body}
    </Link>
  );
}
