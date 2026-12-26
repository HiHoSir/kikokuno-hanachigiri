// Shared shop/equipment wording: contextual readings for compounds and
// labels not previously needed by the single-character equipment screen.
const words={売却:'ばいきゃく',不可:'ふか',変更:'へんこう',取引:'とりひき',購入:'こうにゅう',取引後:'とりひきご',購入後:'こうにゅうご',数量:'すうりょう',合計:'ごうけい',最大:'さいだい',個:'こ',足:'あし',候補:'こうほ',装備:'そうび',用:'よう',数:'かず',確認:'かくにん',確:'たし',可能:'かのう',完了:'かんりょう',予備:'よび',現在:'げんざい',能力:'のうりょく',変化:'へんか',比較:'ひかく',次:'つぎ',対象:'たいしょう',残金:'ざんきん',交換:'こうかん'};
export const SHOP_RUBY=Object.freeze({...Object.fromEntries(Object.entries(words).map(([word,r])=>[word,[[word,r]]])),お守り:[['お',''],['守','まも'],['り','']],売却不可:[['売却','ばいきゃく'],['不可','ふか']]});
