// かぜ・感染症よぼうの問題を作る（ブラウザと node の両方で使う）。
// 中身は、厚生労働省の資料と学校保健安全法施行規則（下の SRC）で確かめたことだけ（2026-11-17 に読んだ）。
// 扱うのは、かぜ・インフルエンザなど呼吸器の感染症を、うつさない・うつらないためのふだんの行動だけ。食べ物の扱い（食中毒よぼう）・
// 病気の治し方・薬・予防接種をすすめる・すすめないの判断は扱わない。場面・人はすべて架空。人の性別の役割を決めつけない（「家族」「家の人」と書く）。
// 1問は、場面を見て、行動のどれがいちばん大事かを選ぶ。正解したら2段目「なんのため？」を選ぶ。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    ari: ["厚生労働省「今冬の急性呼吸器感染症（ARI）総合対策」", "https://www.mhlw.go.jp/stf/index2025.html"],
    tool: ["厚生労働省「結核・呼吸器感染症」啓発資料", "https://www.mhlw.go.jp/content/001556413.pdf"],
    seki: ["厚生労働省「咳エチケット」", "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000187997.html"],
    qa: ["厚生労働省「インフルエンザQ&A」", "https://www.mhlw.go.jp/bunya/kenkou/kekkaku-kansenshou01/qa.html"],
    kanki: ["厚生労働省「換気の悪い密閉空間を改善するための換気の方法」", "https://www.mhlw.go.jp/content/10900000/000618969.pdf"],
    law: ["e-Gov法令検索「学校保健安全法施行規則」第19条", "https://laws.e-gov.go.jp/law/333M50000080018"],
  };

  // 選び肢になる9つの行動（厚生労働省の資料の言葉を短くしたもの）
  const ACTS = [
    "外から帰ったら、石けんと流水で手を洗う",
    "食事の前や、料理の前後に手を洗う",
    "せき・くしゃみは、ティッシュや腕の内側で口と鼻をおおう",
    "使ったティッシュはすぐ捨て、手で受けたら手を洗う",
    "混んだ場所などでは、マスクを鼻からあごまでつける",
    "窓を開けて、空気を入れかえる",
    "加湿器などで、湿度を50〜60%にする",
    "具合が悪いときは、無理に学校や仕事に行かない",
    "よく休み、栄養をとる",
  ];

  // 2段目「なんのため？」の4つの分け方
  const GROUPS = {
    te: { name: "手から入れない", sub: "手洗い（帰ったとき・食べる前・料理の前後）" },
    shibuki: { name: "しぶきを広げない", sub: "咳エチケット・マスク" },
    kuuki: { name: "部屋の空気をととのえる", sub: "換気・湿度" },
    karada: { name: "休んで体を守る", sub: "具合が悪いときは休む・休養と栄養" },
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = ["ある日の一場面", "友だちとの会話", "保健だより", "家族の会話"];

  // どの行動がいちばん大事かを当てる問題。ans：答え（ACTS の番号）、sit：場面の言い方、near：まぎらわしいので選び肢に入れない行動
  // やさしいは選び肢3つ、ふつう・むずかしいは4つ
  function act(ans, sit, near = []) {
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), mi = ri(R, 0, MEDIA.length - 1);
      const a = ACTS[ans], others = ACTS.filter((o, i) => i !== ans && !near.includes(i)), n = lv === 0 ? 2 : 3, ds = pickN(R, others, n);
      const q = sit[si] + "　いちばん大事なのは？";
      return { type: "act", media: MEDIA[mi], q, opts: shuffle(R, [a, ...ds]), ans: a, rev: false, v: `${si}:${mi}` };
    };
  }

  const KINDS = [
    // ---- やさしい ----
    { id: "kaeri", lv: 0, grp: "te", ans: 0, name: "帰ったとき", src: ["tool", "qa"],
      look: "外から帰ってきて、手を洗っていません。",
      key: "外から帰ったら、まず石けんと流水で手を洗います。",
      why: "手洗いは感染対策の基本です。外から帰ったときは、流水と石けんで手を洗います（厚労省の啓発資料・インフルエンザQ&A）。",
      make: act(0, ["公園から帰ってきて、そのまま部屋で遊び始めた。", "買い物から帰って、手を洗わずにソファに座った。", "電車で出かけて帰ってきた。手はまだ洗っていない。"], [1, 3]) },
    { id: "shokuzen", lv: 0, grp: "te", ans: 1, name: "食べる前", src: ["tool"],
      look: "これから食事なのに、手を洗っていません。",
      key: "食事の前は、手を洗うタイミングの1つです。",
      why: "手洗いのタイミングは、帰ったとき・料理の前後・食事の前です（厚労省の啓発資料）。",
      make: act(1, ["給食の前に、手を洗わないで席に着いた。", "家族でおやつを食べる前に、だれも手を洗っていない。", "お弁当を広げたが、手はまだ洗っていない。"], [0, 3]) },
    { id: "masknai", lv: 0, grp: "shibuki", ans: 2, name: "マスクがないとき", src: ["seki", "ari"],
      look: "マスクがないのに、せきが出そうです。",
      key: "マスクがなければ、ティッシュや腕の内側で口と鼻をおおいます。",
      why: "マスクがないときは、ティッシュ・ハンカチや袖、腕の内側で口と鼻をおおいます（厚労省 咳エチケット）。",
      make: act(2, ["マスクを持っていないのに、教室でせきが出そうだ。", "電車の中で、くしゃみが出そうになった。マスクはない。", "図書館で、急にせきが出そうになった。"], [3, 4]) },
    { id: "tissue", lv: 0, grp: "shibuki", ans: 3, name: "使ったティッシュ", src: ["ari", "seki"],
      look: "鼻をかんだティッシュが、置きっぱなしです。",
      key: "鼻水やたんのついたティッシュは、すぐにごみ箱へ捨てます。",
      why: "鼻水・たんなどのついたティッシュは、すぐにごみ箱に捨てます（厚労省 ARI総合対策・咳エチケット）。",
      make: act(3, ["鼻をかんだティッシュを、机の上に置いたままにしている。", "せきで使ったティッシュを、ポケットに入れっぱなしだ。", "使ったティッシュを、テーブルの上に積み重ねている。"], [2, 0, 1]) },
    { id: "konzatsu", lv: 0, grp: "shibuki", ans: 4, name: "混んだ場所", src: ["ari"],
      look: "人でいっぱいの場所へ出かけます。",
      key: "混んだ場所に行くときなどは、マスクがすすめられています。",
      why: "混雑した場所に行くときなどは、マスクの着用がすすめられています（厚労省 ARI総合対策）。",
      make: act(4, ["人でこみ合うイベント会場に出かける。", "とても混んだ電車に乗って、遠くへ出かける。", "人がぎっしり集まる会場で、長い時間すごす。"], [2]) },
    { id: "mado", lv: 0, grp: "kuuki", ans: 5, name: "閉めきった部屋", src: ["tool", "kanki"],
      look: "人がいる部屋の窓が、ずっと閉まっています。",
      key: "換気は、感染対策の基本の1つです。",
      why: "換気・手洗い・手指の消毒が感染対策の基本です。窓を開けて空気を入れかえます（厚労省の啓発資料・換気の方法）。",
      make: act(5, ["教室の窓を、朝から一度も開けていない。", "人が集まった部屋で、何時間も窓もドアも閉めたまま。", "家族みんなで過ごす部屋の窓を、一日じゅう閉めている。"], [6]) },
    { id: "kanso", lv: 0, grp: "kuuki", ans: 6, name: "乾いた部屋", src: ["qa"],
      look: "冬の部屋が、からからに乾いています。",
      key: "乾燥しやすい冬は、湿度を50〜60%に保ちます。",
      why: "乾燥しやすい冬は、加湿器などで湿度を50〜60%に保ちます（厚労省 インフルエンザQ&A）。",
      make: act(6, ["冬の部屋の湿度計が、30%を指している。", "暖房をつけた部屋で、のどがからからに乾く。", "加湿器があるのに、冬じゅう使っていない。"], [5]) },
    { id: "netsu", lv: 0, grp: "karada", ans: 7, name: "熱があるのに", src: ["qa"],
      look: "熱とせきがあるのに、出かけようとしています。",
      key: "具合が悪いときは、無理に学校や職場へ行きません。",
      why: "具合が悪いときは、安静にして休み、無理に学校や職場などに行かないようにします（厚労省 インフルエンザQ&A）。",
      make: act(7, ["熱とせきがあるのに、学校に行こうとしている。", "体がだるく熱っぽいが、無理して仕事に行こうとしている。", "のどが痛くて熱があるのに、遊びに出かけようとしている。"], [8]) },
    { id: "nebusoku", lv: 0, grp: "karada", ans: 8, name: "寝不足", src: ["qa"],
      look: "毎日、夜おそくまで起きていて、ねむそうです。",
      key: "ふだんから、よく休み、栄養をとっておきます。",
      why: "十分な休養とバランスのとれた栄養をとることが、予防の1つです（厚労省 インフルエンザQ&A）。",
      make: act(8, ["夜おそくまで動画を見ていて、毎日ねむい。", "テスト前で、ほとんど寝ないで勉強を続けている。", "いそがしくて、何日もよく眠れていない。"], [7]) },
    // ---- ふつう ----
    { id: "sekken", lv: 1, grp: "te", ans: 0, name: "水だけの手洗い", src: ["qa"],
      look: "手を洗うとき、水でぬらすだけです。",
      key: "手洗いは、流水と石けんで洗います。",
      why: "外出後の手洗いは、流水と石けんで行います。アルコールの消毒液も効果があります（厚労省 インフルエンザQ&A）。",
      make: act(0, ["外から帰って、水で手をさっとぬらしただけで終えた。", "帰ってきて、石けんを使わずに手を水で流しただけ。", "帰宅後、指先だけ水につけて手洗いを終わりにした。"], [1, 3]) },
    { id: "ryori", lv: 1, grp: "te", ans: 1, name: "料理の前後", src: ["tool"],
      look: "これから料理を作ります。",
      key: "料理の前後も、手を洗うタイミングです。",
      why: "手洗いのタイミングは、帰ったとき・料理の前後・食事の前です（厚労省の啓発資料）。",
      make: act(1, ["家族の夕ごはんを作り始める前に、手を洗っていない。", "料理を作り終えて、手を洗わずに次の家事を始めた。", "みんなで料理を作ることになった。まだだれも手を洗っていない。"], [0, 3]) },
    { id: "oowazu", lv: 1, grp: "shibuki", ans: 2, name: "おおわないせき", src: ["seki"],
      look: "人のいる方を向いて、せきをしています。",
      key: "何もしないでせきをすると、しぶきが飛びます。",
      why: "何もせずにせきやくしゃみをすると、しぶきが2mほど飛びます。ティッシュや袖で口と鼻をおおいます（厚労省 咳エチケット）。",
      make: act(2, ["友だちの方を向いたまま、口をおおわずにせきをしている。", "人のいる方へ顔を向けて、くしゃみをしている。", "話しながら、何もしないでせきをくり返している。"], [3, 4]) },
    { id: "tenohira", lv: 1, grp: "shibuki", ans: 3, name: "手で受けたくしゃみ", src: ["ari", "seki"],
      look: "くしゃみを、手のひらで受けました。",
      key: "手で受けたら、すぐに手を洗います。",
      why: "せきやくしゃみを手のひらで受けたら、すぐに手を洗います。その手でさわった物にもウイルスがつきます（厚労省 ARI総合対策・咳エチケット）。",
      make: act(3, ["くしゃみを手のひらで受けた。そのまま本をめくろうとしている。", "せきを手でおさえたあと、その手で友だちと手をつなごうとしている。", "手で受けたくしゃみのあと、そのままみんなのおかしの袋に手を入れた。"], [0, 1, 2]) },
    { id: "omimai", lv: 1, grp: "shibuki", ans: 4, name: "重い病気の人と会う", src: ["ari"],
      look: "重い病気になりやすい人と会います。",
      key: "重症化しやすい人と会うときは、マスクがすすめられています。",
      why: "重症化リスクの高い人と会うとき・病院に行くときなどは、マスクの着用がすすめられています（厚労省 ARI総合対策）。",
      make: act(4, ["入院している家族のお見舞いに、病院へ行く。", "重い病気のある家族の部屋に入る。", "高齢の家族が住む家に、遊びに行く。"], [2]) },
    { id: "futahoukou", lv: 1, grp: "kuuki", ans: 5, name: "風の通り道", src: ["kanki"],
      look: "窓を1か所だけ、少し開けています。",
      key: "2つの方向の壁の窓を開けると、空気が通ります。",
      why: "換気は、2つの方向の壁の窓を開けて行います。窓が1つしかないときは、ドアも開けます（厚労省 換気の方法）。",
      make: act(5, ["窓が2つある部屋で、片方の窓だけを少し開けている。", "教室の窓を1か所だけ開けて、反対側は閉めたまま。", "窓が1つの部屋で、窓だけ開けてドアを閉めきっている。"], [6]) },
    { id: "kashitsuki", lv: 1, grp: "kuuki", ans: 6, name: "加湿器", src: ["qa"],
      look: "冬の教室が、とても乾燥しています。",
      key: "湿度の目安は50〜60%です。",
      why: "乾燥しやすい室内では、加湿器などで適切な湿度（50〜60%）を保ちます（厚労省 インフルエンザQ&A）。",
      make: act(6, ["冬の教室で、湿度計が20%台を指している。", "暖房の効いた部屋で、肌も唇もかさかさになる。", "冬の寝る部屋が、朝になるとのどが痛くなるほど乾いている。"], [5]) },
    { id: "meiwaku", lv: 1, grp: "karada", ans: 7, name: "休むと悪い？", src: ["qa"],
      look: "「休むと悪いから」と、具合が悪いのに出かけます。",
      key: "具合が悪いときは、無理に学校や仕事に行かず休みます。",
      why: "具合が悪いときは、無理に学校や職場などに行かないようにします（厚労省 インフルエンザQ&A）。",
      make: act(7, ["熱があるのに「休むと悪いから」と、部活に行こうとしている。", "せきと熱が出ているが、大事な会議だからと出かけようとしている。", "熱っぽいのに、委員会の仕事があるからと登校しようとしている。"], [8, 4]) },
    { id: "asagohan", lv: 1, grp: "karada", ans: 8, name: "食事をぬく", src: ["qa"],
      look: "食事をぬいて、つかれたまま過ごしています。",
      key: "ふだんから、十分な休養と栄養をとります。",
      why: "十分な休養とバランスのとれた栄養をとることが、予防の1つです（厚労省 インフルエンザQ&A）。",
      make: act(8, ["朝ごはんをぬいて、つかれたまま学校へ行く日が続いている。", "いそがしくて、毎日おかしだけで食事をすませている。", "夜ふかしをして、朝ごはんも食べずに出かける。"], [7]) },
    // ---- むずかしい ----
    { id: "shusseki", lv: 2, grp: "karada", ans: 7, name: "出席停止の期間", src: ["law"],
      look: "インフルエンザで熱が下がった次の日、登校しようとしています。",
      key: "インフルエンザは、発症後5日、かつ熱が下がって2日たつまで休みます。",
      why: "学校は、インフルエンザなら発症した後5日を経過し、かつ解熱した後2日（幼児は3日）を経過するまで出席停止です（学校保健安全法施行規則）。",
      make: act(7, ["インフルエンザで、熱が下がった次の日に登校しようとしている。", "インフルエンザになって3日目。熱が下がったので、学校に行こうとしている。", "インフルエンザの熱が昨日下がった。今日から学校に行くつもりだ。"], [8, 4]) },
    { id: "genetsu", lv: 2, grp: "karada", ans: 7, name: "熱が下がっても", src: ["qa"],
      look: "熱が下がったので、すぐ人の多い所へ出かけます。",
      key: "熱が下がっても、ウイルスを出していることがあります。",
      why: "インフルエンザは発症の前日から発症後3〜7日ほどウイルスを出し、熱が下がっても出すことがあります（厚労省 インフルエンザQ&A）。",
      make: act(7, ["インフルエンザの熱が下がったので、すぐに人の多い店へ行こうとしている。", "インフルエンザで2日休み、熱が下がったので遊びの約束を入れた。", "熱が下がったばかりなのに、混んだ会場のイベントに出かけようとしている。"], [8, 4]) },
    { id: "sanjuppun", lv: 2, grp: "kuuki", ans: 5, name: "換気の回数", src: ["kanki"],
      look: "窓を開けるのは、朝に1回だけです。",
      key: "30分に1回以上、数分間、窓を全開にします。",
      why: "窓での換気は、1時間に2回以上（30分に1回以上）、数分間、窓を全開にします（厚労省 換気の方法）。",
      make: act(5, ["人が集まる部屋で、窓を開けるのは朝の1回だけだ。", "教室で、昼休みに一度窓を開けたら、あとは放課後まで閉めている。", "会議の部屋で、3時間ずっと窓を閉めたままにしている。"], [6]) },
    { id: "doaake", lv: 2, grp: "kuuki", ans: 5, name: "窓が1つの部屋", src: ["kanki"],
      look: "窓が1つしかない部屋で、空気がこもっています。",
      key: "窓が1つしかないときは、ドアも開けて空気の通り道を作ります。",
      why: "窓が1つしかない部屋では、ドアも開けると空気が通ります（厚労省 換気の方法）。",
      make: act(5, ["窓が1つしかない部屋に、何人も集まって話している。", "窓が1つの小さな部屋で、ドアを閉めきって勉強会をしている。", "窓が1か所しかない部屋で、空気がよどんでいる。"], [6]) },
    { id: "nimeter", lv: 2, grp: "shibuki", ans: 2, name: "少しはなれていれば？", src: ["seki"],
      look: "少しはなれていれば、口をおおわなくてもよい？",
      key: "何もしないせきのしぶきは、2mほど飛びます。",
      why: "何もせずにせき・くしゃみをすると、しぶきは2mほど飛びます。ティッシュや袖で口と鼻をおおいます（厚労省 咳エチケット）。",
      make: act(2, ["1mはなれているから大丈夫と、口をおおわずにせきをしている。", "少しはなれた席だからと、何もせずにくしゃみをした。", "人と向かい合って、はなれているからとせきをそのままにしている。"], [3, 4]) },
    { id: "agomask", lv: 2, grp: "shibuki", ans: 4, name: "あごマスク", src: ["seki", "ari"],
      look: "マスクを、あごの下にずらしています。",
      key: "マスクは、鼻からあごまで、すき間なくつけます。",
      why: "マスクは鼻からあごまでをおおい、すき間がないようにつけます。不織布のマスクがすすめられています（厚労省 咳エチケット・ARI総合対策）。",
      make: act(4, ["混んだ電車で、マスクをあごの下にずらしたまま乗っている。", "病院の待合室で、マスクから鼻を出して座っている。", "人の多い会場で、マスクをひじにかけたまま話している。"], [2]) },
    { id: "doorknob", lv: 2, grp: "shibuki", ans: 3, name: "ドアノブ", src: ["seki", "ari"],
      look: "せきを手でおさえたあと、ドアノブにさわります。",
      key: "せきを手でおさえると、その手でさわった物にウイルスがつきます。",
      why: "せきを手でおさえると、その手でさわったドアノブなどにウイルスがつきます。手で受けたら、すぐに手を洗います（厚労省 咳エチケット）。",
      make: act(3, ["せきを手でおさえたあと、そのままドアノブを回した。", "くしゃみを手で受けて、そのまま電車のつり革をつかんだ。", "せきを手で受けたあと、手を洗わずにみんなの使うスイッチを押した。"], [0, 1, 2]) },
    { id: "hitogomi", lv: 2, grp: "karada", ans: 8, name: "つかれている日", src: ["qa"],
      look: "つかれて寝不足の日が続いています。",
      key: "つかれや寝不足の人は、人混みをひかえるよう書かれています。",
      why: "つかれている人や寝不足の人は、人混みをひかえるよう書かれています。ふだんから休養と栄養をとります（厚労省 インフルエンザQ&A）。",
      make: act(8, ["何日も寝不足でつかれているのに、夜の人混みに出かけようとしている。", "つかれがたまっているのに、休みの日も予定をつめこんでいる。", "徹夜が続いてつかれているのに、毎晩おそくまで出歩いている。"], [7, 4]) },
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "kaeri|2026-11-17:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = BY[kind];
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, src: k.src.map((s) => SRC[s]), ...p };
  }
  // 同じ問題かを見分ける鍵（種類・言い方・選び肢の組）
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から上級の種類は前の日と重ならないよう回して選ぶ（上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  // 今日の5問（やさしい2・ふつう2・むずかしい1）。種類は重ねない
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2).filter((x) => !hardWin(date).includes(x)) : kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級の3問（むずかしいだけ・今日の5問のむずかしいとは別の種類）
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const KNY = { KINDS, BY, GROUPS, LV, SRC, ACTS, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = KNY; else root.KNY = KNY;
})(typeof self !== "undefined" ? self : this);
