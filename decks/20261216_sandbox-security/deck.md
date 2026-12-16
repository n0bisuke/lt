---
marp: true
theme: lecture
paginate: true
title: 「身の丈セキュリティ」で考える、生成AI時代のデータ管理とリスク対策
date: 2026-12-16
event: "福井商工会議所 生成AIリテラシーセミナー"
eventUrl: ""
published: true
unlisted: true
lockKeySalt: 48c756bff41c2baa29cf28a4531b3b1d
lockKeyHash: 4384bcdcae4ffcfc0d6d2e72b3edf3fae1970de086e85013582003e3505c0a05
---

<!-- _class: title-slide -->

# 「身の丈セキュリティ」で考える、<br>生成AI時代のデータ管理とリスク対策

専任のセキュリティ担当者がいなくても始められる

2026/12/16（水）10:30〜11:30　オンライン<br>講演45分＋質疑応答10分

<div class="gl-author"><img src="../../design-system/project/assets/Logos/nobisuke-avatar.jpg" alt=""><p>菅原のびすけ<br>@n0bisuke</p></div>

---

<!-- _class: speaker-profile -->

![avatar](../../design-system/project/assets/Logos/nobisuke-avatar.jpg)

## 菅原のびすけ

- プロトタイピングスクール「プロトアウトスタジオ」
- デジタルハリウッド大学大学院 非常勤講師
- IoTLT 主催
- **色んな現場の人に「自分で作りましょうー！」という立場**
    - ソフトウェアエンジニア出身
- ※最近は福井に年1くらいで行けてます

<!-- -->

---

<!-- _paginate: false -->

![bg contain](images/protoout-studio-cover.png)

---

<!-- _paginate: false -->

![bg contain](images/protoout-studio-about.png)

---

<!-- _class: media-split current-topic -->

## 福井商工会議所さんとも、現場から作る場を作っています

- 2024年11月〜2025年1月、全5回の生成AIワークショップ
- 参加者が自分たちの業務課題をもとに試作
- 様々な業種の方が成果を発表。
    - 例: ホテルのFAQ向けAIチャットボット

![福井商工会議所の生成AIワークショップの様子](images/fukui-ai-workshop-2024-25.webp)

<p class="gl-foot t-caption gl-muted">写真・活動報告：<a href="https://fcci-dx.jp/report/2389/">福井商工会議所 デジタル活用ビジネス支援センター（2025年1月25日）</a> ／ <a href="https://prtimes.jp/main/html/rd/p/000000034.000020328.html">プロトアウトスタジオ（dotstudio、2025年3月27日）</a></p>

<!-- -->

---

<!-- _class: media-split current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## エンジニアじゃなくても、AIでアプリを作れる時代です

<div>
<h3>AIで色々作れますね</h3>
<ul>
<li>受付・順番待ちシステム</li>
<li>問診フォーム</li>
<li>院内の業務改善アプリ</li>
</ul>
<p>などなど（※医療業界に寄せた例）</p>
</div>

<div>
<img src="images/moiken-talk-photo.png" alt="もいけん学会の登壇風景" width="560">
<p class="t-note">先日もいけん学会で医療者向けに同様の話をしてきた<br>参考・引用URL：<a href="https://note.com/monochi/n/n6ed5fa91723a">第2回ものづくり医療研究会 開催レポート</a></p>
</div>

<!-- -->

---

<!-- _class: source-cards current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## 現場の困りごとから作っている例

<div class="gl-cards gl-cards--2">
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/d6a77accf72b.webp" alt="投稿で紹介された受付・呼出し画面"><strong class="t-body">院内LANで使う呼び出しシステム</strong><p class="t-sub">産院の院長がChatGPTに相談しながら作成。投稿では実際の呼出し画面を紹介しています。</p><small class="t-note"><a href="https://x.com/A_Mochizuki/status/2111079943400808872">産院のいんちょ / X / 2026年10月16日</a></small></article>
<article class="gl-source"><strong class="t-body">ホテルの問い合わせ対応AI</strong><p class="t-sub">福井のワークショップに参加したホテルのフロント担当者が、メールでの問い合わせ対応を効率化するため、miiboで回答ツールを制作。</p><small class="t-note"><a href="https://prtimes.jp/main/html/rd/p/000000034.000020328.html">dotstudio / PR TIMES / 2025年3月27日</a></small></article>
</div>

<!-- -->

---


<!-- _class: link-cards current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## サイバー攻撃や情報漏えいが続き、世の中も敏感に

<!-- card: https://www.watch.impress.co.jp/docs/news/2144279.html -->
<article class="gl-linkcard" data-card="https://www.watch.impress.co.jp/docs/news/2144279.html"><img src="images/cards/17db2682d23f.webp" alt=""><strong class="t-sub"><a href="https://www.watch.impress.co.jp/docs/news/2144279.html">タイムズカーの情報漏洩、免許証など本人確認書類流出は160万件</a></strong><small class="t-note gl-muted">Impress Watch / 2026-09-29</small></article>
<article class="gl-linkcard"><img src="images/monex-security-site.webp" alt="マネックス証券公式サイトの画面"><strong class="t-sub"><a href="https://newsdig.tbs.co.jp/articles/-/3086013">マネックス証券で不正アクセス被害　本人確認の画像データ1592件漏えいの可能性</a></strong><small class="t-note gl-muted">TBS NEWS DIG / 2026-11-14</small></article>

<!-- -->

---


## 作る人へのヤジも、情報漏えいへの不安もある

<!-- _class: text-image current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

![Xで寄せられた懸念（投稿者情報はモザイク）](images/x-replies-mosaicked.webp)

<!-- -->

---


## 背景を知らないまま、ヤジが飛んでくることも

<!-- _class: text-image current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

![投稿者情報をモザイクしたXの返信](images/x-heckle-mosaicked.webp)

<!-- -->

---


## とはいえ実はしっかり意識していればOKなケースは多い

<!-- _class: text-image current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

<p><img src="images/x-clinic-context.webp" alt="院内システム停止を受けて作った経緯を説明する投稿" height="440"></p>

<p align="center">作った背景や設計が考えられるようになれば過度に心配しなくても大丈夫。</p>

<!-- -->

---

<!-- _class: key-message current-topic accent -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## 今日のメッセージ

- セキュリティを意識して、もっと作って試そう。
- 作ったものと、**設計の工夫を発信しよう。**
- 経営者も、 **まず自分で試そう**。現場が試せる場をつくろう。

<!-- -->

---
<!-- _class: qr-prompt current-topic -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## 脱線: まずは意識アンケート

![アンケートフォームを開くQRコード](images/interim-survey-qr.webp)

※アンケートにご協力ください

<!-- -->


---


<!-- _class: agenda overview -->

## 今日の流れ

1. 現場で作れる時代に、情報漏えいをどう考えるか
2. 使う人・作る人ができる、渡す・集める・残す情報の見直し
3. 管理する人・経営者が整える、安全に試せる場
4. 生成AIを使うとき、どの情報をどこまでつなぐか
5. 作って試し、設計の工夫を共有して学び続ける

<!-- -->

---
<!-- _class: key-message current-topic stage -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し -->

## 前提

**もう、データは漏れる前提で考えましょう**

<p class="t-note gl-note-alert" align="center">※紙での補完が安心とかそういうぬるい時代ではないです。</p>

<!-- -->

---

<!-- _class: current-topic roomy-title -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し -->

## 作る人を中心に、3つの立場で考える

- 使う人 => 渡す情報を選ぶ
- 作る人 => 集める情報と保存先を考える
- 管理する人 => 安全に試せる場を作る

<!-- 作ってない人をおいていくわけではないけど作る人や作っていきたい人向けがメイン立場上-->

---

<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->

## 使う側: 必要以上に情報を渡さない

- 必要以上に情報を登録しない
  - 任意の項目は、必要なければ埋めない
- メール：エイリアス / 電話：IP電話
- 住所とかも正直に書く必要はあるか？


![入力前に立ち止まり、渡す情報を考えるイラスト](images/personal-info-hesitate-illustration.webp)

<!-- -->

---
<!-- _class: diagram current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->



![登録先ごとにメールアドレスを分ける](images/alias-email-flow.svg)

<!-- -->

---
<!-- _class: diagram current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->



![登録先Aで漏えいした場合](images/alias-email-flow-leaked.svg)

<!-- -->

---
<!-- _class: source-cards current-topic panel -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->

## 補足: エイリアスメールサービス

<div class="gl-cards gl-cards--3">
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/brave-email-alias.webp" alt="Braveメールエイリアスの設定画面"><strong class="t-body">Brave メールエイリアス</strong><p class="t-sub">別アドレスを作り、Braveアカウントのメールに転送。</p><small class="t-note"><a href="https://support.brave.app/hc/ja/articles/45530506862349-メールエイリアスの使い方">Brave公式ヘルプ</a></small></article>
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/1password-fastmail-masked-email.webp" alt="1PasswordからFastmailのMasked Emailを作る画面"><strong class="t-body">1Password + Fastmail</strong><p class="t-sub">登録先ごとのMasked Email。Fastmail連携が必要。</p><small class="t-note"><a href="https://support.1password.com/fastmail/">1Password公式ガイド</a></small></article>
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/apple-hide-my-email.webp" alt="Appleでサインイン時にメールを非公開にする画面"><strong class="t-body">Appleでサインイン</strong><p class="t-sub">対応サービスで「メールを非公開」を選び、専用アドレスに転送。</p><small class="t-note"><a href="https://support.apple.com/ja-jp/102379">Apple公式サポート</a></small></article>
</div>

<!-- -->

---
<!-- _class: key-message current-topic stage -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し -->

## ちなみに...

**業務用メールと個人利用メールをごっちゃにしてる人は論外です。今すぐ分けましょう。**

<p class="t-note">※業務用メールの復旧用などで個人メールはあり？</p>

<!-- -->


---

<!-- _class: media-split current-topic panel -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->

## 補足: 本名も電話番号もエイリアスで

- 電話番号：IP電話サービスを持っておこう
- 名前：イニシャルでよい場合は、そうしましょう

![JRE MALLの会員画面と、イニシャルで登録した会員情報のスクリーンショット](images/jre-mall-screenshots-paired.svg)

<!-- -->

---

<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 使う側編 -->

## 情報、もう一度聞かれていませんか？

- 病院の問診票：マイナ連携後も住所・生年月日
- ホテル受付：予約済みなのに、住所を再記入
- 「本当に必要？」と立ち止まる

![問診票を手書きする待合室と、ホテルのチェックイン風景](images/hospital-hotel-questionnaire-illustration.webp)

<!-- -->
---
<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

![病院の問診フォーム（施設名は画像内に表示なし）](images/hospital-form-required-fields.webp)

<!-- -->

## 作る側の話: その情報は必須かどうかを考える

- 必要のない情報を必須にしない
- 任意にして、使う人に判断を委ねる
- そもそも、もらわなくていい情報はないか


---
<!-- _class: source-cards current-topic panel -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 事例： 企業も、持つ情報を減らし始めている

<div class="gl-cards gl-cards--2">
<article class="gl-source"><img class="gl-source__screenshot gl-source__logo gl-source__logo-on-dark" src="images/cards/yudetaro-official-logo.png" alt="ゆで太郎の公式ロゴ"><strong class="t-body">ゆで太郎</strong><p class="t-sub">バースデークラブを終了。最後のクーポン発送後、会員情報を消去へ。</p><small class="t-note"><a href="https://yudetaro.jp/バースデークラブ終了のお知らせ/">ゆで太郎システム / 2026年10月28日</a></small></article>
<article class="gl-source"><img class="gl-source__screenshot gl-source__logo" src="images/cards/yakiniku-king-official-logo.svg" alt="焼肉きんぐの公式ロゴ"><strong class="t-body">焼肉きんぐ</strong><p class="t-sub">漏えい後、公式アプリで保持する個人情報を削減し、新システムへ移行へ。</p><small class="t-note"><a href="https://www.yakiniku-king.jp/news/6877">物語コーポレーション / 2026年10月20日</a></small></article>
</div>
<p class="gl-foot t-body">守るだけでなく、そもそも集めない選択。</p>
<small class="t-note">参考: <a href="https://morasaretter.suke.dev/articles/2026-11-companies-holding-less-data/">漏らされったー / 2026年11月9日</a></small>

<!-- -->

---
<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## フォームは、必要な項目だけにする

- 何十代か知りたい => 年代だけ
- どの地域か知りたい => 都道府県や市区町村まで
- 生年月日や住所全部は聞かない
- 持つ情報が減る => 守る情報も減る


![不要な項目を減らしたフォームのイラスト](images/minimal-form-illustration.webp)

<!-- -->

---
<!-- _class: current-topic roomy-title -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 画面に出す名前は、本名である必要がある？

- 表示する名前と、本人を確認するための情報を分ける
  - 例：社内のシフト表は「のびすけ」で、誰のシフトか分かる？
- 勤怠・給与の記録は、社員番号などで本人とひも付ける
<!-- -->

---
<!-- _class: current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->


<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 認証に必要な情報も、減らせるか考える

- 作る側も、そもそも情報を持たない
- （例）setlog
  - サービススタート時から認証は **パスキー** だけ
    - その後Apple ID認証も（エイリアスメール）
  - **メールアドレスもパスワードも集めない設計**

![setlogの登録画面。パスキーで登録する選択肢がある](images/setlog-passkey-screen.webp)

<p class="t-note"><a href="https://ichioshi.allabout.co.jp/articles/common/40155">イチオシ / 2026年8月12日</a></p>

<!-- -->

---
<!-- _class: panel current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 選択肢としてパスキーを覚えておこう

※パスキーをホテルのカードキーにたとえると

![スマホ認証を使うホテルカードキーのイメージ](images/passkey-hotel-card-key.webp)

<!-- -->
---
<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 保存する情報と期間を決めておく

- そもそも集めても、保存しない
- 期限を決めて消す
    - 病院の例：1年以上利用がなければ削除
- 便利だから、で残し続けない
    - 使う側は少し面倒だけど選ばせたら良い（オプトイン）

![保存期限を決めて不要な情報を整理するイラスト](images/data-retention-period-illustration.webp)

<!-- -->

---
<!-- _class: current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->



<!-- _class: media-split current-topic -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## データベースと閲覧権限を分ける

- データベースA：通院日・簡単な記録・支払い（受付も見る）
- データベースB：住所・生年月日（限られた管理者が見る）
- 誰にどの情報が必要？

![日々の記録と限られた人だけが見る情報を分けて保管するイラスト](images/db-access-separation-illustration.webp)

<!-- -->

---
<!-- _class: current-topic roomy-title -->
<!-- _footer: 2. 使う人・作る人ができる、渡す・集める・残す情報の見直し > 作る側編 -->

## 蛇足: 本人確認の情報は、伝え方も考えたい

- 僕の入院時の某病院例
  - 骨折の手術後、受付で名前と生年月日を口頭確認
  - 待合の人にも聞こえるかもしれない
  - 本人確認の必要性はあるが...

<!-- -->

---
<!-- _footer: 3. 管理する人・経営者が整える、安全に試せる場 > 管理者編 -->


<!-- _class: source-cards current-topic stage -->

## 情報管理は、システムの外にも続く

<div class="gl-cards gl-cards--2">
<article class="gl-source"><img class="gl-source__screenshot" src="images/missing-paper-records-illustration.webp" alt="紙の記録が所在不明になった事案のイメージ"><strong class="t-body">紙の記録が621人分、所在不明に</strong><p class="t-sub">静岡県立学校6校で生徒指導要録を紛失。外部流出は確認されていません。</p><small class="t-note"><a href="https://look.satv.co.jp/content_news/incident/99223">静岡朝日テレビ / 2026年9月29日</a></small></article>
<article class="gl-source"><img class="gl-source__screenshot" src="images/support-scam-illustration.webp" alt="サポート詐欺で個人PCが遠隔操作された事案のイメージ"><strong class="t-body">個人PCがサポート詐欺被害に</strong><p class="t-sub">看護師の個人PCが遠隔操作され、保存されていた患者情報1,365件が漏えいした可能性。</p><small class="t-note"><a href="https://internet.watch.impress.co.jp/docs/news/2114633.html">INTERNET Watch / 2026年6月5日</a></small></article>
</div>

<!-- -->

---
<!-- _class: media-split current-topic -->
<!-- _footer: 3. 管理する人・経営者が整える、安全に試せる場 > 管理者編 -->

## 情報もサービスも日々、変わっていく

- AIサービスの契約や設定
- アプリの機能や公開方法
- 新しい脆弱性や事故事例
  - 2週間前は対応が重なって疲弊していた...

![PHPに深刻な脆弱性2件を伝える記事のビジュアル](images/php2shell-vulnerability-card.webp)

<!-- -->

---
<!-- _class: current-topic roomy-title -->
<!-- _footer: 3. 管理する人・経営者が整える、安全に試せる場 > 管理者編 -->


## 管理する人は、安全に試せる場を作る

- 院内LANだけで使う業務アプリ
- 実データを使わない診断アプリ
- 本番システムや患者情報から分ける

<!-- -->

---
<!-- _class: media-split current-topic -->
<!-- _footer: 3. 管理する人・経営者が整える、安全に試せる場 > 管理者編 -->

## 安全に試す経験が、情報を扱う力を育てる

- データがどこに行くか確かめる
- 誰が使えるか考える
- 失敗や工夫を共有する


![使わせないのではなく砂場で試すことを見守る親子の対比](images/sandbox-learning-illustration.webp)

<!-- -->

---
<!-- _class: current-topic roomy-title -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 公開する前提で、置く情報を選ぶ

- ビルの入口の鍵が開いていたら？
  - 大事なものは部屋に置きっぱなしにしない
- 最近の自分の実装Webサイト
  - ソースコードをフル公開しながら作るように切り替えてみた
- 公開するコードに秘密や実データを置かない

<!-- -->

---
<!-- _class: current-topic roomy-title -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## ...的な話を経営者が判断できるか? が重要。

- ソフトウェアのバージョン
=> なぜ最新化してないのか理由説明できますか? 出来ないなら無条件で最新化するくらいが良いです。（少し前の話題だとChromeのインシデントとか危険）

- IPAが明記してる”中小企業の情報セキュリティ対策ガイドライン』の**原則1**”
=> **「情報セキュリティ対策は経営者のリーダーシップで進める」**

https://www.ipa.go.jp/security/guide/sme/ug65p90000019cbk-att/sme_guideline_v4.0.pdf#page=18

<!-- -->

---
<!-- _class: current-topic roomy-title stage -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 経営者が自ら触ってないのにセキュリティ管理とか厳しいです

- 現場の人が、安心して作って試せる場をつくろう。
=> **経営者がまず自分で試し**、現場も安心して試せる場をつくりましょう。

<!-- -->

---
<!-- _class: current-topic roomy-title ai-section -->
<!-- _footer: 4. 生成AIを使うとき、どの情報をどこまでつなぐか -->


## 生成AIの話題にも触れてみよう

- 生成AI学習されて怖い？ので使わない。
- 生成AIなんでも入れちゃう？これも怖い

=> これどっちも良くない。バランス大事。

<!-- -->

---
<!-- _class: diagram ai-section -->
<!-- _footer: [※20260224福井商工会議所 生成AI活用LTでの発表より引用](https://speakerdeck.com/n0bisuke2/20260224fu-jing-shang-gong-hui-yi-suo-sheng-cheng-aihuo-yong-lt-number-fcci-number-protoout?slide=25) -->

![OpenClawの流れからみる生成AI活用](images/openclaw-fukui-lt-cover.png)

---
<!-- _class: diagram ai-section -->
<!-- _footer: [※20260224福井商工会議所 生成AI活用LTでの発表より引用](https://speakerdeck.com/n0bisuke2/20260224fu-jing-shang-gong-hui-yi-suo-sheng-cheng-aihuo-yong-lt-number-fcci-number-protoout?slide=25) -->

![従来のAIエージェントとOpenClawの比較](images/openclaw-fukui-lt-comparison.png)

---
<!-- _class: current-topic roomy-title ai-section -->
<!-- _footer: 4. 生成AIを使うとき、どの情報をどこまでつなぐか -->

## OpenClawやMuse

- パソコンができること全て出来るようになってます。
- なにそれ怖い？

=> PCを丸っと隔離して動かすをみんなやってます。
=> NVIDIAもそういう環境を出している。便利なものを安全に使う仕組み。
=> 自分のPCを丸っと操作されるのは現状あまりオススメできない

<!-- -->

---
<!-- _class: current-topic roomy-title ai-section -->
<!-- _footer: 4. 生成AIを使うとき、どの情報をどこまでつなぐか -->

## 各社の規約と利用

- 個人 or 法人は分けて考えよう
    - 個人利用では、学習への利用をオプトアウトできるか確認
    - モノによってはAPI経由のデータは学習に使わない等も
    - プランは意識する（ChatGPTならBuz or Plus）
- 学習への利用と、履歴やログの保存は別々に確認
- どこの会社に信頼を置くか
    - 情報は渡しすぎない。でも渡してるなら一緒
    - 会社でGoogle Workspaceを使うと決めてるなら、まずその環境のGeminiは使っているか？

=> 「学習に使われるか」「何が残るか」「どこまで情報を渡しているか」</b>を各自で調る。
=> 規約や設定は割と変わるので定期的な調査は必須

<small class="t-note">参考：<a href="https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance">OpenAIのデータ利用方針</a> ／ <a href="https://developers.openai.com/api/docs/guides/your-data">OpenAI APIのデータ保存</a> ／ <a href="https://support.google.com/drive/answer/14615114?hl=en-UK">Geminiのデータ保護</a></small>

<!-- -->


---
<!-- _class: current-topic roomy-title ai-section -->
<!-- _footer: 4. 生成AIを使うとき、どの情報をどこまでつなぐか -->

## 無料で試せるので使おう

- 個人だとMuseが最近オススメ
    - 業務とは切り離して利用
    - 生成AI学習されて怖い？よりです。 

- 個人でも渡さない情報などを意識
    - muse決済、メアド、アカウント分けなど勉強になる
    
<!-- -->

---

<!-- _class: media-split current-topic -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 生成AIも、公開前提で作ると勉強になる

- 誰が（どんな権限の人）がアクセスするのか
- プロンプトインジェクションの対策は出来ているか
    - （意訳: 生成AIを騙す攻撃方法）
- 保存先や中の仕組みの解像度
    - 「生成AIって200色あんねん。。。」

![登壇して作ったものと設計の工夫を発信するイラスト](images/share-design-illustration.webp)

<!-- -->

---

<!-- _class: media-split current-topic panel -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 番宣: 作って学ぶ場をトライアルで

- Difyというツールを使ってQA Botを実際に作ってみる
- 社内で使えるものを持ち帰れる
- 情報アップデート激しいのでコミュニティ的に情報共有の場にも

![Difyでつくる社内問い合わせAI 全2回トライアルのチラシ](images/dify-trial-workshop-flyer.png)

<!-- -->

---
<!-- _class: media-split current-topic -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 重要: 作ったものと、設計の工夫を発信しよう

- 何を作り、何を試して設計したか
  - 集めない情報を決める
  - 必要な期限が来たら消す
  - データや権限を分ける
- 工夫も含めて発表しましょう

![登壇して作ったものと設計の工夫を発信するイラスト](images/share-design-illustration.webp)

<!-- -->


---



<!-- _class: key-message current-topic accent -->
<!-- _footer: 1. 現場で作れる時代に、情報漏えいをどう考えるか -->

## 今日のメッセージ（再掲）

- セキュリティを意識して、もっと作って試そう。
- 作ったものと、**設計の工夫を発信しよう。**
- 経営者も、 **まず自分で試そう**。現場が試せる場をつくろう。

<!-- -->



---

<!-- _class: summary current-topic -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## まとめ

- どんどん作れるようになってきた
- データは漏れる前提くらいで考えておく
  - 集めない（渡さない）
  - 保存しない
  - 保存場所と権限を分ける
- 各種意識
  - 作る側・使う側・管理者側、それぞれ考えましょう
- 教育大事
  - 自分で作って公開して学んで行こう

---
<!-- _class: source-cards current-topic panel -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## 番宣: もいせん・プロトアウトに来ましょう

<div class="gl-cards gl-cards--2">
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/moicen-site-screenshot.webp" alt="ものづくり医療センター もいせん公式サイト"><strong class="t-body">ものづくり医療センター「もいせん」</strong><p class="t-sub">医療者が現場の課題を自分で解決するための学びの場。</p><small class="t-note"><a href="https://moicen-forest.studio.site/">公式サイト</a></small></article>
<article class="gl-source"><img class="gl-source__screenshot" src="images/cards/protoout-site-screenshot.webp" alt="プロトアウトスタジオ公式サイト"><strong class="t-body">プロトアウトスタジオ</strong><p class="t-sub">作って、外に出して、反応を得ながら学ぶ。</p><small class="t-note"><a href="https://protoout.studio/">公式サイト</a></small></article>
</div>
<p class="gl-foot t-body">学びながら、最新事例にも触れましょう。</p>

<!-- -->

---
<!-- _class: closing-promo current-topic -->
<!-- _footer: 5. 作って試し、設計の工夫を共有して学び続ける -->

## ご清聴、ありがとうございました

<div class="gl-closing-promo">
<div class="gl-promo-feature">
<h3>最新事例は「漏らされったー」で</h3>
<a href="https://morasaretter.suke.dev/"><img src="images/morasaretter-og.webp" alt="漏らされったーの最新事例画面"></a>
<p>情報漏えいの事例を追いかける / <a href="https://morasaretter.suke.dev/">morasaretter.suke.dev</a></p>
</div>
<div class="gl-promo-contact">
<p class="t-body">フォロー・感想はこちら</p>
<p class="gl-promo-x"><strong class="t-sub">Xでフォロー</strong><a class="t-body" href="https://x.com/n0bisuke">@n0bisuke</a></p>

アンケートお願いします！
https://forms.gle/FrVCuc7XjXRC4vQq9
感想・ご質問はこちら</figcaption></figure>
</div>
</div>

<!-- -->
