#!/bin/bash
# clips.csv のバリデーション
# ファイルサイズが10KB未満の場合はエラー

FILE="src/data/clips.csv"
MIN_SIZE=10000

if [ ! -f "$FILE" ]; then
  echo "ERROR: $FILE not found"
  exit 1
fi

SIZE=$(wc -c < "$FILE")
if [ "$SIZE" -lt "$MIN_SIZE" ]; then
  echo "ERROR: $FILE is too small ($SIZE bytes, minimum $MIN_SIZE)"
  echo "This may indicate a failed sync. Aborting."
  exit 1
fi

LINES=$(wc -l < "$FILE")
if [ "$LINES" -lt 100 ]; then
  echo "ERROR: $FILE has too few lines ($LINES, minimum 100)"
  exit 1
fi

echo "OK: $FILE is valid ($SIZE bytes, $LINES lines)"
exit 0
