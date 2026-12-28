# リーグワン公式URL自動取得

## 概要

試合日の3日後にリーグワン公式の試合IDを取得し、Matchesシートに追加する。

## データソース

```
https://league-one.jp/schedule
```

## 取得するURL

| 項目 | URL形式 |
|---|---|
| 公式記録 | `https://league-one.jp/match/{id}/print` |
| マッチレポート | `https://league-one.jp/match_reports/{id}` |

## 処理フロー

1. スケジュールページからレビンズの試合を検索
2. 試合IDを抽出
3. Matchesシートの該当行にURLを追加
4. シート同期でGitHubに反映

## 実行タイミング

試合日の3日後（公式記録が公開されるタイミング）
