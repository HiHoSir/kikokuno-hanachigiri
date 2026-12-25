// One outstanding GPU submission for the broad world. Never block the JS
// thread on GPU completion; movement, dialogue and camera simulation keep
// their normal cadence. CPU and unsupported WebGL fallbacks are unchanged.
export function createWorldFramePacer(gl){
 let fence=null,available=typeof gl?.fenceSync==='function'&&typeof gl?.clientWaitSync==='function';
 function reset(){
  if(fence!==null){try{gl.deleteSync(fence);}catch{}fence=null;}
 }
 return {
  ready(){
   if(!available||fence===null)return true;
   try{
    if(gl.isContextLost()){reset();return false;}
    const status=gl.clientWaitSync(fence,0,0);
    if(status===gl.TIMEOUT_EXPIRED)return false;
    reset();
    if(status===gl.WAIT_FAILED)available=false;
    return true;
   }catch{reset();available=false;return true;}
  },
  submitted(){
   if(!available)return;
   try{fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(fence!==null)gl.flush();}
   catch{reset();available=false;}
  },
  reset
 };
}
