---
marp: true
theme: iotlt
title: 地方でLINEハンズオン色々やってみた
date: 2026-12-23
event: "LINE Developer Community ラストイベント"
eventUrl: "https://linedevelopercommunity.connpass.com/event/414802/"
published: true
---

<!-- _class: title -->

# 地方でLINEハンズオン色々やってみた

<div class="lt-author">
  <img class="lt-avatar" src="../../design-system/project/assets/Logos/nobisuke-avatar.jpg" alt="">
  <p class="lt-caption">菅原のびすけ</p>
  <p class="lt-caption">@n0bisuke</p>
</div>
<p class="lt-tagline lt-tag">20261223 #LINEDC</p>

---

<!-- _class: profile -->

<div class="lt-profile-head">
  <p class="lt-name">菅原 のびすけ</p>
  <p class="lt-label">nobisuke sugawara</p>
</div>
<img class="lt-avatar lt-profile-avatar" src="../../design-system/project/assets/Logos/nobisuke-avatar.jpg" alt="">
<div class="lt-profile-body lt-body">
  <p class="lt-strong">・プロトタイピング専門スクール「プロトアウトスタジオ」</p>
  <p><b>- デジタルハリウッド大学大学院 プロダクトプロトタイピング</b></p>
  <div class="lt-profile-gap"></div>
  <p><b>・個人活動</b></p>
  <p><b>- IoTLT主催</b></p>
  <p><b>- 認定・受賞歴: LINE API Expert（第1期）、Microsoft MVP、IBM Champion</b></p>
</div>

---

<!-- _class: statement -->

2018年、LINE API Expert第1期に選ばれた

「イベントがらみで面白いことをやっていきたい」

> 引用元: https://next.rikunabi.com/journal/20180423_t21_iq/

<!-- 2018年の取材で、LINE API Expert第1期として「イベントがらみで面白いことをやっていきたい」と話しました。あれから8年、2026年はLINEハンズオンで地方を巡りました。今日はそのまとめです。 -->

---

<!-- _class: lines -->

# 16回開催、13道府県。申込502人

現地15回 ＋ オンライン1回 ／ 中止1回

東京往復換算 約1.68万km

寄り道込み 約2.47万km

<!-- 2月に福井と山口から始まり、10月の沖縄・国頭村、12月の札幌まで回りました。16回開催、現地15回とオンライン1回で、中止が1回。13道府県です。申込は502人ですが福井と山口は人数不明で含めず、参加者数ではありません。東京往復換算の約1万6815キロは会場までの直線距離の推定で、地球一周の約42%。寄り道込みは約2万4700キロ、約62%です。深圳・重慶・香港を経由した札幌行きも入っています。6月だけで8回やりました。 -->

---

<!-- _class: lines -->

# LINEにつなぐ先は毎回ちがった

Node-RED 5回　　Dify 3回　　OpenClaw 2回

n8n / miibo / LangFlow / Hermes Agent

Antigravity CLI / ESP32　各1回

<!-- 16回を主役ツールで数えるとNode-REDが5、Difyが3、OpenClawが2。残りはn8n、miibo、LangFlow、Hermes Agent、Antigravity CLI、ESP32が1回ずつです。ノーコード、ローカルLLM、AIエージェント、IoTまでいろいろつなぎました。道具は変わっても、LINEを入口にするところは共通していました。 -->

---

<!-- _class: lines -->

# LINEは参加者のスマホにもうある

新しいアプリを入れずに、その場で動く

Botの返事から、AIエージェントの操作盤へ

外に出せないデータは、LINE入口＋ローカル処理

<!-- LINEは参加者のスマホにすでにあるので、新しいアプリを入れずに始められて、作ったものをそのまま持ち帰れます。2026年はBotが答えるだけでなく、LINEからAIエージェントへ指示する形も出てきました。会議音声や医療データなど外へ出しにくいものは、LINEを入口にして処理をローカルや専用モデルに寄せる。地域もテーマも違うけれど、参加者にとっての入口を作りやすいのが強みでした。 -->

---

<!-- _class: lines -->

# 国頭村で、誰もゴールに着けなかった

Gyazo画像が消えた

Codex資料を検証せず、当日つまずいた

「前も大丈夫」がいちばん危ない

<!-- 10月の国頭村では事故が重なりました。Gyazoの不正アクセス対応で共通資料の画像が見えなくなり、Codexに作らせた資料も自分で十分に検証せず、当日つまずきました。Difyプラグインの更新もあり、参加者が詰まった。実は操作ミスだったところもあって、結局誰一人ゴールに届きませんでした。前に問題なかった資料を使い回すほど油断する。新しく作った回の方が、作る過程で自分でも通すので事故率が低い気がします。3月には岩手でも開催を試みたものの、先方と折り合いがつかず、ページ公開前に頓挫しました。実現した回だけが巡業じゃなかった。 -->

---

<!-- _class: lines -->

# 当日の待ち時間を、先に減らしておく

Codespacesはprebuildして配る

Node-REDは経験差が混ざる場にちょうどいい

LINE公式アカウントは事前準備

<!-- 重い依存関係やモデル取得はCodespacesのprebuildで先に済ませると待ち時間を減らせます。エンジニアと非エンジニアが混ざる場ではNode-REDがちょうどよかった。LINE公式アカウントを忘れた人にその場で作ってもらうのは時間がかかるので、事前準備にする。無料で使えるAIサービスの候補はOpenRouter、Groq Cloud、Ollama、Cohere、ElevenLabsなど。参加者全員ぶんのアカウントやAPIキーを用意する回は、有料前提だと登録や課金が壁になるので、無料枠も助かりました。 -->

---

<!-- _class: statement -->

LINEのおかげで色々な地域の色々な人と繋がれた。ありがとう。

LINEは共通言語になる。

ここでできた繋がりをもとに次の旅へ。

<!-- 今年の巡業を通じて、LINEが共通言語になって人と地域をつないでくれました。LINEのおかげで色々な地域の色々な人と繋がれた。ありがとう。LINEは共通言語になる。ここでできた繋がりをもとに次の旅へ。 -->
