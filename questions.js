
const questions = [

    // ナゾ001
    {
        id: 1,
        title: "バースデー",
        type: "date",

        text: `Aさんは、一昨日まで17歳だった。
しかし、来年には20歳になるという。
さて、Aさんの誕生日は何月何日だろうか？`,

        answer: { month: 12, day: 31 },

        explanation: `今日は1月1日。一昨日は17歳だったが、昨日18歳になった。今年の大晦日に19歳、来年の大晦日に20歳になる。`,

        image: null,
        explanationImage: null
    },

    // ナゾ002
    {
        id: 2,
        title: "規則性のあるアルファベット",
        type: "letter",

        text: `次の文字列は、ある規則に従って並んでいる。
「？」に入るアルファベットは何だろうか？`,

        answer: "O",

        explanation: `0から7までの英語の頭文字だったようだ。`,

        image: "images/alphabet.svg",
        explanationImage: null
    },

    // ナゾ003
    {
        id: 3,
        title: "お茶会",
        type: "number",

        text: `満杯に飲み物が入っているポットAと、空のポットBがある。
AからBへ飲み物を注ぎ、Bを満杯にすると、Aにはコップ2杯分の飲み物が残った。
次に、Aを空にしてから、Bの飲み物をすべてAへ注ぐと、Aは半分まで満たされた。
この2つのポットを満杯にするには、コップ何杯分の飲み物が必要だろうか？`,

        answer: 6,

        min: 1,
        max: 9,
        unit: "杯",

        explanation: `図のようになる。`,

        image: null,
        explanationImage: "images/tea-answer.svg"
    },

    // ナゾ004：スライドパズル
    {
        id: 4,
        title: "パズルその1",
        type: "puzzle",

        puzzleId: "slide-block",

        text: `長方形のブロックを動かし、赤いブロックを出口まで動かそう。`,

        explanation: `ちなみに、最短で24手である。`,

        image: null,
        explanationImage: null
    },

    // ナゾ005
    {
        id: 5,
        title: "猟師とウサギ",
        type: "number",

        text: `ある猟師の証言はこうだ。
「今日は昨日よりも3匹多くウサギを仕留めたよ」
「ウサギの数は10匹もいなかったかな」
「昨日と今日の仕留めた数を合わせると7の倍数になるね」
猟師は今日、何匹のウサギを仕留めただろうか？`,

        answer: 5,

        min: 1,
        max: 9,
        unit: "匹",

        explanation: `昨日と今日の仕留めた数の差が3なので、合計は必ず奇数になる。
今日が10匹未満なら、合計は最大15匹。
その範囲にある正の奇数かつ7の倍数は7だけとなり、
昨日が2匹、今日が5匹となる。`,

        image: null,
        explanationImage: null
    },

    // ナゾ006
    {
        id: 6,
        title: "鐘時計",
        type: "time",

        text: `ある村では、5分おきに鐘を鳴らして時刻を知らせる文化がある。
まず現在の時を表す数字の回数だけ鐘を鳴らし、続いて長針が指している数字の回数だけ鐘を鳴らす。
さて、鐘を鳴らす合計回数が最も少なくなるのは何時何分だろうか？`,

        answer: { hour: 1, minute: 5 },

        explanation: `針が真上に向いているときは12回も鳴らさなくてはならないが、1に向いていたら1回で済む。`,

        image: null,
        explanationImage: null
    },

    // ナゾ007：三色十字パズル
    {
        id: 7,
        title: "パズルその2",
        type: "puzzle",

        puzzleId: "color-cross",

        text: `選択したマスとその上下左右の色が切り替わるパズル。
ただし色が3つあるので注意しよう。
すべてのマスを同じ色にできるだろうか。`,

        explanation: `やってみたら、意外と楽しいものだ。`,

        image: null,
        explanationImage: null
    },

    // ナゾ008
    {
        id: 8,
        title: "招待状",
        type: "text",

        text: `あなたへ宛てた手紙が送られてきた。
気さくな挨拶と、その下には「待ってるよ」の文字。
あなたは一体どこへ向かえばいいだろうか？`,

        answer: [
            "ohio",
            "オハイオ",
            "オハイオ州",
            "おはいお",
            "おはいお州",
            "ohio州"
        ],

        explanation: `"hi"ではなく、"ohio"だったのだ。`,

        image: "images/invitation.svg",
        explanationImage: null
    },

    // ナゾ009
    {
        id: 9,
        title: "愛しいキミ",
        type: "number",

        text: `卵の黄身が双子になる確率を1%とする。
クッキーには1個、マフィンには2個、ケーキには3個卵を使うと、レシピに書いてあった。
Aさんはクッキーを5個、マフィンを2個、ケーキを1個食べた。
Aさんが双子の黄身を見れる確率は何%だろうか？`,

        answer: 0,

        initial: 1,
        min: 0,
        max: 99,
        unit: "%",

        explanation: `Aさんは食べただけなので0%である。まったく、してやられた。`,

        image: null,
        explanationImage: null
    },

    // ナゾ010
    {
        id: 10,
        title: "ゴンドラ・ライド",
        type: "duration",

        text: `ある観覧車には、12個のゴンドラが等間隔に取り付けられている。
この観覧車は一定の速さで回転し、20分で1周する。
Aさんが一番下のゴンドラに乗り、その5分後にBさんも一番下に来たゴンドラに乗った。
さて、2人のゴンドラの高さが初めて等しくなるのは、Bさんが乗ってから何分何秒後だろうか？`,

        answer: {
            minute: 7,
            second: 30
        },

        explanation: `Aさんが乗ってから12分30秒、つまりBさんが乗ってから7分30秒が経過したとき、2人のゴンドラは頂上を挟んで左右対称の位置に来るため、高さが等しくなる。2人で乗った方が、もっと楽しいんじゃないだろうか。`,

        image: null,
        explanationImage: null
    }

];
