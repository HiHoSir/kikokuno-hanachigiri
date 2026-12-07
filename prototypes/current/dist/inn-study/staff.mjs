export function greetingPose(atlas, elapsed, horizontalOffset=0){
 if(elapsed>=0){
  const f=atlas.greeting.find(k=>elapsed<k.until);
  if(f)return f.frame;
 }
 return horizontalOffset>27?'right':horizontalOffset< -27?'left':'front';
}
