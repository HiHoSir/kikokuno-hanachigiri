// The lake's bond is restored only after the boss has been calmed and the
// ceremony completed. The old first-meeting remains an independent event.
export const MIZUCHI_BOSS='mizuchi-boss';
export const challengePages=()=>[
 ['緋月','湖の水を返してくれない？ 里の人たちは、ずっと舟も出せずにいるんだ。'],
 ['蛟','……里の者が水路を変えた日から、この淵には水が来なくなった。ここに棲む命を失うわけにはいかぬ。'],
 ['緋月','だから、沢の水を引き戻していたの？'],
 ['蛟','渡さぬ。二度と……この水は渡さぬ！']
];
export const bondPages=()=>[
 ['蛟','……そうか。人の子よ、お前は私の淵を奪いに来たのではないのか。'],
 ['緋月','水はどちらかだけのものじゃないよ。里にも、この淵にも、ちゃんと流れていくようにしよう。'],
 ['蛟','昔は、里の者がここへ来て、沢に生きるものたちの無事を祈っていた。あの縁も、流れと一緒に途切れたと思っていた。'],
 ['緋月','もう一度、その縁を結び直そう。……花結び。','flower-bond'],
 ['蛟','……温かい。忘れていたのは、私も同じなのだな。沢の水を里へ返そう。'],
 ['緋月','水の音が変わった……。あの水鏡にも、もう一度水の力が届くかもしれない。']
];
export const afterBondPages=()=>[
 ['蛟','沢の流れは戻った。里の者と、この淵の命を、共に守ってゆこう。']
];
