# AGENTS.md

IoTLT などのライトニングトーク（LT）のスライドを、発表者（菅原のびすけ）のデザインで作るためのリポジトリです。AI エージェントは、ネタのメモ・記事・リポジトリ・写真を受け取り、1つの `deck.md`（Marp 形式）を書きます。そこからオンラインのデッキ、記事、PDF ができます。

## テーマを選ぶ

`deck.md` の先頭の `theme:` で見た目を選びます。一覧では、テーマに合わせて「LT」か「講演・セミナー」と表示されます（`all.json` の `kind` は `LT` か `講演` のまま）。

| テーマ | 使う場面 | 最初に読むもの | 見本 |
| --- | --- | --- | --- |
| `iotlt` | IoTLT などの5分前後の LT | `design-system/project/README.md`、`design-system/project/marp.md` | `decks/sample_bbq/deck.md` |
| `lecture` | 講演や研修など長めの話 | `design-system/lecture/README.md`、`ai-authoring.md`、`components.md`、`examples/<部品名>.md` | `decks/sample_lecture/deck.md` |

どちらか分からなければ発表者に聞きます。`lecture` のデッキは、部品の書き方と守ることを `design-system/lecture/` の文書に従い、変更したら `npm run check` を通します。記事のカードは `<!-- card: URL -->` と書いて `npm run cards` で展開します。

## 最初に読むもの（LT）

- `design-system/project/README.md`：口調、デッキの構成、色と文字のルール。**スライドを書く前に必ず読みます。**
- `design-system/project/marp.md`：`deck.md` の書き方。
- `decks/sample_bbq/deck.md`：見本。
- `design-system/project/components/<部品名>/README.md`：Markdown で書けない図などの HTML。

## フォルダ構成

| パス | 内容 |
| --- | --- |
| `inbox/` | 発表者が画像やメモを入れるフォルダ。Git には入らない |
| `decks/<YYYYMMDD>_<短い英語名>/` | 公開中のスライド置き場。未公開デッキは `decks/mikoukai_<YYYYMMDD>_<短い英語名>/` とし、`deck.md`、`images/`、`notes/` を置きます。ローカル画像編集の調整値は `.lt-adjustments.json` に保存します。親 `deck.md` がメインで、追加の時間版だけ同じフォルダ内に `10min/` などの子フォルダとして置きます。PDF から取り込んだデッキだけは `index.html` と `deck.json` |
| `design-system/marp/theme.src.css` | Markdown の要素と見た目の対応。`iotlt.css` はここから生成されるので手で編集しない |
| `scripts/build-deck.mjs` | `deck.md` から確認用の `deck.html` を作る |
| `scripts/lecture/build-variants.mjs` | 1つの `deck.md` から時間別の版を生成する |
| `scripts/preview-site.mjs` | 公開するサイトを `dist-start/` に組み立てて localhost で配信する（`npm start`）。自分のPCで発表するときにも使う |
| `scripts/preview-deck.mjs` | スライドと記事をlocalhostで配信し、`deck.md` の保存で再ビルド・プレビュー更新する |
| `design-system/project/tokens.json` | 色・文字・余白の唯一の定義元 |
| `design-system/project/components/bundle.css` | 部品の配置 |
| `design-system/project/components/bundle.js` | ページ送りなどの実行コード |
| `design-system/tokens.css` | `tokens.json` から生成されるファイル。手で編集しない |
| `scripts/build-tokens.mjs` | `tokens.css` を生成する |
| `scripts/new-deck.mjs` | デッキを用意し、`inbox/` の中身を取り込む |
| `scripts/private-drafts.mjs` | `mikoukai_` デッキを Node.js 標準機能で暗号化し、ローカルの秘密鍵で復号する |
| `scripts/generate-qr.mjs` | URLから読み取りやすいPNG形式のQRコードを作る（`npm run qr -- <URL> <出力先.png>`） |
| `scripts/export-pdf.mjs` | Node.js / Playwright / Chromium で PDF とサムネイルを作る |
| `.github/workflows/pdf-export.yml` | PDF とサムネイルを Pages 公開と独立して生成する |
| `design-system/lecture/` | 講演テーマの色・寸法（`tokens.json`）、部品（`theme.src.css`）、文書、見本、フォント、画像 |
| `design-system/marp/lecture.css` | 講演テーマ。`build-tokens.mjs` が生成するので手で編集しない |
| `scripts/lecture/` | 講演テーマの検査（`npm run check`）とカードの展開（`npm run cards`） |
| `scripts/lecture/build-variants.mjs` | 親 `deck.md` から版別デッキを生成する。既存版に差分があるときは手編集として保持し、明示的な `--force` のときだけ上書きする |
| `logs/` | 修正の原因・対応・確認結果を日付付きで記録する |
| `.agents/skills/lt-slides/SKILL.md` | Codex用のLT作成スキル。Claude Code用の `.claude/skills/lt-slides/SKILL.md` と同じ手順を保つ |
| `.agents/skills/case-research-slides/SKILL.md` | 実在の取り組み事例を調査し、出典・写真をスライドに反映するCodexスキル。Claude Code用の `.claude/skills/case-research-slides/SKILL.md` と手順を揃える |
| `.agents/skills/qr-code-generator/SKILL.md` | URLからPNG形式のQRコードを作るCodexスキル。Claude Code用の `.claude/skills/qr-code-generator/SKILL.md` と同じ手順を保つ |
| `.claude/skills/annotate-screenshot/` | [protoout/teachers-agent-skills](https://github.com/protoout/teachers-agent-skills) から入れた、スクショへの注釈付けと Gyazo へのアップロード（`scripts/upload-gyazo.mjs`）。トークンは `.env` の `GYAZO_ACCESS_TOKEN` で、値は読まず表示もしない。アップロードは1枚ずつ発表者に確認してから行う。初回は `npm ci --prefix .claude/skills/annotate-screenshot` |
| `.agents/skills/lt-slides/SKILL.md` | Codex用のLT作成スキル。Claude Code用の `.claude/skills/lt-slides/SKILL.md` と同じ手順を保つ |
| `site.json` | 公開先の URL（`all.json` と個別ページの絶対 URL に使う） |
| `scripts/fetch-external.mjs` | Speaker Deck と Qiita のスライド情報を `external.json` に保存する（`npm run fetch-external`、数分かかる）。`npm run deploy` では Speaker Deck だけを更新する。SlideShare はボット対策で取得できないので、`external.json` に手で書いた分を残す |
| `external.json` | 一覧に載せる外部スライド。リンク先は各サービスの個別ページで、サムネイルも各サービスの URL を使う |
| `scripts/build-site.mjs` | 公開するデッキだけを `dist/` に集める |
| `.github/workflows/pages.yml` | `main` への push で `dist/` を GitHub Pages に公開する |

## スライドの作り方

発表者とチャットで話しながら、次の手順で作ります。`inbox/` の素材はあってもなくても始められます。Claude Code の `/lt-slides` も同じ流れです。公開とコミットは頼まれるまでしません。

### リポジトリ全体とデッキごとの作業管理

ルートの [todo.md](todo.md) と [state.md](state.md) は、LTシステムの機能、共通のレイアウトや部品、生成・公開・作業の運用を扱います。システム全体に関わる作業の前に両方を読み、依頼された未完了の作業は `todo.md`、現在の仕様や確認結果の変化は `state.md` に記録します。個別の講演の本文・構成・進捗は、そのデッキのフォルダ内で管理します。

各デッキの親フォルダ（`deck.md` がある場所）に、以下の3ファイルを置きます。新規デッキでは用意し、既存デッキで作業管理を始める場合も同じ配置にします。時間別の子版は親の記録を参照します。

| ファイル | 記録する内容 |
| --- | --- |
| `AGENTS.md` | デッキ固有の編集ルールと、ほかの2ファイルを読む・更新する手順 |
| `todo.md` | 発表者から依頼された未完了の作業と、着手時期・完了条件 |
| `state.md` | 現在の構成、確定した条件、直近の確認結果と未確認事項 |

作業前に対象デッキの `AGENTS.md` を確認し、そこから `todo.md` と `state.md` を読みます。後回しにする依頼は `todo.md` に記録し、指定のタイミングで着手します。状態が変わったら `state.md` を更新し、完了条件を確認した項目だけチェックを付けます。TODOへの記録と編集依頼は区別し、スライドの編集範囲は発表者の指示に従います。

**ブラウザーを使うとき：** Webページの閲覧やスライドのプレビュー確認には Codex 内蔵ブラウザーを使います。ホスト側の Chrome / Chrome Dev / Brave は使いません。PDF とサムネイルは Playwright が管理する Chromium で生成します。

**Downloads は使わない：** `/Users/nobisuke/Downloads` はアクセス禁止です。ファイルの一覧・読み取り・書き込み・削除をせず、ブラウザーや他のツールのダウンロード先にも指定しません。Webページの画像が必要な場合は、Codex 内蔵ブラウザーの `pageAssets` でページ上に表示された素材を一時領域へ保存し、そこから作業フォルダへ移します。使える安全な取得方法がなければ、ユーザーに素材の提供を頼みます。

1. **デッキを用意して取り込む。** 次のコマンドで未公開の `decks/mikoukai_<名前>/` を作ります。`inbox/` の画像は `images/` に、メモなどは `notes/` に入ります。あとから `inbox/` に足された分は、同じコマンドをもう一度実行すれば取り込めます。

   ```bash
   node scripts/new-deck.mjs <YYYYMMDD_英小文字の名前> --title "発表タイトル"
   ```

   番号は古いファイルから順に付き、一覧は `images.md` に出ます。HEIC は JPEG に変換し、長辺は2400pxまで縮め、JPEG と PNG の位置情報などのメタデータは消します。元のファイルは `inbox/_used/` に残ります。
2. **材料を読む。** `images.md` の画像を実際に開いて中身を確認し、`notes/` と渡されたものもすべて読みます。次の4点のうち分からないものを、1回に1つずつ発表者に聞きます。その場で分からないものは「【要確認】」としてデッキに残します。
   - イベント名と日付（`20260419 #IoTLT vol134 in 潮風公園BBQ` の形で使う）
   - 何を作った・試したか、結果はどうだったか
   - つまずいた点、面白かった点
   - 自己紹介の最後の1行に入れる最近のネタ
3. **構成を決める。** 取り込んだ画像の内容も踏まえ、1枚1行で見出しを書き出して、発表者と相談します。5分なら15〜25枚が目安で、1枚に1つの話だけを載せます。見出しは項目名ではなく文にします。
4. **デッキを書く。** `deck.md` にスライドを書きます。先頭の `event` にイベント名を、`eventUrl` に connpass などのイベントページの URL を入れます。URL が渡されたらそのページを開き、イベント名と日付を確かめます。記事として読めるように、話す内容を発表者ノート（`<!-- -->`）に書きます。ノートも材料にある事実だけを書きます。
5. **画像を入れる。** `![](images/xxx.jpg)` で入れます。話に合わない画像は無理に使いません。足りないものは `lt-slot` にして、何を用意するかを書きます。
6. **書き出して確認する。** ローカルの確認には `npm run deck -- decks` でプレビューを開きます。PDF が必要なときだけ `npm run export-pdf` で作成できます。
7. **報告する。** デッキと PDF のパス、使わなかった画像、残っている `lt-slot`、「【要確認】」の一覧を伝えます。

## 発表の進め方

基本は、発表は自分のPCで行い、発表が終わってから公開してアーカイブします。

1. **作る：** `npm run deck -- decks` で、編集しながら確認します。
2. **時間を決めておく：** LT（`iotlt` テーマ）は書かなければ5分です。講演は front matter に話す時間と質疑の時間を `duration: 40` と `qa: 10`（分）のように書きます。時間別の版（`10min/` など）は、書かなくてもフォルダ名の時間を使います。時間をかけたいスライドには `<!-- time: 1:30 -->`（`90s`、`2分` なども可）を書きます。書いていないスライドは、残りの時間を均等に分けます。表紙は0秒として数えます。
3. **発表する：** 自分のPCで `npm start` を実行し、`http://localhost:4173/<デッキ名>/slides/` を開きます。当日は何も設定しなくても、左下にタイマーが出て、表紙から次へ進んだときに自動で始まります。`←` `→` でページ送り、`f` で全画面です。
4. **公開してアーカイブする：** 発表のあと、発表者に頼まれたら下の「公開する」の手順で `published: true` にしてデプロイします。

次の場合は、発表の前に公開します。

- **先にURLの提出を求められたとき。**
- **自分のPCを使えないとき：** 会場のPCなどで、公開したURL（`https://n0bisuke.github.io/lt/<デッキ名>/slides/`）を開いて発表します。
- 発表前の内容を広く見せたくない場合は、`unlisted: true` と合言葉で限定公開にします（下の「限定公開スライド」）。発表後に鍵を外すかどうかは発表者に確認します。

## 公開する

発表者が公開を頼んだデッキだけを公開します。`deck.md` の先頭は最初 `published: false` で、フォルダ名は `mikoukai_` から始めます。公開するときは `published: true` に変更し、フォルダ名から `mikoukai_` を外します。`false` のデッキはサイトに出ません。

1. 公開の前に、顔が写っている人、画面に映った個人情報や API キー、引用の許可を確認するよう発表者に伝えます。
2. `deck.md` の先頭を `published: true` にします（PDF から取り込んだデッキは `deck.json` の `"published": true`）。
3. サイトを組み立てて内容を検証します。`npm run deploy` はローカルでサムネイルがない公開デッキだけ1枚目を画像化し、サムネイルをデッキと一緒にコミットします。ローカルChromiumが起動できないときはPages Actionsで不足分を生成します。Pages Actionsもサイト組み立て前に不足分だけ生成します。どちらもPDFは作りません。PDF は別の `Export slide PDFs` Actions が変更されたデッキだけ生成し、Actions artifact に保存します。PDF がなくてもスライドの公開は進みます。`lt-slot` か「【要確認】」が残っている、画像が見つからない場合はエラーで止まります。

   ```bash
   npm run export-pdf
   ```

   ```bash
   node scripts/build-site.mjs --move-unused
   ```

   `--move-unused` は、スライドで使っていない画像を `unused/` に移します。`unused/` と `notes/` はコミットされません。
4. コミットして push します。

   ```bash
   npm run deploy -- "コミットメッセージ"
   ```

   サイトを組み立て直してエラーがなければ、`git add`、`commit`、`push` まで行います。`decks/` は `published: true` のデッキだけを add し、削除した公開デッキも削除としてコミットします。`mikoukai_` の作業フォルダは公開鍵で暗号化した `drafts-encrypted/*.json.enc` だけをGitに追加し、ローカルの原本は `.gitignore` で除外します。暗号化対象に秘密鍵は不要です。未公開デッキだけに変更がある場合も暗号文が変わればコミットします。公開リポジトリでは、コミットした内容はすべて誰でも読めるので、`git add .` や `git add decks` を直接使いません。`npm run deploy -- --dry-run` で、コミットされるファイルを先に確認できます。

PDF とサムネイルは `.github/workflows/pdf-export.yml` が Playwright / Chromium で生成し、Actions artifact として14日間保存します。この処理は Pages 公開と独立しており、PDF 出力に失敗してもスライド公開は止まりません。デッキ詳細ページのPDFボタンは、GitHub APIで有効な該当デッキのartifactを探し、見つかればartifactのダウンロード画面を開きます。見つからない場合はそのデッキのPDF生成issueを作成します。期限切れ後も同じボタンから再生成を依頼でき、issueコメントにも14日間有効なダウンロードリンクを返します。push 時は変更されたデッキだけを生成します。手元で PDF を作る場合は `npm run export-pdf` を使い、初回だけ `npm exec playwright install chromium` を実行します。Homebrew、WeasyPrint、Poppler は使いません。

| URL | 内容 |
| --- | --- |
| `https://n0bisuke.github.io/lt/` | スライド一覧 |
| `https://n0bisuke.github.io/lt/<デッキ名>/` | 個別ページ（プレイヤー、PDF のダウンロード、記事） |
| `https://n0bisuke.github.io/lt/<デッキ名>/slides/` | スライド本体 |
| `https://n0bisuke.github.io/lt/<デッキ名>/<デッキ名>.pdf` | PDF |
| `https://n0bisuke.github.io/lt/all.json` | 一覧の API |

**限定公開スライド:** 合言葉の検証値は `npm run lock-key -- "8文字以上の合言葉"` で作り、front matter の `lockKeySalt` / `lockKeyHash` に保存します。合言葉そのものはGitに置きません。

**未公開デッキの暗号化:** 最初に `npm run draft-keygen` を実行します。公開鍵 `scripts/draft-encryption/public.pem` はGit管理し、秘密鍵 `.lt-drafts/private.pem` はローカルだけに置きます。秘密鍵はGitには上げず、紛失に備えて安全な場所へバックアップします。`npm run deploy` は `mikoukai_` の各フォルダを暗号化してからコミットします。復元するときは `npm run draft-decrypt -- drafts-encrypted/mikoukai_<名前>.json.enc` を実行します。フォルダ名と暗号文のファイル名は見えます。以前にGitへ追加した平文は過去のコミットに残るので、この仕組みは今後のコミットを保護するものです。

- デッキ全体を限定する場合は `published: true` と `unlisted: true` を設定します。直接URL `https://n0bisuke.github.io/lt/<デッキ名>/` を開くと鍵を求めます。記事ページとスライド本体をゲートし、一覧と `all.json` から外し、noindex にして、PDF・サムネイルを公開しません。
- 一部のスライドだけを限定する場合は、対象に `<!-- _class: locked -->` を付けます。鍵のないビルドはエラーにします。記事からも対象スライドを外し、デッキ全体を noindex にし、PDF・サムネイルを公開しません。
- どちらもGitHubの `deck.md`、生成HTML、参照画像を暗号化するものではありません。cloneやソース閲覧で内容を読める簡易ゲートです。JavaScript無効時は案内を表示します。機密情報保護や受講者認証には使いません。
- PagesのURLが404の場合は、デッキが公開対象（`published: true`）か、正常なビルドとデプロイを終えているかを確認します。`published: false` のデッキはURLを知っていても表示されません。

デッキ名がそのまま URL になるので、公開したあとは変えません。

**発表済みの PDF を載せるとき：** Keynote などで作った PDF は次のコマンドで取り込みます。各ページが画像のスライドになり、PDF はそのまま公開されます。`deck.json` に `"source": "pdf"` が入り、`export-pdf.sh` では上書きされません。手順は上の1、2、3（`build-site.mjs` のみ）、4と同じです。macOS でのみ動きます。

```bash
node scripts/import-pdf.mjs <PDFのパス> <YYYYMMDD_英小文字の名前> --title "発表タイトル" --event "イベント名" --event-url "https://iotlt.connpass.com/event/000000/"
```

**取り込んだ PDF の一部を隠すとき：** 次のコマンドで、そのページの画像と PDF の両方にモザイクをかけます。座標は 1920×1080 基準で、`x,y,幅,高さ` を複数指定できます。すでに push したものは履歴に残るので、必ず push の前に行います。

```bash
swift scripts/mosaic-page.swift decks/<デッキ名> <ページ番号> 24 x,y,w,h
```

**動画の注意：** MP4、MOV、WebM、WebP の位置情報は消せません。`new-deck.mjs` が注意を出したファイルを公開するときは、発表者に確認します。

## コマンド

```bash
scripts/export-pdf.sh decks/<デッキ名>
```

後方互換用のコマンドです。`npm run export-pdf` と同じく、Playwright / Chromium を使って PDF とサムネイルを書き出します。

```bash
node scripts/build-tokens.mjs
```

`tokens.json` か `bundle.css` か `marp/theme.src.css`、または `lecture/` の `tokens.json` か `theme.src.css` を変えたあとに実行し、`tokens.css` と Marp のテーマ（`iotlt.css`、`lecture.css`）を更新します。テーマの CSS はコミットします。リポジトリを取得した直後は `npm ci` も実行します。

URLからQRコード画像を作るときは、次を使います。URLの内容は書き換えず、PNGは指定した出力先に保存します。

```bash
npm run qr -- "https://example.com" decks/<デッキ名>/images/example-qr.png
```

```bash
node scripts/build-deck.mjs decks/<デッキ名>
```

`deck.md` から `deck.html` を作ります。ブラウザでの発表は、この `deck.html` を開いて ← → でページ送り、`f` で全画面です。

版別デッキを親 `deck.md` から作り直す場合は `npm run variants -- decks/<デッキ名>` を使います。既存の版別 `deck.md` に手編集がある場合は保持されます。内容を意図して上書きするときだけ `npm run variants -- decks/<デッキ名> --force` を使います。

本番と同じサイトを手元で見る場合や、自分のPCで発表する場合は `npm start` を使います。`build-tokens.mjs` と `build-site.mjs` で `dist-start/` を組み立て（`npm run deck` の `dist/` とは別）、`http://localhost:4173/` で配信します（使用中なら次の番号）。一覧、個別ページ、合言葉、タイマーとペース表示を、GitHub Pages と同じ形で確かめられます。`/lt/` を付けた公開時と同じパスでも開けます。起動中は変更を500msまとめて判定します。デッキやその画像の変更では変更されたデッキだけを再ビルドし、デザインシステム・サイト設定の変更ではサイト全体を再ビルドして、開いているページを自動更新します。起動時に最近編集したデッキ3件のURLも表示します。組み立て済みの `dist-start/` をそのまま配信するときは `npm start -- --no-build`（この場合は監視・再ビルドをしません）、番号を変えるときは `-- --port 5000` を付けます。

編集しながら確認する場合は `npm run deck -- decks` を使います。表示された localhost の URL を組み込みブラウザで開くと、スライドと記事を選べます。`deck.md` を保存すると、時間別版と記事を再ビルドし、プレビューを自動更新します。終了は `Ctrl+C` です。

発表タイマーは、LT のデッキ（`duration` がなければ5分）、`duration` を書いた講演、時間別の版で、スライド本体のページを開くと左下に自動で出ます。自動で出るのは、自分のPC（`npm start` などの localhost）で開いたときと、デッキの `date` の当日に公開サイトで開いたときだけです。デッキの個別ページ（記事とプレーヤー）の中や、発表日以外の公開サイトでは出ません。タイマーは表紙から次へ進んだときに自動で始まり、▶ で一時停止・再開、↺ でリセットできます。同じブラウザーで再読み込みしても計測状態を保ちます。

ペース表示は、各スライドを話し終える予定の時刻と経過時間を比べ、「この1枚 あと0:30」「0:45 遅れ」（赤字）「0:20 先行」と出します。予定は `<!-- time: 1:30 -->` を書いたスライドはその時間、書いていないスライドは残りの時間の均等割り、表紙は0秒です。`P` キーか「ペース」ボタンでペース表示を、`T` キーでタイマー全体を隠したり出したりできます。

質疑の時間（`qa`）を書いたデッキでは、タイマーは話す時間の残りを表示します。話す時間の残り2分で枠と時間が赤くなり、まとめに入る合図になります。話す時間を過ぎても最後のスライドに着いていなければ「+02:00」のように超過を出し、「話しすぎ・質疑あと8:00・残り3枚」と赤字で表示します（ペース表示を消していても出ます）。最後のスライドに着くと「質疑」に切り替わり、質疑の残り時間を表示します。

URL の hash でも指定できます。`#timer10` や `#timer45` で、その時間のカウントダウン、`#stopwatch` でストップウォッチになります（`duration` がないデッキでも使えます）。ページ送りで URL が `#3` などに変わっても、同じタブでは指定を覚えています。`#notimer` を開くと、そのタブではタイマーを出しません。`npm run deck -- decks` の編集用プレビューでは出ません。

画像を微調整するには、プレビュー右下の「画像を編集」を押します。画像をドラッグして移動し、右下の丸をドラッグして縦横比を保ったままサイズを変更できます。変更はデッキの `.lt-adjustments.json` に保存され、リセットできます。サイトを再生成するときも調整が反映されます。

複数時間版の元データは親フォルダの `deck.md` です。親デッキがメインのページです。スライドの先頭に `<!-- only: 10min -->` のように書くと、そのスライドを子版だけに載せられます。指定がないスライドは全版に載ります。front matter の `variantNames: 10min` に含めた版だけを子フォルダに生成し、既存の除外版フォルダは手編集を守るため削除しません。`npm run deck -- decks` は親デッキをプレビューし、時間別の子デッキを一覧・再ビルドしません。`npm run deploy` は親デッキと設定済みの子版を公開します。

```bash
npm run variants -- decks/<デッキ名>
```

生成版を含むデッキ一覧をローカルで配信します。起動後に表示される URL を Codex 内蔵ブラウザーで開きます。ホスト側ブラウザーは起動しません。終了は `Ctrl+C` です。

```bash
npm run deck -- decks
```

VS Code では Marp for VS Code 拡張を入れると、`deck.md` のプレビューで確認しながら直せます。テーマの設定は `.vscode/settings.json` に入っています。

## HTML の部品の選び方

Markdown で書けないときだけ使います。

| 使う場面 | 部品 |
| --- | --- |
| 1枚目 / 2枚目の自己紹介 / 最後の1枚 | `TitleSlide` / `Profile` / `Summary` |
| タイトル＋本文の基本形 | `Slide` |
| 1文だけで間を作る | `Statement` |
| 手順の中の今の段階を示す | `SectionMarker` |
| 箇条書き | `Bullets` |
| 発表の最後に要点を箇条書きで整理 | lecture テーマの `summary` |
| 最後にお礼、X、QR、番宣をまとめる | lecture テーマの `closing-promo` |
| 短い言葉を中央に数行 | `Stack` |
| `=>` の比較や左揃えの説明 | `Lines` |
| 製品紹介（画像＋箇条書き） | `MediaSplit` |
| 画像1枚＋補足 / 全面の写真 / 重ねた画像 / デモ | `Screenshot` / `FullPhoto` / `Collage` / `Demo` |
| コード / コードと説明・結果 | `CodeBlock` / `CodePair` |
| 文字と↓の処理の流れ / 機器とクラウドの図 / 表 | `Flow` / `Diagram` / `DataTable` |
| 文中の強調 / 画像の差し込み待ち | `Emphasis` / `Slot` |

`components/Cover/` はデザインシステムのページの表紙で、スライドの部品ではありません。

## 守ること

- **確認と編集の範囲を守る。** 確認・ファクトチェック・候補出し・リストアップの依頼にはチャットで答えます。候補を先に求められたら、選ばれるまでデッキを編集しません。編集を頼まれたら、指定された箇所だけ変更します。発表者がチェック時点としてコミットした状態を基準とし、その後の手編集も保ちます。
- **スライド枚数を勝手に決めない。** 「スライドを作る」「まとめて」と依頼された段階で、AIが目標枚数を置いて材料を省いたり要約版に縮めたりしません。まず受け取った材料と画像を反映した詳細な初稿を作り、発表者が内容を確認した後、短縮や枚数の調整を相談します。発表時間が分かっても、発表者が指定する前に枚数を決めません。
- **先に話の階層を作る。** スライド本文を書く前に、発表者が示した流れを「導入 → 大きな章 → 章内の話題 → まとめ」として整理します。各スライドがどの章・話題に属するか分かる構成にし、章の変わり目には `statement` などで短い見出しスライドを置きます。話題の切り替えが急になる並びを避け、章見出しの直後にその章の最初の話題が自然につながるか確認します。章や順序は発表者の指定を優先し、AIが独自に話の主題や枚数を固定しません。
- **カテゴリと素材を対応させる。** 発表者が「数字で見る」「事故った話」「おすすめ設定」などのカテゴリを挙げたら、カテゴリを明示し、その配下に該当する話・数字・グラフを置きます。列挙データに月別件数や分類別件数があれば、数字だけの箇条書きにせず、元データからグラフを作るか、渡されたグラフ素材を適切な範囲で使います。地理的な移動データがあれば、文章だけにせず、提供された地図素材や位置情報に沿った地図を使います。参考画像を画面いっぱい貼るのではなく、必要なグラフ・地図を抽出して読みやすく配置します。
- **発表者が話せるつながりを作る。** 隣り合うスライドの見出しと発表者ノートを続けて読み、前の話から次の話へ移る理由や接続が分かるか確かめます。カテゴリ名だけの仕切りを置いて終わりにせず、次のスライドがそのカテゴリの具体例・数字・学びになっていることを確認します。必要な事実は話者ノートに保ち、話のつながりのために新しい事実や発表者の感想を作りません。
- **指摘を受けたら判断を振り返る。** 何を読み違えたか、どの判断が手戻りを増やしたかを確かめます。直す箇所とその理由を短く伝え、依頼の範囲に沿って対応します。
- **聴き手に合わせる。** 見出しや説明は今回の聴き手に伝わる言葉を使います。他の業界向けの事例を再利用するときは、その事例の対象を短く添えます。発表者本人のメッセージとして、エージェントが考えた言葉を無断で加えません。
- **元資料のままと指定された範囲を照合する。** 該当範囲の文言、画像、出典、レイアウト、順番を照合し、取りこぼしを防ぎます。参照元として指定された終了済みデッキは読み取りに限ります。転載先の開催時間や対象の違いに合わせる変更は、発表者が指定した範囲に限ります。
- **何を伝える一文かを確認して調べる。** 例えば「一緒に取り組んできた」の確認では、個別講座の期間に加えて、公表資料で確認できる最も早い実施と後続の取り組みを調べます。確認できた事実と出典を対応させ、候補を求められたら先に提示します。
- **表示を確かめる。** レイアウトを変更したら、対象ページをレンダリングし、背景と文字色、画像・注釈の位置、揃え、余白など指定された点を目視で確認します。目視できない場合は、構文検査・HTML生成と目視確認の状況を区別して報告します。
- **Gyazo画像はアップロードから表示まで確認する。** 画像をGyazoへアップしたときは、アップロードAPIのJSONだけで成功と判断しません。返された画像URLを取得して HTTP 200 と画像コンテンツを確認し、依頼されたスライドの `deck.md` でそのGyazo画像URLを実際に使います。HTMLを再生成したら、生成HTMLにも同じURLが入ったことを確認します。ローカル画像だけを表示してGyazoにも反映したと報告しません。プレビューを目視できない場合はその制約を明記し、反映確認済みと報告しません。
- **素材取得の承認を尊重する。** Downloads は使いません。ブラウザーで素材の取得が承認されなければ、別経路で同じ画像を取得せず、本文と出典リンクで事例を紹介します。出典と撮影者が確認できる場合は、対応する素材に記載します。
- **事例カードには記事に対応する画像を優先する。** 公式発表や報道の記事画面、または記事固有のサムネイルを使います。企業ロゴは補助画像として小さく扱います。
- **参考用ダッシュボード画像をそのままスライドに貼らない。** 参考資料・元データとして渡されたスクリーンショットは、日付、行程、数字、分類などを読み取り、スライド用の大きな数字、ルート図、比較、グラフに組み直します。スクリーンショットそのものを掲載するのは、発表者が画像を見せるよう頼んだ場合だけです。
- **公開ビルド前に未完了表示を解消する。** `published: true` にする前とデプロイ前に、対象デッキの `lt-slot`、`【要確認】`、参照切れ画像を検索します。必要な素材が提供済みなら実素材へ反映し、装飾的でなくても成立するプレースホルダーは内容を保って取り除きます。必要な素材が未提供でスライドが成立しない場合は、画像を捏造したりプレースホルダーだけ消して完成扱いにせず、デッキを未公開に戻すか発表者へ素材を依頼します。エラーを直した後は対象デッキを再生成し、公開対象にブロッカーが残っていないことを確認してからデプロイします。
- **修正を記録する。** デザインシステムや生成処理の不具合を直したら `logs/YYYY-MM-DD.md` に原因、対応、確認結果を追記します。既存の記録を消したり置き換えたりしません。
- **スライド編集後の発表者ノートを重複させない。** スライドの差し替えや追記の後は、対象スライドの `<!-- -->` ノートを確認し、同じ文章の二重記載を残しません。
- **発表者の手作業を最優先する。** `deck.md` や画像などに発表者が直接加えた変更は重要な成果物として扱い、生成・同期スクリプトやエージェントの編集で上書きしません。編集前に `git diff` と現在のファイルを確認し、必要な箇所だけを小さく変更します。生成物と手編集が競合したら手編集を残し、勝手に `--force` や全面書き換えをしません。VS Code の「ファイルの内容が新しい」通知では Compare を使い、Overwrite は選ばず、差分を保全してから作業します。
- **スライド消失時の確認:** 発表者が「消えた」「違う」と言ったスライドは、元デッキと対応する時間別デッキの該当部分を照合します。Markdown の `---` が本文の前にあり、`only` と `_class` がそのスライドに適用されているかを見て、生成 HTML のスライド境界・クラス・枚数まで確認します。本文がファイル内にあるだけで完了と判断しません。
- **元デッキと時間別デッキの同期:** 編集前に対象ファイルと `git diff` を確認し、元デッキにない手編集を時間別デッキで見つけたら、まずその手編集を保全して元デッキへ取り込みます。同期や生成で発表者の内容を消さないよう、差分を確かめてから実行します。
- **事実を作らない。** 発表者が試していない結果、数値、デモ、感想を書きません。分からなければ `lt-slot` か「【要確認】」にします。
- **画像を作らない。** 製品ロゴや写真を描き起こしたり、それらしい画像で埋めたりしません。生成画像は発表者が頼んだときだけ使います。
- **言葉を整えすぎない。** 発表者の短い話し言葉をそのまま使います。
- **クレジットを書く。** 他の人が撮った写真には撮影者を、引用には出典を書きます。
- **CSS を足さない。** デッキには Markdown と部品のクラスだけを使います。`style` で指定するのは `lt-slot` と `Collage` の位置・大きさだけです。部品にない表現が必要なら発表者に相談します。
- **パスを直す。** 部品の README にあるアバターのパスは、デッキからは `../../design-system/project/assets/Logos/nobisuke-avatar.jpg` です。

## issue で管理する

リポジトリの機能追加とバグは、GitHub の issue（https://github.com/n0bisuke/lt/issues）で管理します。

- **作業の前に確かめる。** 頼まれた作業に関係する issue を `gh issue list -R n0bisuke/lt` で探し、あればその内容に沿って進めます。
- **見つけたら登録する。** 作業中に見つけたバグや、あとでやる機能は、その場で直さないものを issue にします。同じものがないか先に検索します。
- **ラベルを付ける。** バグは `bug`、機能は `enhancement`、文書は `documentation`、発表者が決めることは `question` です。
- **本文に書くこと。** 何が起きるか（バグなら再現の手順）、対応案、完了の条件を短く書きます。
- **公開されることを忘れない。** このリポジトリは公開なので、issue も誰でも読めます。トークン、個人情報、非公開の講座や資料の内容、まだ消せていない情報の場所は書きません。そうした件は発表者に直接伝えます。
- **コミットと結びつける。** 直したコミットのメッセージに `Fixes #番号` を書くと、push したときに issue が閉じます。コミットしないで済んだ件は、理由を書いて閉じます。
- **スライドの中身は issue にしない。** デッキの【要確認】や `lt-slot` は、これまでどおりデッキの中で管理します。

## スライド一覧の API

他のサイトがスライド一覧を取得できるように、`build-site.mjs` が公開中のデッキを新しい順に並べた `all.json` をサイト直下に出力します。記事などをまとめる別リポジトリは、これをビルド時に取得する想定です。記事はスライドの `deck.md` から作るものだけを扱い、スライドと関係のない記事はこのリポジトリに置きません。

```json
{
  "version": 1,
  "decks": [
    {
      "id": "20260419_bbq",
      "title": "エッジAIで焼肉の焼き加減判定やってみた",
      "date": "2026-04-19",
      "event": "#IoTLT vol134 in 潮風公園BBQ",
      "eventUrl": "https://iotlt.connpass.com/event/000000/",
      "slideCount": 24,
      "url": "https://n0bisuke.github.io/lt/20260419_bbq/",
      "slides": "https://n0bisuke.github.io/lt/20260419_bbq/slides/",
      "pdf": "https://n0bisuke.github.io/lt/20260419_bbq/20260419_bbq.pdf",
      "thumbnail": "https://n0bisuke.github.io/lt/20260419_bbq/thumbnail.png"
    }
  ]
}
```

各デッキには `kind`（`LT` か `講演`）も入ります。Speaker Deck、Qiita、SlideShare のスライドは、同じ `all.json` の `external` に `source`、`title`、`date`、`url`、`thumbnail` の形で入ります。

項目の追加は `version` を変えずに行えます。項目の削除や意味の変更は、取得側が壊れるので `version` を上げます。

## デザインシステムを変えるとき

- 値は `tokens.json` だけで変え、`bundle.css` には配置だけを書きます。
- 部品を変えたら、その部品の `README.md` と `preview.html` も揃え、`decks/sample_bbq` を書き出して崩れていないか確かめます。
- `preview.html` の `/_blob/...` は公開ページでだけ読める画像のパスです。デッキにコピーしません。
- 公開ページ（claude.ai の Artifact）は、ローカルを変えても自動では更新されません。ローカルの `design-system/project/` を正とします。
