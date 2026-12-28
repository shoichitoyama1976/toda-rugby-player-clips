import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://toda-rugby-player-clips.app/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-[11px] tracking-[0.22em] text-accent">ABOUT</p>
        <h1 className="mt-3 font-display text-3xl tracking-tight">このサイトについて</h1>
      </header>

      <section id="purpose" className="max-w-2xl scroll-mt-20 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">なぜ集めているか</h2>
        <p>
          レビンズのファンとして、試合会場までの道中や、キックオフまでの時間に「今日出る選手は、どんな人だろう」と開いてもらえたら、と思って始めました。
        </p>
        <p>
          退団した選手の記事も、すでに集めたものは残しています。引退した選手の記事は、これから新しくは集めません。現役の選手については、加入前、大学や高校、ラグビースクール、経歴にある過去の所属チームのときの記事も集めます。YouTube
          で、たまたま名前が出ただけのものも載せることがあります。その人となりが伝わって、もっと選手のことが好きになってくれたら、という気持ちです。
        </p>
        <p>
          だから、「新加入」のように名前があるだけの告知は入れていません。本人の声や、その人の輪郭が残っているものだけを選んでいます。選手のXも、レビンズやラグビーに触れているものだけを載せています。個人の生活の投稿は、なるべく拾いません。いちばんの目的は、レビンズの選手のことを、もっと知ってもらうことです。
        </p>
        <p className="text-foreground">
          ラビンズ（Lovins）である私が集めたクリップが、レビンズ（Levins）の選手とつながるサイトにしたいです。
        </p>
      </section>

      <section className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">クラブとの関係</h2>
        <p>
          戸田ラグビー選手記事帖は、個人が趣味で運営している非公式のサイトです。ヤクルトレビンズ戸田、株式会社ヤクルト本社、ジャパンラグビーリーグワンの公式サイトではありません。クラブや選手、スポンサーの運営にも関わっていません。
        </p>
        <p>
          チーム名や選手名は、公開された記事をたどるために使っています。公式を装う意図はありません。発表、チケット、ファンクラブは、クラブとリーグの公式サイトをご覧ください。
        </p>
        <p>
          選手やクラブから、この記事やXを外してほしいと連絡があれば外します。窓口は
          <Link to="/corrections" className="mx-1 text-accent hover:text-foreground">
            修正依頼
          </Link>
          です。
        </p>
      </section>

      <section className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">このサイトでできること</h2>
        <p>
          公式HP、公式note、リーグワン、その他に分けて、選手が登場した記事のありかを一覧にしています。本文は転載しません。タイトルと出典を示して、元の記事へ案内します。公式アカウントの出場メンバーからも進めます。名前をタップすると、その人の掲載記事へ進みます。
        </p>
        <p>
          名簿には、選手のほか、スタッフとホームタウンの人も入っています。
        </p>
        <p>
          選手プロフィールは、公開情報の控えです。誤りや、掲載してほしくない記事・Xがあれば
          <Link to="/corrections" className="mx-1 text-accent hover:text-foreground">
            修正依頼
          </Link>
          から知らせてください。運営者が確認し、名簿を直すまで数字は変わりません。依頼を受けたことは選手ページに出します。
        </p>
      </section>

      <section className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">作り方</h2>
        <p>
          掲載記事と選手名簿の元データは Google スプレッドシートです。行を足すと、サイトがその内容を読んで一覧にします。記事本文は保存していません。
        </p>
        <p>
          過去シーズン（2024-25、2025-26）の試合データは、リーグワン公式記録の印刷ページ（league-one.jp/match/試合ID/print）から抽出しています。出場メンバー、スコア、トライ、交代情報を取得し、出場記録や選手統計に使用しています。
        </p>
        <p>
          画面の設計と実装には Grok（Grok Build）を使っています。ソースコードと仕様書は GitHub に公開し、Cloudflare で公開サイトを配信しています。
        </p>
        <p>
          列の型やシートのつなぎ方は
          <Link to="/source" className="mx-1 text-accent hover:text-foreground">
            使い方
          </Link>
          にあります。仕様の詳細は
          <a href="https://github.com/shoichitoyama1976/toda-rugby-player-clips" target="_blank" rel="noreferrer" className="mx-1 text-accent hover:text-foreground">
            GitHub
          </a>
          の docs フォルダを参照してください。
        </p>
      </section>
      <section className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">アクセスについて</h2>
        <p>
          どのページが開かれたかを知るために、Google アナリティクスを使っています。運営の参考にするだけで、広告のための追跡ではありません。
        </p>
      </section>

      <section className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl tracking-tight text-foreground">運営者について</h2>
        <p>
          サイトの運営者は
          <a href="https://x.com/touchan" target="_blank" rel="noreferrer" className="mx-1 text-accent hover:text-foreground">
            X の @touchan
          </a>
          です。
        </p>
        <p>
          ラグビーの部活経験も、選手としての経験もありません。観戦を始めたのは、2022年のジャパンラグビーリーグワン開幕あたりからです。それまでは、飲み屋で流れていたら見る程度でした。
        </p>
        <p>
          いまは埼玉ワイルドナイツとレビンズ戸田を中心に観ています。15人制の日本代表（男子・女子）も見ます。観戦の前後に食事とクラフトビールを楽しむのが、いつもの流れです。
        </p>
      </section>
    </div>
  );
}
