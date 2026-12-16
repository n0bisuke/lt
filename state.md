# LTシステムの現在地

- Marpの `deck.md` が元データ。共通テーマはLT向けの `iotlt` と講演向けの `lecture`。共通のレイアウトや部品は `design-system/` で管理する。
- `npm run deck -- decks` でローカルプレビュー、`npm run check` で講演テーマの原稿を検査する。GitHub Pagesの公開とPDF生成は別の処理で、公開手順は [AGENTS.md](AGENTS.md) に記載している。
- ルートはシステム全体の運用を、各デッキの親フォルダは講演固有の条件・TODO・状態を管理する。両方の階層で `AGENTS.md` が記録の参照先と更新方法を示す。
- 発表者の手編集を優先し、候補の提示とデッキの編集を分ける運用を [AGENTS.md](AGENTS.md) に反映済み。Codex用スキルへの反映状況は [todo.md](todo.md) で管理する。
