# リーグワン公式記録 抽出仕様

## 概要

リーグワン公式サイトの試合公式記録から、ヤクルトレビンズ戸田の過去シーズンの試合データを抽出する。
抽出したデータはサイトの試合ページ・出場記録・選手統計に使用する。

詳細な抽出ロジックは `.grok/skills/league-one-extract/SKILL.md` を参照。

## 対象シーズン

| シーズン | 試合数 | 状態 |
|---|---|---|
| 2024-25 | 14試合 | 完了 |
| 2025-26 | 15試合 | 完了 |
| 2026-27 | 進行中 | 試合ごとに追加 |

## データソース

```
https://league-one.jp/match/{matchId}/print
```

## 抽出項目

| 項目 | 保存先フィールド |
|---|---|
| 日付 | `date` |
| 対戦相手 | `opponent` |
| 会場 | `venue` |
| キックオフ | `kickoff` |
| スコア | `score.home` / `score.away` |
| ホーム/ビジター | `side` |
| レフリー | `referee` |
| 先発15名 | `starters[]` |
| リザーブ8名 | `reserves[]` |
| 交代情報 | `subs[]` |
| トライ情報 | `tries[]` |

## 保存先

| ファイル | 内容 |
|---|---|
| `src/data/historical-lineups.json` | 抽出データの原本 |
| `src/data/historical-lineups.ts` | サイト用に変換したデータ |
| `src/data/player-stats.json` | 事前計算した選手統計 |

## 使用箇所

| 機能 | 用途 |
|---|---|
| 試合ページ | 過去シーズンの試合カード |
| 個別試合 | 出場メンバー・トライ・レフリー |
| 出場記録 | 選手×試合のマトリクス |
| 選手統計 | キャップ数・トライ数・出場時間 |
| 対戦記録 | 過去の同一相手との対戦 |

## 更新手順

1. 公式記録URLからHTMLを取得
2. 各項目を抽出してJSONに追加
3. `historical-lineups.ts` を再生成
4. `player-stats.json` を再生成
5. GitHubにコミット

## 関連ドキュメント

- `.grok/skills/league-one-extract/SKILL.md` — 抽出ロジックの詳細
- `docs/automation-lineup.md` — 自動取得の仕様

## 出場時間の計算

交代データから各選手の出場時間を算出する。詳細は `.grok/skills/league-one-extract/SKILL.md` を参照。

### 計算方法

| 状況 | 計算 |
|---|---|
| 先発・フル出場 | 80分 |
| 先発・交代で下がる | 交代時刻まで |
| リザーブ・途中出場 | 入替時刻から終了まで |
| リザーブ・未出場 | 0分 |

### 時間の変換

- 前半X分 → X分
- 後半X分 → 40 + X分

### 保存先

`src/data/player-stats.json` の `minutes` フィールドに保存。
