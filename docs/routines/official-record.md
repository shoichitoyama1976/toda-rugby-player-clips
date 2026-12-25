# 公式記録取得

## 概要

試合日の3日後にリーグワン公式記録からデータを取得し、historical-lineups.jsonに追加する。

## スケジュール

- 毎日 06:00 JST

## プロンプト

```
リーグワン公式記録の自動取得を実行してください。

1. matches.csvから3日前の試合を確認
2. 該当する試合があれば、league-one.jp/match/{id}/print からデータ抽出
3. 抽出項目: スコア、出場メンバー、交代情報、トライ、レフリー、会場
4. historical-lineups.jsonに追加
5. historical-lineups.tsを再生成
6. 差分があればGitHubにコミット

詳細は docs/league-one-extraction.md と .grok/skills/league-one-extract/SKILL.md を参照。
```

## 参照

- `docs/league-one-extraction.md`
- `.grok/skills/league-one-extract/SKILL.md`
