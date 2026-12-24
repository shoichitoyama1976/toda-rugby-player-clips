import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { Lineup, LineupSlot } from "@/data/lineups";
import { matchPlayerSlug } from "@/lib/catalog";

const POSITION_ORDER = ["PR", "HO", "LO", "FL", "NO8", "No.8", "SH", "SO", "CTB", "WTB", "FB"];
function positionRank(pos: string): number {
  const i = POSITION_ORDER.indexOf(pos);
  return i >= 0 ? i : 99;
}
import { formatMonthDay } from "@/lib/format";
import { SITE_NAME } from "@/lib/seo";
import { useCatalog } from "@/lib/use-catalog";
import historicalData from "@/data/historical-lineups.json";

function calcMinutes(num: number, subs: { time: string; off: number; on: number }[]): number {
  const toMin = (t: string) => {
    const m = t.match(/前半(\d+)/);
    if (m) return parseInt(m[1]);
    const m2 = t.match(/後半(\d+)/);
    if (m2) return 40 + parseInt(m2[1]);
    return 80;
  };
  if (num <= 15) {
    const sub = subs.find((s) => s.off === num);
    return sub ? toMin(sub.time) : 80;
  } else {
    const sub = subs.find((s) => s.on === num);
    return sub ? 80 - toMin(sub.time) : 0;
  }
}



type Search = { player?: string };

export const Route = createFileRoute("/caps")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    player: typeof search.player === "string" ? search.player : undefined,
  }),
  component: CapsPage,
  head: () => ({
    meta: [
      { title: `出場記録｜${SITE_NAME}` },
      { name: "description", content: "シーズンを通した出場メンバーの背番号一覧です。" },
    ],
  }),
});

type Cell = { number: number; unit: string };

function matchNumber(slot: LineupSlot, reserveIndex: number): number | null {
  if (slot.unit === "P") return null;
  if (slot.unit === "R") return 16 + reserveIndex;
  if (slot.number >= 1 && slot.number <= 15) return slot.number;
  return null;
}

function CapsPage() {
  const { player: filterSlug } = Route.useSearch();
  const { lineups, players } = useCatalog();
  const matches = lineups
    .filter((l) => l.slots.length > 0 && l.date !== "未定")
    .filter((l) => l.label.startsWith("リーグワン") && !l.label.includes("ライジング"))
    .sort((a, b) => a.date.localeCompare(b.date));

  const grid = new Map<string, Map<string, Cell>>();
  const nameByKey = new Map<string, string>();
  const startsByKey = new Map<string, number>();
  const reservesByKey = new Map<string, number>();

  for (const lineup of matches) {
    let reserveIndex = 0;
    for (const slot of lineup.slots) {
      const isReserve = slot.unit === "R";
      const num = matchNumber(slot, isReserve ? reserveIndex : 0);
      if (isReserve) reserveIndex += 1;
      if (num == null || num < 1 || num > 23) continue;
      const key = slot.playerId || slot.name;
      nameByKey.set(key, slot.name);
      if (!grid.has(key)) grid.set(key, new Map());
      grid.get(key)!.set(lineup.id, { number: num, unit: slot.unit });
    }
  }

  const posByKey = new Map<string, string>();
  for (const lineup of matches) {
    for (const slot of lineup.slots) {
      const key = slot.playerId || slot.name;
      posByKey.set(key, slot.position ?? "");
    }
  }
  const rows = [...grid.entries()]
    .map(([key, cells]) => {
      const name = nameByKey.get(key) ?? key;
      const starts = startsByKey.get(key) ?? 0;
      const reserves = reservesByKey.get(key) ?? 0;
      return {
        key,
        name,
        slug: matchPlayerSlug(name, players),
        cells,
        total: cells.size,
        starts,
        reserves,
        rate: matches.length > 0 ? Math.round((cells.size / matches.length) * 100) : 0,
        position: posByKey.get(key) ?? "",
      };
    })
    .sort((a, b) => positionRank(a.position) - positionRank(b.position) || a.name.localeCompare(b.name, "ja"))
    .filter((row) => !filterSlug || row.slug === filterSlug);

  const filterPlayer = filterSlug ? players.find((p) => p.slug === filterSlug) : null;

  const [openSeasons, setOpenSeasons] = useState<Record<string, boolean>>({ "2026-27": true });
  const toggleSeason = (key: string) => setOpenSeasons((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl tracking-tight">
          {filterPlayer ? `${filterPlayer.name}の出場記録` : "出場記録"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          先発は 1〜15、リザーブは 16〜23 の背番号です。数字は試合ごとの番号です。
          {filterSlug && (
            <Link to="/caps" className="ml-2 text-accent hover:underline">全員を表示</Link>
          )}
        </p>
      </header>
      {matches.length === 0 ? (
        <p className="text-sm text-muted-foreground">公式戦の出場メンバーはまだありません。</p>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => toggleSeason("2026-27")}
            className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
          >
            <span>2026-2027シーズン</span>
            <span className="text-muted-foreground">{openSeasons["2026-27"] ? "▲" : "▼"}</span>
          </button>
          {openSeasons["2026-27"] && (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-background px-2 py-2 text-left font-medium">選手</th>
                <th className="px-2 py-2 text-center font-medium">試合</th>
                <th className="px-2 py-2 text-center font-medium">先発</th>
                <th className="px-2 py-2 text-center font-medium">リザーブ</th>
                <th className="px-2 py-2 text-center font-medium">出場率</th>
                {matches.map((m) => (
                  <th key={m.id} className="px-1 py-2 text-center font-normal">
                    <Link to="/matches/$id" params={{ id: m.id }} className="text-accent hover:underline">
                      {formatMonthDay(m.date)}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t border-border">
                  <td className="sticky left-0 z-10 bg-background px-2 py-1.5 font-medium">
                    {row.slug ? (
                      <Link to="/players/$slug" params={{ slug: row.slug }} className="hover:text-accent">
                        {row.name}
                      </Link>
                    ) : (
                      row.name
                    )}
                  </td>
                  <td className="px-2 py-1.5 text-center tabular-nums text-muted-foreground">{row.total}</td>
                  <td className="px-2 py-1.5 text-center tabular-nums">{row.starts}</td>
                  <td className="px-2 py-1.5 text-center tabular-nums">{row.reserves}</td>
                  <td className="px-2 py-1.5 text-center tabular-nums text-muted-foreground">{row.rate}%</td>
                  {matches.map((m) => {
                    const cell = row.cells.get(m.id);
                    return (
                      <td
                        key={m.id}
                        className={`px-1 py-1.5 text-center tabular-nums ${
                          cell ? (cell.number <= 15 ? "text-foreground" : "text-muted-foreground") : ""
                        }`}
                      >
                        {cell ? cell.number : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          )}
        </div>
      )}
      {/* Historical seasons */}
      {Object.entries(historicalData.seasons).reverse().map(([key, season]) => (
        season.matches.length > 0 && (
          <div key={key} className="space-y-2">
            <button
              type="button"
              onClick={() => toggleSeason(key)}
              className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-3 text-left font-medium hover:bg-muted"
            >
              <span>{season.label}</span>
              <span className="text-muted-foreground">{openSeasons[key] ? "▲" : "▼"}</span>
            </button>
            {openSeasons[key] && (
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-background px-2 py-2 text-left font-medium">選手</th>
                      <th className="px-2 py-2 text-center font-medium">試合</th>
                      <th className="px-2 py-2 text-center font-medium">PT</th>
                      {season.matches.map((m) => (
                        <th key={m.id} className="px-1 py-2 text-center font-normal">
                          {m.date.slice(5)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const players = new Map<string, { name: string; appearances: Map<string, number> }>();
                      for (const m of season.matches) {
                        for (const s of m.starters) {
                          if (!players.has(s.name)) {
                            players.set(s.name, { name: s.name, appearances: new Map() });
                          }
                          players.get(s.name)!.appearances.set(m.id, s.num);
                        }
                        // Add reserves from subs
                        if ("subs" in m && m.subs && "reserves" in m && m.reserves) {
                          for (const sub of m.subs) {
                            const reserve = m.reserves.find((r) => r.num === sub.on);
                            const name = reserve ? reserve.name : `#${sub.on}`;
                            if (!players.has(name)) {
                              players.set(name, { name, appearances: new Map() });
                            }
                            players.get(name)!.appearances.set(m.id, sub.on);
                          }
                        }
                      }
                      return Array.from(players.values())
                        .map((player) => {
                          const entries = Array.from(player.appearances.entries());
                          const nums = entries.map(([, num]) => num);
                          const primaryNum = nums.length > 0 ? Math.min(...nums) : 99;
                          let totalMins = 0;
                          for (const [matchId, num] of entries) {
                            const m = season.matches.find((x) => x.id === matchId);
                            if (m && "subs" in m && m.subs) {
                              totalMins += calcMinutes(num, m.subs);
                            } else if (num <= 15) {
                              totalMins += 80;
                            }
                          }
                          return { ...player, primaryNum, totalMins, totalApps: entries.length };
                        })
                        .sort((a, b) => a.primaryNum - b.primaryNum || b.totalMins - a.totalMins)
                        .map((player) => (
                          <tr key={player.name} className="border-t border-border">
                            <td className="sticky left-0 z-10 bg-background px-2 py-1 whitespace-nowrap">{player.name}</td>
                            <td className="px-2 py-1 text-center">{player.totalApps ?? player.appearances.size}</td>
                            <td className="px-2 py-1 text-center">{player.totalMins ?? 0}'</td>
                            {season.matches.map((m) => {
                              const num = player.appearances.get(m.id);
                              const mins = num && "subs" in m && m.subs ? calcMinutes(num, m.subs) : (num && num <= 15 ? 80 : null);
                              return (
                                <td key={m.id} className="px-1 py-1 text-center text-xs whitespace-nowrap">
                                  {num && mins !== null ? `${num} (${mins}')` : ""}
                                </td>
                              );
                            })}
                          </tr>
                        ));
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      ))}
    </div>
  );
}
