let context;
export function playCartSound(kind){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  context ||= new Audio();
  if(context.state==='suspended')context.resume().catch(()=>{});
  const now=context.currentTime;
  const notes=kind==='add'?[660,880]:[440,300];
  notes.forEach((frequency,i)=>{
   const osc=context.createOscillator(),gain=context.createGain();
   const start=now+i*0.065;
   osc.type='sine';osc.frequency.value=frequency;
   gain.gain.setValueAtTime(0.0001,start);
   gain.gain.exponentialRampToValueAtTime(0.045,start+0.012);
   gain.gain.exponentialRampToValueAtTime(0.0001,start+0.09);
   osc.connect(gain);gain.connect(context.destination);
   osc.start(start);osc.stop(start+0.1);
  });
 }catch{}
}
