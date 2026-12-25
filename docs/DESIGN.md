# デザイン仕様

## 概要

戸田ラグビー選手記事帖のデザインシステム。Tailwind CSSを使用し、ダークモードをデフォルトとする。

## デザイン原則

### 8の倍数

スペーシング・サイズは8の倍数を基本とする。

| 値 | 用途 |
|---|---|
| 8px | 最小単位（gap-2, radius-sm） |
| 16px | 標準（gap-4, radius-md/lg, padding） |
| 24px | 大きめ（gap-6, radius-xl） |
| 32px | セクション間隔 |
| 48px | 大きな余白 |
| 64px | ページ余白 |

### 黄金比（1.618）

要素の比率に黄金比を適用する。

| 項目 | 比率 | 例 |
|---|---|---|
| 見出し : 本文 | 1.618 : 1 | 32px : 20px |
| カード幅 : 高さ | 1.618 : 1 | 適度な横長 |
| 余白の階層 | 1.618倍ずつ | 8 → 13 → 21 → 34 |

### 70:25:5の配色

| 割合 | 役割 | 色 |
|---|---|---|
| 70% | 背景・主領域 | background |
| 25% | カード・補助領域 | card, muted |
| 5% | アクセント・強調 | accent（リンク、スコア、ボタン） |

アクセントカラーは以下に限定:
- リンク
- スコアの数字
- ホバー状態
- 重要なボタン

## カラー

### ダークモード（デフォルト）

| 変数 | 色 | 用途 | 割合 |
|---|---|---|---|
| `--color-background` | `#0c1018` | 背景 | 70% |
| `--color-foreground` | `#e8eaee` | 文字 | - |
| `--color-card` | `#141a24` | カード背景 | 25% |
| `--color-muted` | `#1b2230` | 薄い背景 | 25% |
| `--color-muted-foreground` | `#8b93a1` | 補助文字 | - |
| `--color-accent` | `#7ea0c4` | 強調（スチールブルー） | 5% |
| `--color-destructive` | `#c47a7a` | 警告・削除 | - |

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

| 用途 | サイズ | フォント |
|---|---|---|
| 大見出し | 32px (text-3xl) | Aptos Display |
| 中見出し | 24px (text-2xl) | Aptos Display |
| 小見出し | 20px (text-xl) | Aptos Display |
| 本文 | 16px (text-base) | Aptos, Hiragino Sans |
| 補助文字 | 14px (text-sm) | Aptos |
| 注釈 | 12px (text-xs) | Aptos |

書体は端末のものを使用。文字ファイルは配信しない。

## 角丸

| 変数 | 値 | 用途 |
|---|---|---|
| `--radius-xs` | 8px | 小さな要素 |
| `--radius-sm` | 8px | ボタン・バッジ |
| `--radius-md` | 16px | 中サイズカード |
| `--radius-lg` | 16px | カード |
| `--radius-xl` | 24px | 大きなカード |

## スペーシング

| Tailwind | 値 | 用途 |
|---|---|---|
| gap-2 | 8px | 密な配置 |
| gap-4 | 16px | 標準 |
| gap-6 | 24px | ゆったり |
| p-4 | 16px | カード内余白 |
| p-6 | 24px | セクション余白 |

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
| 選手一覧 | `grid gap-4 sm:grid-cols-2` |
| 試合一覧 | `grid gap-4` |
| ポジション選択 | `grid grid-cols-2 gap-2` |

### カード

```html
<div class="rounded-[var(--radius-lg)] bg-card p-4 shadow-[var(--shadow-border)]">
```

- 背景: `bg-card`（25%）
- 角丸: `--radius-lg`（16px）
- 余白: `p-4`（16px）
- 影: `--shadow-border`（薄い枠線）

### 記事件数0の選手

```html
<div class="opacity-50">
```

透明度50%で薄く表示。

## ナビゲーション

### デスクトップ

- フォントサイズ: `text-sm`（14px）
- 間隔: `gap-2`（8px）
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
