// UI labels follow the published Hanamusubi status panel; preserve numeric keys.
export const PARAMETER_NAMES=Object.freeze({level:'段',hp:'体',mp:'技',atk:'攻撃力',def:'守備力',speed:'素早さ',spellPower:'術力',heart:'心の数',next:'次の段まで'});
export const PARAMETER_RUBY=Object.freeze({
 '攻撃力':[['攻撃力','こうげきりょく']],
 '守備力':[['守備力','しゅびりょく']],
 '素早さ':[['素早','すばや'],['さ','']],
 '心の数':[['心','こころ'],['の',''],['数','かず']]
});
export function parameterText(stats,keys=['atk','def','speed'],separator='　'){
 return keys.map(key=>PARAMETER_NAMES[key]+' '+stats[key]).join(separator);
}
