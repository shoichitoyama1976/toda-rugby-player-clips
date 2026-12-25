# 選手統計再計算

## 概要

historical-lineups.jsonから選手統計を再計算し、player-stats.jsonを更新する。

## スケジュール

- 毎週月曜 07:00 JST

## プロンプト

```
選手統計の再計算を実行してください。

1. historical-lineups.jsonを読み込み
2. 各選手のキャップ数、トライ数、出場時間、シーズン別成績を計算
3. player-stats.jsonを更新
4. 差分があればGitHubにコミット

計算ロジック:
- キャップ数: 出場した試合数
- 出場時間: 出場試合数 × 80分（簡易計算）
- トライ数: tries配列から選手名で集計
- シーズン別: 日付から2024-25、2025-26等に分類

選手名の正規化: スペース除去、﨑→崎、髙→高
```

## 参照

- `src/data/player-stats.json`
- `src/data/historical-lineups.json`
