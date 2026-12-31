// A shared tea-shaped floor plan is not necessarily a tea shop. All
// existing goods-store instances must use the same role classification
// for customers, service text, signage, counter fixtures and staff.
const goodsRooms=new Set(['bridge-tool-shop','east-port-shop','woodwork-goods']);
export const isGoodsRoomInstance=id=>goodsRooms.has(id);
