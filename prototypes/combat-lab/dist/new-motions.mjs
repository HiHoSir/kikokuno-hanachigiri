export const length=2000, releaseAt=800, castAt=767, paperAt=1170;
export const hz={w:300,h:340,sole:312,c:4,frames:[1,7,11,14,17,19,22,24,27,32,37,41,45,50,56,61]};
export const white={w:234,h:310,sole:288,c:4,frames:[1,7,11,15,18,21,23,25,28,32,36,40,44,49,55,61]};
export const actions={
 heroCast:{impact:castAt+280,damage:42,start:'緋月が踏み込み、手をかざす。',hit:'緋月の術が石鈴の番人に届いた。'},
 paper:{impact:paperAt,damage:28,start:'白妙が袖元から紙人形を取り出す。',hit:'白妙の式神が石鈴の番人に届いた。'}
};
export function frameAt(clip,ms){
 const f=1+Math.max(0,ms)*.03;
 const i=clip.frames.findIndex((v,i)=>(v+(clip.frames[i+1]??Infinity))/2>=f);
 return Math.max(0,i);
}
hz.palms=[[187,215],[187,215],[187,215],[195,213],[216,189],[221,156],[215,125],[214,122],[214,122],[214,122],[214,122],[216,126],[222,162],[200,210],[187,215],[187,215]];
white.palms=[[78,191],[78,191],[76,190],[72,135],[75,113],[56,106],[40,101],[36,99],[36,99],[41,101],[65,110],[74,121],[70,163],[77,191],[78,191],[78,191]];
