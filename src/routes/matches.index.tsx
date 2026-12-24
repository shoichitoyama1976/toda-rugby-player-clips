import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { Lineup } from "@/data/lineups";
import { MatchHeading, ReportLink } from "@/components/match-heading";
import { matchesAgainst, type SheetTeam } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/seo";
import { useCatalog } from "@/lib/use-catalog";
import historicalData from "@/data/historical-lineups.json";

export const Route = createFileRoute("/matches/")({
  component: MatchesPage,
  head: () => ({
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

  return (
    <div className="space-y-6">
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
        const season = historicalData.seasons[seasonKey];
        if (!season || season.matches.length === 0) return null;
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
                {season.matches.map((m) => (
                  <div key={m.id} className="rounded-[var(--radius-lg)] bg-card shadow-[var(--shadow-border)] p-4">
                    <p className="text-[11px] tracking-[0.18em] text-accent">リーグワン</p>
                    <p className="mt-2 font-display text-3xl leading-tight tracking-tight">ヤクルトレビンズ戸田 vs {m.opponent}</p>
                    {m.score ? (
                      <div className="mt-2 flex items-center gap-2 text-xl font-bold">
                        <span>{m.score.home}</span>
                        <span className="text-muted-foreground">-</span>
                        <span>{m.score.away}</span>
                      </div>
                    ) : null}
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p>📆 {m.date}</p>
                      {m.kickoff ? <p>🕜 {m.kickoff} K.O.</p> : null}
                      {m.venue ? (
                        <p>
                          🏟️ {m.venue}（{m.side || "未定"}）
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.venue)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 text-accent hover:underline"
                          >
                            Google Map
                          </a>
                        </p>
                      ) : null}
                    </div>
                    {m.referee ? <p className="mt-2 text-sm text-muted-foreground">レフリー: {m.referee}</p> : null}
                    {m.tries && m.tries.length > 0 ? (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <p>トライ:</p>
                        <ul className="ml-4 list-disc">
                          {m.tries.filter((t) => t.team.includes("戸田")).map((t, i) => (
                            <li key={i}>{t.minute} {t.scorer}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div className="mt-2">
                      <span className="inline-flex items-center text-sm">
                        📊{" "}
                        <Link
                          to="/h2h/$opponent"
                          params={{ opponent: encodeURIComponent(m.opponent) }}
                          className="text-accent hover:underline"
                        >
                          過去の対戦記録
                        </Link>
                      </span>
                    </div>
                  </div>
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
      {h2hCount >= 2 || lineup.reportUrl ? (
        <div className="px-4 pb-4">
          {h2hCount >= 2 ? (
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
          ) : null}
          {lineup.reportUrl ? <ReportLink href={lineup.reportUrl} /> : null}
        </div>
      ) : null}
    </div>
  );
}
