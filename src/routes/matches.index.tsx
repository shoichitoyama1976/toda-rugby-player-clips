import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { Lineup } from "@/data/lineups";
import { MatchHeading, ReportLink, PressLink } from "@/components/match-heading";
import { MatchScore } from "@/components/match-score";
import { teamLabel, teamLogo } from "@/lib/catalog";
import { matchesAgainst, type SheetTeam } from "@/lib/catalog";
import { SITE_NAME, sportsEventJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { useCatalog } from "@/lib/use-catalog";
import { HISTORICAL_LINEUPS } from "@/data/historical-lineups";

export const Route = createFileRoute("/matches/")({
  component: MatchesPage,
  head: () => ({
    links: [{ rel: "canonical", href: "https://toda-rugby-player-clips.app/matches" }],
    meta: [
      { title: `試合メンバー｜${SITE_NAME}` },
      {
        name: "description",
        content: "公式アカウントの出場メンバーから、選手の掲載記事へ進む一覧です。",
      },
    ],
  }),
});

function MatchesPage() {
  const { lineups, teams } = useCatalog();
  const [openSeasons, setOpenSeasons] = useState<Record<string, boolean>>({});
  const toggleSeason = (key: string) => setOpenSeasons((prev) => ({ ...prev, [key]: !prev[key] }));

  const sorted = [...lineups].sort((a, b) => a.date.localeCompare(b.date));
  const league = sorted.filter((l) => l.label.startsWith("リーグワン") && !l.label.includes("ライジング"));
  const rising = sorted.filter((l) => l.label.includes("ライジング"));
  const preseason = sorted.filter((l) => !l.label.startsWith("リーグワン"));

  // Generate JSON-LD for all matches
  const allMatches = [...sorted, ...HISTORICAL_LINEUPS];
  const eventsLd = allMatches.map((lineup) =>
    sportsEventJsonLd("https://toda-rugby-player-clips.app", {
      id: lineup.id,
      date: lineup.date,
      opponent: lineup.opponent,
      venue: lineup.venue,
      kickoff: lineup.kickoff,
      levinsScore: lineup.levinsScore,
      opponentScore: lineup.opponentScore,
      label: lineup.label,
    })
  ).filter(Boolean);

  return (
    <div className="space-y-6">
      {eventsLd.map((ld, i) => ld ? <JsonLd key={i} data={ld} /> : null)}
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl tracking-tight">試合メンバー</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          公式アカウントの投稿にあった出場メンバーです。名前をタップすると、その選手の記事へ進みます。
        </p>
        <p className="mt-2 text-sm">
          <Link to="/caps" className="text-accent hover:underline">
            出場記録を見る
          </Link>
        </p>
      </header>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => toggleSeason("2026-27")}
          className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
        >
          <span>2026-27シーズン</span>
          <span className="text-muted-foreground">{openSeasons["2026-27"] ? "▲" : "▼"}</span>
        </button>
        {openSeasons["2026-27"] && league.length > 0 ? (
          <div className="grid gap-3">
            {league.map((lineup) => (
              <MatchCard key={lineup.id} lineup={lineup} teams={teams} lineups={lineups} />
            ))}
          </div>
        ) : null}
      </div>
      {rising.length > 0 ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => toggleSeason("rising")}
            className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
          >
            <span>2026 リーグワン・ライジング</span>
            <span className="text-muted-foreground">{openSeasons["rising"] ? "▲" : "▼"}</span>
          </button>
          {openSeasons["rising"] && (
            <div className="grid gap-3">
              {rising.map((lineup) => (
                <MatchCard key={lineup.id} lineup={lineup} teams={teams} lineups={lineups} />
              ))}
            </div>
          )}
        </div>
      ) : null}
      {preseason.length > 0 ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => toggleSeason("preseason")}
            className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
          >
            <span>2026 プレシーズンマッチ</span>
            <span className="text-muted-foreground">{openSeasons["preseason"] ? "▲" : "▼"}</span>
          </button>
          {openSeasons["preseason"] && (
            <div className="grid gap-3">
              {preseason.map((lineup) => (
                <MatchCard key={lineup.id} lineup={lineup} teams={teams} lineups={lineups} />
              ))}
            </div>
          )}
        </div>
      ) : null}
      {["2025-26", "2024-25"].map((seasonKey) => {
        const year = seasonKey.split("-")[0];
        const matches = HISTORICAL_LINEUPS.filter((l) => l.date.startsWith(year) || l.date.startsWith(String(parseInt(year) + 1)));
        if (matches.length === 0) return null;
        return (
          <div key={seasonKey} className="space-y-2">
            <button
              type="button"
              onClick={() => toggleSeason(seasonKey)}
              className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
            >
              <span>{seasonKey}シーズン</span>
              <span className="text-muted-foreground">{openSeasons[seasonKey] ? "▲" : "▼"}</span>
            </button>
            {openSeasons[seasonKey] && (
              <div className="grid gap-3">
                {matches.map((lineup) => (
                  <MatchCard key={lineup.id} lineup={lineup} teams={teams} lineups={HISTORICAL_LINEUPS} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      
    </div>
  );
}

function MatchCard({
  lineup,
  teams,
  lineups,
}: {
  lineup: Lineup;
  teams: readonly SheetTeam[];
  lineups: Lineup[];
}) {
  const h2hCount = matchesAgainst(lineups, lineup.opponent).length;
  return (
    <div className="rounded-[var(--radius-lg)] bg-card shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]">
      <Link to="/matches/$id" params={{ id: lineup.id }} className="block p-4">
        <MatchHeading lineup={lineup} teams={teams} />
      </Link>
      {h2hCount >= 2 || lineup.reportUrl || lineup.pressUrl ? (
        <div className="flex flex-col gap-1 px-4 pb-4">
          {lineup.pressUrl ? <PressLink href={lineup.pressUrl} /> : null}
          {lineup.reportUrl ? <ReportLink href={lineup.reportUrl} /> : null}
          {h2hCount >= 2 ? (
            <Link
              to="/h2h/$opponent"
              params={{ opponent: lineup.opponent }}
              className="inline-flex items-center text-sm text-accent hover:text-foreground"
            >
              📊過去の対戦記録
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
