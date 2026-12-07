// Each patch is already map-depth-tested. Transparent pixels leave the
// farther actor untouched. Submit the composed ImageData directly to its
// visible canvas; don't drawImage() repeatedly from a mutable scratch surface.
export function placeActorPatch(frame,{x,y,patch}){
 const left=Math.max(0,x),right=Math.min(frame.width,x+patch.width);
 const top=Math.max(0,y),bottom=Math.min(frame.height,y+patch.height);
 for(let row=top;row<bottom;row++){
  let dst=4*(row*frame.width+left),src=4*((row-y)*patch.width+left-x);
  for(let col=left;col<right;col++,dst+=4,src+=4){
   if(!patch.data[src+3])continue;
   frame.data[dst]=patch.data[src];
   frame.data[dst+1]=patch.data[src+1];
   frame.data[dst+2]=patch.data[src+2];
   frame.data[dst+3]=patch.data[src+3];
  }
 }
}
