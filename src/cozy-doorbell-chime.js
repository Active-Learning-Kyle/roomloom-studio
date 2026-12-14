// B: the approved original two-tone traditional chime. Trim only the
// .13 s audition pre-roll so the first strike begins at physical contact.
export const BELL_SECONDS=3.37
export function traditionalBellSamples(rate){
 const n=Math.ceil(rate*BELL_SECONDS),a=new Float32Array(n)
 const notes=[[783.99,0,.81],[587.33,.89,1.17]],partials=[1,2,2.756,4.07],weights=[1,.20,.125,.037],attack=.006
 for(const [f,delay,tau] of notes){
  const k=Math.round(delay*rate)
  for(let i=k;i<n;i++){const t=(i-k)/rate,on=1-Math.exp(-t/attack);let y=0
   for(let j=0;j<partials.length;j++){const h=partials[j];y+=weights[j]*Math.sin(2*Math.PI*f*h*t)*Math.exp(-t/(tau/(1+.19*(h-1))))*on}
   a[i]+=y
  }
 }
 for(const [delay,gain] of [[.023,.065],[.049,.065*.52],[.079,.065*.25]]){
  const k=Math.round(delay*rate)
  // Snapshot the previous accumulated reflections, just as in the audition.
  const early=a.slice(0,n-k)
  for(let i=k;i<n;i++)a[i]+=early[i-k]*gain
 }
 let peak=0
 for(let i=0;i<n;i++){a[i]*=Math.min(1,(n-1-i)/(rate*.08));peak=Math.max(peak,Math.abs(a[i]))}
 if(peak>0)for(let i=0;i<n;i++)a[i]*=.82/peak
 return a
}
