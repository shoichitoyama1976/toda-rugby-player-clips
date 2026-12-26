# リーグワン公式記録 抽出Skill

リーグワン公式記録の印刷ページから試合データを抽出する手順。

## データソース

```
https://league-one.jp/match/{matchId}/print
```

## 抽出ロジック

### スコア

「合計」行の `class="total"` から取得する。

```html
<td class="total" colspan="2">22</td>
<th class="tp">合計</th>
<td class="total" colspan="2">27</td>
```

```python
match = re.search(r'<td class="total"[^>]*>(\d+)</td>\s*<th[^>]*>合計</th>\s*<td class="total"[^>]*>(\d+)</td>', html)
if match:
    score = {"home": int(match.group(1)), "away": int(match.group(2))}
```

**注意**: 「T」「G」の行はトライ数・コンバージョン数であり、得点ではない。

### 出場メンバー

「Host スターティングメンバー」表から先発15名、「Host リザーブ」表からリザーブ8名を取得する。

```python
# 先発
starter_section = re.search(r'Host スターティングメンバー.*?</table>', html, re.DOTALL)
# リザーブ
reserve_section = re.search(r'Host リザーブ.*?</table>', html, re.DOTALL)
```

各選手:
```json
{"num": 1, "name": "野崎伊織", "pos": "PR"}
```

### 交代情報

「Host 交替/入替」表から取得する。

```html
<td>入替</td>
<td>後半14分</td>
<td>1 → 17</td>
```

```python
sub_section = re.search(r'Host 交替/入替.*?</table>', html, re.DOTALL)
# 各行から time, off, on を抽出
```

```json
{"time": "後半14分", "off": 1, "on": 17}
```

### トライ情報

「得点経過」表から取得する。

```python
try_section = re.search(r'得点経過.*?</table>', html, re.DOTALL)
```

```json
{"half": "前半", "minute": 7, "scorer": "ローカン・マクラフリン"}
```

### その他

| 項目 | 抽出方法 |
|---|---|
| 会場 | 「競技場」欄 |
| キックオフ | 時刻欄 |
| ホーム/ビジター | 「記録係」欄 |
| レフリー | レフリー欄 |

## 選手名の正規化

公式記録とPlayersシートで表記が異なる場合がある。

```python
def normalize(name):
    return name.replace(" ", "").replace("﨑", "崎").replace("髙", "高")
```

| 公式記録 | Playersシート |
|---|---|
| 野崎伊織 | 野﨑 伊織 |
| 髙橋拓行 | 髙橋 拓行 |

## 保存先

- `src/data/historical-lineups.json` — 抽出データの原本
- `src/data/historical-lineups.ts` — サイト用に変換
- `src/data/player-stats.json` — 事前計算した選手統計

## 試合IDの形式

```
{YYYYMMDD}-{対戦相手英語名}
```

例: `20251214-luriro`、`20251221-red-dolphins`

英語名は Teamsシートの「チーム英語名」を使用する。

## 出場時間の計算

交代データから各選手の出場時間を算出する。

### 時間の変換

```python
def parse_time(time_str):
    """前半X分 → X, 後半X分 → 40+X"""
    match = re.match(r'(前半|後半)(\d+)分', time_str)
    if not match:
        return None
    half, mins = match.groups()
    return (40 + int(mins)) if half == "後半" else int(mins)
```

### 計算ロジック

| 状況 | 計算 |
|---|---|
| 先発・フル出場 | 80分 |
| 先発・交代で下がる | 交代時刻まで |
| リザーブ・途中出場 | 入替時刻から終了まで |
| リザーブ・未出場 | 0分 |

```python
def calculate_minutes(player_num, is_starter, subs):
    came_on = 0 if is_starter else None
    went_off = None
    
    for sub in subs:
        if sub["on"] == player_num:
            came_on = parse_time(sub["time"])
        if sub["off"] == player_num:
            went_off = parse_time(sub["time"])
    
    if came_on is None:
        return 0
    if went_off is None:
        went_off = 80
    
    return max(0, went_off - came_on)
```

### 例

| 状況 | 計算 | 結果 |
|---|---|---|
| 先発 → 後半10分に交代 | 40 + 10 = 50 | 50分 |
| 後半15分に入替 | 80 - (40 + 15) = 25 | 25分 |
| 後半19分に入替 → 後半35分に交代 | 35 - 19 = 16 | 16分 |
