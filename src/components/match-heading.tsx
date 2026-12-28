import type { Lineup } from "@/data/lineups";
import { MatchScore } from "@/components/match-score";
import { formatDate } from "@/lib/format";
import { teamLabel, teamLogo, type SheetTeam } from "@/lib/catalog";

export function MatchHeading({
  lineup,
  teams,
  titleAs = "p",
}: {
  lineup: Lineup;
  teams: readonly SheetTeam[];
  titleAs?: "h1" | "p";
}) {
  const Title = titleAs;
  const day = lineup.weekday || (lineup.date === "未定" ? "" : weekday(lineup.date));
  return (
    <>
      <p className="text-[11px] tracking-[0.18em] text-accent">{lineup.label}</p>
      <Title className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
        ヤクルトレビンズ戸田 vs {lineup.opponent}
      </Title>
      <MatchScore
        levins={lineup.levinsScore}
        opponent={lineup.opponentScore}
        levinsName={teamLabel(teams, "ヤクルトレビンズ戸田")}
        opponentName={teamLabel(teams, lineup.opponent)}
        levinsLogo={teamLogo(teams, "ヤクルトレビンズ戸田")}
        opponentLogo={teamLogo(teams, lineup.opponent)}
      />
      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
        <p>
          📆 {lineup.date === "未定" ? "未定" : `${formatDate(lineup.date)}（${day}）`}
          {lineup.levinsScore != null && lineup.opponentScore != null ? (
            <span className="ml-2 tabular-nums text-foreground">
              {lineup.levinsScore} – {lineup.opponentScore}
            </span>
          ) : null}
        </p>
        <p>🕜 {lineup.kickoff === "未定" || !lineup.kickoff ? "未定" : `${lineup.kickoff} K.O.`}</p>
        <p>
          🏟️ {lineup.venue || "未定"}
          {lineup.side ? `（${lineup.side}）` : ""}
          {lineup.venue && lineup.venue !== "未定" ? (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lineup.venue)}`}
              target="_blank"
              rel="noreferrer"
              className="ml-2 text-accent hover:underline"
            >
              Google Map
            </a>
          ) : null}
        </p>
      </div>
    </>
  );
}

function weekday(iso: string): string {
  const date = new Date(`${iso}T00:00:00+09:00`);
  return new Intl.DateTimeFormat("ja-JP", { weekday: "short", timeZone: "Asia/Tokyo" }).format(date);
}

export function ReportLink({ href }: { href?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center text-sm text-accent hover:text-foreground"
    >
      📋 公式記録を開く
    </a>
  );
}

export function PressLink({ href }: { href?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center text-sm text-accent hover:text-foreground"
    >
      🎤 リーグワン・マッチレポート（記者会見）
    </a>
  );
}
