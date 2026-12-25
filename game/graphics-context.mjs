// A lost WebGL context is recoverable sometimes. Never force a reload or
// advance battle time while the browser is unable to draw.
export function bindGraphicsContext(canvas){
 let lost=false,restored=false;
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();lost=true;restored=false;
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;restored=true;
 });
 return {get lost(){return lost;},takeRestored(){const value=restored;restored=false;return value;}};
}
