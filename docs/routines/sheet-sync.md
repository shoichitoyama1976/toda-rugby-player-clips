# シート同期の安全策

## 問題

シート同期の自動化が、シートからデータを取得する際に失敗し、空または不完全なデータでファイルを上書きすることがある。

## 対策

### 1. ファイルサイズチェック

同期前にファイルサイズを確認し、10KB未満の場合はコミットしない。

```bash
SIZE=$(wc -c < src/data/clips.csv)
if [ "$SIZE" -lt 10000 ]; then
  echo "ERROR: clips.csv is too small, aborting sync"
  exit 1
fi
```

### 2. 行数チェック

最低100行以上あることを確認する。

```bash
LINES=$(wc -l < src/data/clips.csv)
if [ "$LINES" -lt 100 ]; then
  echo "ERROR: clips.csv has too few lines, aborting sync"
  exit 1
fi
```

### 3. 自動化プロンプトへの追加

以下を自動化のプロンプトに追加する：

```
同期前に以下を確認してください：
1. 取得したデータのサイズが10KB以上であること
2. 行数が100行以上であること
3. 上記を満たさない場合はコミットせず、エラーを報告すること
```

## バリデーションスクリプト

`scripts/validate-clips.sh` を使用する。

```bash
./scripts/validate-clips.sh
```
