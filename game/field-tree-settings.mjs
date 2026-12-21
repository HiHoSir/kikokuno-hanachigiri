// Keep the live look separate from historical style comparisons.
export function fieldTreeVolumeEnabled(area,natureMode,canopyMode){
 return (area==='field'||area==='world')&&
  (canopyMode==='volume'||(canopyMode===null&&natureMode==='lake-exteriors'));
}
