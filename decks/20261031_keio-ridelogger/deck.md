---
marp: true
theme: iotlt
title: 京王ライナーで電波を測ってみた
date: 2026-10-31
event: IoTLT vol.140 @京王ライナー
eventUrl: https://iotlt.connpass.com/event/410319/
published: false
---

<!-- _class: title -->

# 京王ライナーで電波を測ってみた

<div class="lt-slot lt-label">写真: 京王ライナー車内または走行中の様子（公開できる写真は未確認）</div>

<div class="lt-author">
  <img class="lt-avatar" src="../../design-system/project/assets/Logos/nobisuke-avatar.jpg" alt="">
  <p class="lt-caption">菅原のびすけ</p>
  <p class="lt-caption">@n0bisuke</p>
</div>
<p class="lt-tagline lt-tag">20261031 #IoTLT vol.140</p>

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
  <p><b>- <span class="lt-strong">IoTLT</span>（国内最大のIoTコミュニティ）主催</b></p>
  <p><b>- Developers Summit 2025 ベストスピーカー1位</b></p>
  <p><b>- LINE API Expert / Microsoft MVP / IBM Champion</b></p>
  <p class="lt-strong">- 最近は京王ライナーで電波を測ってます</p>
</div>

---

<!-- _class: statement -->

今日は京王ライナーの中でIoT LTです

<!-- 2026年10月31日のIoTLT vol.140は、京王ライナーを会場にしたイベントでした。イベントページには、新宿から高尾山口へ向かう行程が掲載されています。 -->

---

<!-- _class: statement -->

移動中って、電波どうなってるんだろう？

<!-- 京王ライナーに乗って移動するので、走行中の位置や速度と、携帯網の状態を記録してみることにしました。 -->

---

<!-- _class: split -->

# GPSと携帯網の情報をAndroidに集める

- GPSで位置と速度
- Androidで在圏セルと電波品質
- 同じ時刻の記録にして、あとで重ねて見る

![](images/cell-observation.png)

<!-- 出典: https://github.com/n0bisuke/KeioRideLogger/blob/main/docs/lt/illustrations/experiment-overview/01-cell-observation.png -->

---

<!-- _class: long -->

# ざっくり構成はこう

<div class="lt-diagram">
  <div class="lt-node">
    <p class="lt-body"><b>基地局 + GPS衛星</b></p>
    <div class="lt-box">
      <p class="lt-caption">LTEなどのセル情報</p>
      <p class="lt-caption">位置・速度</p>
    </div>
  </div>
  <div class="lt-arrow"><p class="lt-caption">記録</p></div>
  <div class="lt-node">
    <p class="lt-body"><b>Androidアプリ</b></p>
    <div class="lt-box">
      <p class="lt-caption">CSVに保存</p>
    </div>
  </div>
  <div class="lt-arrow"><p class="lt-caption">BLE</p></div>
  <div class="lt-node">
    <p class="lt-body"><b>Webダッシュボード</b></p>
    <div class="lt-box">
      <p class="lt-caption">ライブ表示</p>
    </div>
  </div>
</div>

<!-- GPS衛星からの位置・速度と、携帯網から取得できるセル情報をAndroidアプリで記録します。ライブ表示のときはBLEでWeb画面へ送り、CSVでも保存します。 -->

---

<!-- _class: long small -->

# 携帯網の情報はAndroidのTelephony APIで取る

- `requestCellInfoUpdate()` でセル情報を更新
- `getAllCellInfo()` で取得できるセル情報を読む
- `registerTelephonyCallback()` で更新通知を受け取る
- 取得した情報は `CellInfo` として返ってくる

<!-- `TelephonyManager`はAndroidの携帯網サービスへアクセスする窓口になるクラスです。実際に呼び出すのは`requestCellInfoUpdate()`や`registerTelephonyCallback()`などのAPIです。`CellInfo`はAPIの名前ではなく、取得したセル情報のデータ型です。 -->

---

<!-- _class: long lines -->

# 「基地局が切り替わった」はアプリ側で見つける

いまの在圏セルを記録

前回の在圏セルと比較

識別情報が変わった => `cell_change`

<!-- Android APIから切り替え通知がそのまま来るのではなく、アプリが在圏セル情報を前回分と比較して変化を記録します。 -->

---

<!-- _class: long lines -->

# 15年ぶりのAndroid開発はコンテナの中で進めた

Android Studioはホストに入れず

Kotlin開発から実機ビルドまでコンテナ内で

<!-- Androidアプリ開発は15年ぶりくらいでした。コンテナを作り、Android StudioなどのIDEをホストに入れずにKotlin開発と実機ビルドを進めました。 -->

---

<!-- _class: split -->

# GPSと端末センサーも同じ時刻で記録する

- GPSの位置と速度
- 加速度と気圧
- セルや電波の記録と時刻を合わせる

![](images/motion-pressure.png)

<!-- セル情報にGPSと端末センサーも加えました。加速度は端末の向きや重力を含み、気圧は標高そのものではありません。出典: https://github.com/n0bisuke/KeioRideLogger/blob/main/docs/lt/illustrations/experiment-overview/04-motion-pressure.png -->

---

<!-- _class: statement -->

ログはAndroidの中にCSVで残す

<!-- 通信状態にかかわらず記録を残せるよう、端末内にもCSVを保存します。 -->

---

<!-- _class: statement -->

Web画面にもリアルタイムで見せたい

<!-- 記録したデータをブラウザのWebダッシュボードでもライブ表示できるようにしました。 -->

---

<!-- _class: long lines -->

# USBケーブルは抜けたり断線したりしそう

Android => USBケーブル => PC

走行中にケーブルが抜けるのは怖い

---

<!-- _class: lines -->

# トンネルや山でインターネットを通すのも不安

Android => 携帯回線 => Webサーバー

電波が不安定な区間でライブ表示できる？

---

<!-- _class: statement -->

AndroidとブラウザをBLEで直接つなぐ

<!-- USBケーブルの接続と携帯回線の状態に頼らずライブ表示するため、AndroidとWeb画面をBLEでつなぐ構成にしました。 -->

---

<!-- _class: long -->

# ライブ表示のデータはインターネットを通さない

<div class="lt-flow lt-body-sm">
  <p>Androidアプリ</p>
  <p class="lt-flow-note">BLE</p>
  <p><b>Web Bluetooth</b></p>
  <p class="lt-flow-note">ブラウザで受信</p>
  <p>Webダッシュボード</p>
</div>

<!-- ライブ表示ではAndroidアプリからBLEでブラウザへデータを直接送ります。測定データを携帯回線や中継サーバーに送らずに表示します。 -->

---

<!-- _class: split -->

# 地下区間ではGPSが取れず、最初は焦った

- 新宿を出てしばらくは地下
- 明大前あたりで地上に出るとGPSが動き始めた
- そこから位置をリアルタイムで見られた

![](images/tunnel-before-after.png)

<!-- 乗車したとき、最初の地下区間でGPSが取れず焦りました。明大前あたりで地上に出るとGPSが有効になり、リアルタイム計測が始まりました。図はトンネル前後の計測イメージで、当日の路線位置を示したものではありません。出典: https://github.com/n0bisuke/KeioRideLogger/blob/main/docs/lt/illustrations/experiment-overview/02-tunnel-before-after.png -->

---

<!-- _class: long lines -->

# 今回の記録では、トンネル出口付近にセル変化候補が出た

思ったより多く記録された

トンネル内では `cell_change` が記録されず

出口付近でまた記録された

<!-- 今回の端末で記録した結果です。cell_changeがなかったことだけから、トンネル内でハンドオーバーがなかったとは言えません。APIの更新間隔や端末条件で見えない変化もあります。 -->

---

<!-- _class: split -->

# CSVに残せば、あとから時間を合わせて見られる

- ライブ表示とは別に端末内へ保存
- 位置・速度・電波の値を時刻で照合
- 公開資料のCSV表示例は歩行ログ

![](images/speed-radio-quality.png)

<!-- 公開資料のCSVビューア例は秋葉原周辺の歩行計測CSVで、京王ライナーの乗車ログではありません。列車の実測結果としては見せません。図は速度と電波品質を同じ時刻軸で見るイメージです。出典: https://github.com/n0bisuke/KeioRideLogger/blob/main/docs/lt/illustrations/experiment-overview/03-speed-radio-quality.png -->

---

# ブラウザ側にライブ表示の受け皿を作った

- AndroidからBLEで受信
- GPS・セル・通信のカード表示を実機で確認
- 軌跡やグラフの連携はまだ未確認

<div class="lt-slot lt-label">スクショ: 個人情報を隠したライブ受信画面</div>

> 参考: https://n0bisuke.github.io/KeioRideLogger/slide/?n=1

<!-- 実機からブラウザへのBLE受信とGPS・セル・通信カードの表示は確認済みです。軌跡・グラフとの連携と切断試験は未確認です。公開できるスクリーンショットは、GPS座標・Cell ID・時刻を隠してから差し込みます。 -->

---

# 速度に合わせてムッちゃんが乗る

- 高尾山のキャラクター「ムッちゃん」
- 京王電鉄の「けい太」と「しん太」
- 速度が上がると、ムッちゃんがけい太・しん太に乗る

![](images/glider-speed-sprite-sheet.png)

<!-- ムササビの表示は、高尾山のキャラクター「ムッちゃん」と、京王電鉄の「けい太」「しん太」の車両デザインをモチーフにしたオリジナルのスプライトです。左上から停止、歩行、走行、自転車、車、高速飛行、けい太風車両、しんご風車両の8段階。公式キャラクター画像の貼り合わせではありません。出典: https://github.com/n0bisuke/KeioRideLogger/blob/main/web/csv-visualizer/assets/glider_speed_sheet.png -->

---

<!-- _class: statement -->

GPSの速度が時速100kmを超えた区間もあった

<!-- 実際の計測で、特定の区間はGPSの速度表示が時速100kmを超えました。その速度帯でもキャラクター表示が切り替わりました。 -->

---

<!-- _class: small -->

# まとめ

- 京王ライナーで、GPSと携帯網の情報をAndroidに記録
- 在圏セルの変化と位置・速度を合わせて見る
- ライブ表示はBLE + Web Bluetoothでブラウザへ
- ログはCSVでも残して、あとから確認
- **時速100km超の区間もキャラクターで見られた**
- 次はWi-Fiスキャンや、みんなのログで旅マップ

<!-- AndroidアプリでGPS・携帯網・センサーを記録しました。セル変更候補は観測値として扱い、列車の公式速度とは分けます。次はWi-Fiスキャンや、みんなのログで旅マップを作る構想があります。 -->
