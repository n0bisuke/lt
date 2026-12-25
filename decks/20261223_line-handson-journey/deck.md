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

<!-- _class: screenshot -->

# 2018年、LINE API Expert第1期に選ばれた

![リクナビNEXTジャーナルの記事画面とLINE API Expertメンバーの写真](https://i.gyazo.com/0083edb342a88c55842d708d73fe153a.png)

> 出典: [リクナビNEXTジャーナル / 2018年4月23日](https://next.rikunabi.com/journal/20180423_t21_iq/)　画像: [Gyazo](https://gyazo.com/0083edb342a88c55842d708d73fe153a)

<!-- 2018年の取材で、LINE API Expert第1期として「イベントがらみで面白いことをやっていきたい」と話しました。あれから8年、2026年はLINEハンズオンで地方を巡りました。今日はそのまとめです。 -->

---

<!-- _class: statement -->

旅してきた

---

<!-- _class: screenshot -->

# 13道府県へ、LINEハンズオンを持っていった

![日本各地の開催地を示した概略マップ](images/workshop-map-from-dashboard.png)

<!-- 旅した一覧です。2/23 福井・OpenClaw、2/27 山口・n8n、3/19 オンライン・OpenClaw、5/20 会津若松・Hermes Agent、6/1 長野・Antigravity CLI、6/2 松本・Dify、6/4 浜松・LangFlow、6/6 伊勢・Node-REDとローカルLLM、6/17 熊本・Irodori-TTS、6/21 福岡・MedGemma、6/23 飯南町・miibo、6/26 富山・Dify、11/20 大阪・ESP32、12/6 福岡・Jev、12/16 札幌・AI議事録を開催。3月には岩手で開催を試みましたが、先方と折り合いがつかずページ公開前に頓挫。7/3札幌は中止になり、12月に同じテーマでハイブリッド開催しました。 -->

---

<!-- _class: statement -->

数字で見る

---

<!-- _class: statement -->

移動距離、寄り道込みで約2.47万km

<!-- 東京往復換算でも約1万6815km。どちらも直線距離による推定で、実際の鉄道・道路距離ではありません。寄り道込みは実際の移動チェーンを直線距離で積算した推定です。 -->

---

<!-- _class: statement -->

16回開催

<!-- 2026年は16回開催しました。7月の札幌中止が別に1回あります。 -->

---

<!-- _class: statement -->

申込502人

<!-- connpassなどの申込表示値の合計です。福井・山口は申込者数が不明のため含まず、参加者数ではありません。 -->

---

<!-- _class: screenshot -->

# 6月だけで8回

![月別開催回数。6月に8回開催](images/monthly-events-from-dashboard.png)

<!-- 2月に2回で始まり、6月に8回が集中しました。7月は札幌の中止が1回、8月と9月は開催なし。10月と11月は各1回、12月は2回です。 -->

---

<!-- _class: screenshot -->

# 主役ツールも、毎回ちがった

![16回の主役ツールの構成比](images/tool-distribution-from-dashboard.png)

<!-- 開催16回を主役ツールで分類すると、Node-REDが5回、Difyが3回、OpenClawが2回。n8n、miibo、LangFlow、Hermes Agent、Antigravity CLI、ESP32は各1回でした。割合は開催16回を母数にした表示です。 -->

---

<!-- _class: statement -->

ハンズオンナレッジ共有

---

<!-- _class: lines -->

# LINEは参加者のスマホにもうある

新しいアプリを入れずに、その場で動く

Botの返事から、AIエージェントの操作盤へ

外に出せないデータは、LINE入口＋ローカル処理

<!-- LINEは参加者のスマホにすでにあるので、新しいアプリを入れずに始められて、作ったものをそのまま持ち帰れます。2026年はBotが答えるだけでなく、LINEからAIエージェントへ指示する形も出てきました。会議音声や医療データなど外へ出しにくいものは、LINEを入口にして処理をローカルや専用モデルに寄せる。 -->

---

<!-- _class: statement -->

事故った話

---

<!-- _class: lines -->

# 国頭村で、誰もゴールに着けなかった

Gyazo画像が消えた

Codex資料を検証せず、当日つまずいた

「前も大丈夫」がいちばん危ない

<!-- 10月の国頭村では事故が重なりました。Gyazoの不正アクセス対応で共通資料の画像が見えなくなり、Codexに作らせた資料も自分で十分に検証せず、当日つまずきました。Difyプラグインの更新もあり、参加者が詰まった。実は操作ミスだったところもあり、結局誰一人ゴールに届きませんでした。前に問題なかった資料を使い回すほど油断する。 -->

---

<!-- _class: statement -->

おすすめ設定

---

<!-- _class: lines -->

# 当日の待ち時間を、先に減らしておく

Codespacesはprebuildして配る

Node-REDは経験差が混ざる場にちょうどいい

LINE公式アカウントは事前準備

無料で使えるAIサービスを選んでおく

<!-- 重い依存関係やモデル取得はCodespacesのprebuildで先に済ませると待ち時間を減らせます。エンジニアと非エンジニアが混ざる場ではNode-REDがちょうどよかった。LINE公式アカウントを忘れた人にその場で作ってもらうのは時間がかかるので事前準備にする。無料で使えるAIサービスの候補はOpenRouter、Groq Cloud、Ollama、Cohere、ElevenLabsなど。 -->

---

<!-- _class: statement -->

まとめ

---

<!-- _class: statement -->

LINEのおかげで色々な地域の色々な人と繋がれた。ありがとう。

LINEは共通言語になる。

ここでできた繋がりをもとに次の旅へ。

<!-- 今年の巡業を通じて、LINEが共通言語になって人と地域をつないでくれました。LINEのおかげで色々な地域の色々な人と繋がれた。ありがとう。LINEは共通言語になる。ここでできた繋がりをもとに次の旅へ。 -->
