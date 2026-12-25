# ドキュメント整合性チェック

## 概要

README.mdと実装の乖離をチェックし、古い記述を検出する。

## スケジュール

- 毎月15日 09:00 JST

## プロンプト

```
ドキュメントの整合性チェックを実行してください。

1. README.mdの「できること」セクションを確認
2. 実装（src/components/site-shell.tsx、src/routes/）と比較
3. 以下の項目で乖離がないかチェック:
   - メニュー項目
   - ボタン・機能の説明
   - 公開先の記述
4. 乖離があればリストアップ

出力形式:
| 項目 | README | 実装 | 状態 |
```

## 参照

- `README.md`
- `src/components/site-shell.tsx`
- `docs/site-spec-2026-12-25.md`
