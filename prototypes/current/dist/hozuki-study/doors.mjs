// Building keys and room types follow 花結び's villageRooms at ca2720ac.
// Renderers are the corresponding 花契り executable studies, not copies of the originals.
const doors = {
  'teahouse-northeast': ['teahouse', '鬼灯の茶店', '団子の香りに誘われて、街道を行く人がひと休みする。', 'tea-study/?staff=c2'],
  'inn-southeast': ['inn', '鬼灯の宿', '帳場を抜けると、庭を眺められる静かな客間へ。', 'inn-study/'],
  'house-northwest-tile': ['house-family', '北西の瓦屋の民家', '小上がりの先、畳の間で家族が食卓を囲む。', 'home-study/?house=square'],
  'house-northwest-thatch': ['house-farm', '北西の畑の家', '土間で畑仕事の支度をし、囲炉裏でひと息つく。', 'home-study/?house=farm'],
  'house-northeast-thatch': ['house-craft', '北東の職人の家', '仕事台を置いた土間と、暮らしの間を小上がりで分ける。', 'home-study/?house=weave'],
  'house-southeast-tile': ['armory', '鬼灯の兵具屋', '旅支度に寄れる店。職人が使い込んだ道具も並ぶ。', 'gear-study/'],
  'house-southwest-thatch': ['house-farm', '南西の畑の家', '籠を運び込み、土間で来年の種籾を選る。', 'home-study/?house=hozuki-seed&v=homes1'],
  'house-southeast-thatch': ['house-craft', '南東の木工の家', '木の香りがする広い土間。奥の片隅だけ小上がり。', 'home-study/?house=hozuki-wood&v=homes1'],
  'house-southwest-tile': ['house-family', '南西の瓦屋の民家', '瓶と竈を並べた土間から、畳の小上がりへ。', 'home-study/?house=hozuki-kitchen&v=homes1'],
};
export const DOORS = Object.freeze(Object.fromEntries(
  Object.entries(doors).map(([id,[kind,title,note,scene]]) =>
    [id,Object.freeze({id,kind,title,note,scene})])
));
export function getDoor(id) {
  return Object.hasOwn(DOORS,id) ? DOORS[id] : null;
}
export function interiorHref(id) {
  return getDoor(id) ? './interiors/?door=' + encodeURIComponent(id) : null;
}
export function returnHref(id) {
  return getDoor(id) ? '../?fromDoor=' + encodeURIComponent(id) : '../';
}
export function sceneHref(id,qa=false) {
  const door=getDoor(id);
  return door ? '../../' + door.scene + (qa ? (door.scene.includes('?') ? '&qa=1' : '?qa=1') : '') : null;
}
