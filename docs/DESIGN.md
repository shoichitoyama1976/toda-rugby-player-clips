# デザイン仕様

## 概要

戸田ラグビー選手記事帖のデザインシステム。Tailwind CSSを使用し、ダークモードをデフォルトとする。

## カラー

### ダークモード（デフォルト）

| 変数 | 色 | 用途 |
|---|---|---|
| `--color-background` | `#0c1018` | 背景 |
| `--color-foreground` | `#e8eaee` | 文字 |
| `--color-card` | `#141a24` | カード背景 |
| `--color-muted` | `#1b2230` | 薄い背景 |
| `--color-muted-foreground` | `#8b93a1` | 補助文字 |
| `--color-accent` | `#7ea0c4` | リンク・強調（スチールブルー） |
| `--color-destructive` | `#c47a7a` | 警告・削除 |

### ライトモード

| 変数 | 色 |
|---|---|
| `--color-background` | `#f8f9fa` |
| `--color-foreground` | `#1a1a1a` |
| `--color-card` | `#ffffff` |
| `--color-muted` | `#e9ecef` |
| `--color-muted-foreground` | `#6c757d` |
| `--color-accent` | `#4a6fa5` |

## タイポグラフィ

| 用途 | フォント |
|---|---|
| 本文 | Aptos, Hiragino Sans, Yu Gothic, Noto Sans JP |
| 見出し | Aptos Display, Aptos |
| 等幅 | SF Mono, Menlo, Consolas |

書体は端末のものを使用。文字ファイルは配信しない。

## 角丸・影

| 変数 | 値 | 用途 |
|---|---|---|
| `--radius-xs` | 4px | 小さな要素 |
| `--radius-sm` | 8px | ボタン・バッジ |
| `--radius-md` | 12px | 中サイズカード |
| `--radius-lg` | 16px | カード |
| `--radius-xl` | 24px | 大きなカード |
| `--shadow-border` | 1px 薄い枠線 | カードの境界 |
| `--shadow-border-hover` | 1px 濃い枠線 | ホバー時 |

## アイコン

| アイコン | 用途 |
|---|---|
| 📆 | 日付 |
| 🕜 | キックオフ時間 |
| 🏟️ | 会場 |
| 📊 | 過去の対戦記録 |
| 🌙 | ダークモード切替 |
| ★ / ☆ | お気に入り |

## レイアウト

### グリッド

| 画面 | レイアウト |
|---|---|
| 選手一覧 | `grid gap-3 sm:grid-cols-2` |
| 試合一覧 | `grid gap-3` |
| ポジション選択 | `grid grid-cols-2 gap-2` |

### カード

```html
<div class="rounded-[var(--radius-lg)] bg-card p-4 shadow-[var(--shadow-border)]">
```

- 背景: `bg-card`
- 角丸: `--radius-lg`（16px）
- 影: `--shadow-border`（薄い枠線）
- ホバー: `--shadow-border-hover`

### 記事件数0の選手

```html
<div class="opacity-50">
```

透明度50%で薄く表示。

## ナビゲーション

### デスクトップ

- フォントサイズ: `text-sm`
- 間隔: `gap-0.5`
- ラベル短縮: 出場記録→出場、About、修正

### モバイル

- ハンバーガーメニュー
- フルラベル表示

## スコア表示

| 要素 | スタイル |
|---|---|
| 得点数字 | スチールブルー（`text-accent`） |
| 区切り | `–`（enダッシュ） |
| 配置 | エンブレム → チーム名 → 得点 → 得点 → チーム名 → エンブレム |

## ダークモード切替

ヘッダーの🌙ボタンで切り替え。`localStorage`に保存し、次回訪問時に復元。

```javascript
document.documentElement.classList.toggle("dark");
localStorage.setItem("theme", isDark ? "dark" : "light");
```

## 関連ファイル

| ファイル | 内容 |
|---|---|
| `src/styles.css` | カラー・フォント・角丸の定義 |
| `src/components/site-shell.tsx` | ヘッダー・ナビゲーション |
| `src/components/player-card.tsx` | 選手カード |
| `src/components/match-heading.tsx` | 試合カードの見出し |
