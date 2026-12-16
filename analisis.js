// Vista de análisis. Comparte la lectura incremental de MONITOREO.
(()=>{
'use strict'
const panel=$('analysis'), labels=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
const categories=['Hasta 50 cm','> 50 a 150 cm','Más de 150 cm'], colors=[red,green,'#67baff']
const fmt=new Intl.NumberFormat('es-ES',{useGrouping:'always'}), num=n=>fmt.format(n)
const fixed=n=>n.toFixed(2).replace('.',','), pct=(a,b)=>b?fixed(100*a/b)+' %':'—'
const pad=n=>String(n).padStart(2,'0'), dateLabel=s=>s.split('-').reverse().join('/')
const dayNumber=s=>Date.parse(s+'T00:00:00Z')/86400000
const dayKey=n=>new Date(n*86400000).toISOString().slice(0,10)
const pair=()=>[0,0], group=n=>Array.from({length:n},pair)
const total=p=>p[0]+p[1]
const summary=(title,p)=>title+'\n'+(total(p)?num(total(p))+' mediciones\nNormal  '+num(p[0])+' · Alerta  '+num(p[1])+' ('+pct(p[1],total(p))+')':'Sin registros')
let stats,processed=0,lastDate='',interval=null,viewport=null,drag=null
const hit={},tip=$('detail')
function tab(analysis){
 panel.hidden=!analysis
 $('monitor').hidden=analysis
 $('analysisTab').setAttribute('aria-selected',analysis)
 $('monitorTab').setAttribute('aria-selected',!analysis)
 tip.hidden=$('tip').hidden=true
 pointer=null
 if(analysis)sync(true)
 else poll()
}
$('monitorTab').onclick=()=>tab(false)
$('analysisTab').onclick=()=>tab(true)
$('tabs').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  tab(panel.hidden)
  $(panel.hidden?'monitorTab':'analysisTab').focus()
 }
}
function range(today){
 const choice=$('period').value,d=dayNumber(today)
 if(choice==='custom')return [$('fromDay').value,$('toDay').value]
 if(choice==='0')return null
 if(choice==='-1')return [dayKey(d-1),dayKey(d-1)]
 return [dayKey(d-Number(choice)+1),today]
}
function reset(today){
 lastDate=today;interval=range(today);viewport=null;extent=null;marks=null;processed=0
 stats={hours:group(24),week:group(7),cells:group(168),bins:[0,0,0],daily:new Map(),
  sum:0,min:Infinity,max:-Infinity,alerts:0,items:[],ordered:true}
}
function add(row){
 const [stamp,value,state,t]=row,key=stamp.slice(0,10)
 if(interval&&(!interval[0]||!interval[1]||key<interval[0]||key>interval[1]))return
 const s=stats,h=Number(stamp.slice(11,13)),a=+(state==='ALERTA')
 if(!s.daily.has(key))s.daily.set(key,{counts:pair(),weekday:(dayNumber(key)+3)%7})
 const {counts,weekday}=s.daily.get(key)
 counts[a]++;s.hours[h][a]++;s.week[weekday][a]++;s.cells[weekday*24+h][a]++
 s.bins[value<=50?0:value<=150?1:2]++
 s.sum+=value;s.min=Math.min(s.min,value);s.max=Math.max(s.max,value);s.alerts+=a
 if(s.items.length&&t<s.items.at(-1)[3])s.ordered=false
 s.items.push(row)
}
function sync(force=false){
 if(panel.hidden)return
 const today=localDay(Date.now())
 if(!stats||today!==lastDate){reset(today);force=true}
 if(!force&&processed===rows.length)return
 const previous=stats.items.length
 while(processed<rows.length)add(rows[processed++])
 if(!force&&previous===stats.items.length)return
 if(!stats.ordered){stats.items.sort((a,b)=>a[3]-b[3]);stats.ordered=true;marks=null}
 if(!interval){
  const dates=[...stats.daily.keys()].sort()
  stats.bounds=[dates[0],dates.at(-1)]
 }else stats.bounds=interval
 const s=stats,n=s.items.length,[from,to]=s.bounds
 const invalid=interval&&(!from||!to||from>to)
 show('periodLabel',invalid?'Selecciona un rango válido.':!from?'Sin registros':
  dateLabel(from)+' — '+dateLabel(to)+'  ·  '+(n?num(s.daily.size)+' de '+num(dayNumber(to)-dayNumber(from)+1)+' días con registros':'Sin registros en este período'))
 show('mTotal',num(n));show('mNormal',num(n-s.alerts));show('mAlert',num(s.alerts));show('mRate',pct(s.alerts,n))
 for(const [id,value] of [['mMin',s.min],['mMean',s.sum/n],['mMax',s.max]]){
  $(id).innerHTML=n?fixed(value)+' <span>cm</span>':'—'
 }
 show('analysisStamp',n?'Último registro del período · '+s.items.at(-1)[0]:'')
 drawAll()
}
function filter(){
 $('custom').hidden=$('period').value!=='custom'
 const today=localDay(Date.now())
 if(!$('fromDay').value)$('fromDay').value=rows[0]?.[0].slice(0,10)||today
 if(!$('toDay').value)$('toDay').value=today
 reset(today);sync(true)
}
for(const id of ['period','fromDay','toDay'])$(id).onchange=filter
setInterval(sync,200)
function text(c,str,x,y,align='center',color=grey){
 c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y)
}
function plot(id){
 const [c,w,h]=surface(id)
 c.font='12px "Segoe UI"';c.textBaseline='middle'
 hit[id]=null
 if(!stats.items.length)text(c,'Sin registros en este período',w/2,h/2)
 return {c,w,h}
}
function drawAll(){
 tip.hidden=true
 if(!stats.items.length){for(const el of panel.querySelectorAll('canvas'))plot(el.id);return}
 hourly();weekly();ring();trend();cloud();patterns()
}
function hourly(){
 const {c,w,h}=plot('hours'),bins=stats.hours,peak=Math.max(...bins.map(total))
 const left=46,step=(w-left)/24,bottom=h-24,max=Math.ceil(peak/4)*4
 const y=v=>bottom-(bottom-12)*v/max
 for(let i=0;i<=4;i++){
  const v=max*i/4
  line(c,left,y(v),w,y(v));text(c,num(v),left-6,y(v),'right')
 }
 bins.forEach((p,i)=>{
  const x=left+i*step
  if(!total(p)){c.fillStyle='#506374';c.fillRect(x+step*.25,bottom-2,step*.5,2)}
  c.fillStyle=green;c.fillRect(x+step*.15,y(p[0]),step*.7,bottom-y(p[0]))
  c.fillStyle=red;c.fillRect(x+step*.15,y(total(p)),step*.7,y(p[0])-y(total(p)))
  if(i%(step>=20?1:step>=12?2:3)===0)text(c,pad(i),x+step/2,h-9)
 })
 hit.hours=x=>{
  const i=Math.floor((x-left)/step)
  return bins[i]&&summary(pad(i)+':00 – '+pad(i)+':59',bins[i])
 }
}
function weekly(){
 const {c,w,h}=plot('week'),bins=stats.week,max=Math.max(...bins.map(total)),height=h/7
 const scale=(w-135)/max
 bins.forEach((p,i)=>{
  const y=(i+.5)*height
  text(c,labels[i],0,y,'left')
  c.fillStyle='#1c303d';c.fillRect(72,y-6,w-135,12)
  c.fillStyle=green;c.fillRect(72,y-6,p[0]*scale,12)
  c.fillStyle=red;c.fillRect(72+p[0]*scale,y-6,p[1]*scale,12)
  text(c,total(p)?num(total(p)):'—',w-2,y,'right')
 })
 hit.week=(_,y)=>{const i=Math.floor(y/height);return bins[i]&&summary(labels[i],bins[i])}
}
function ring(){
 const {c,w,h}=plot('ring'),n=stats.items.length,small=w<390
 const x=small?w/2:w*.235,y=small?62:h/2,r=small?48:Math.min(h*.39,w*.17)
 let a=0
 const ends=[],ys=[]
 stats.bins.forEach((v,i)=>{
  const end=a+v/n*Math.PI*2
  c.beginPath();c.strokeStyle=colors[i];c.lineWidth=r*.28
  c.arc(x,y,r,a-Math.PI/2,end-Math.PI/2);c.stroke()
  ends.push(end);a=end
  const lx=small?8:w*.49,ly=small?141+i*28:h/2+(i-1)*44
  ys.push(ly);dot(c,lx,ly,4,colors[i]);text(c,categories[i],lx+12,ly,'left','#d6e5ef')
  text(c,pct(v,n),w-3,ly,'right',colors[i])
 })
 c.font='600 '+(small?15:21)+'px Segoe UI';text(c,num(n),x,y-6,'center','#edf7ff')
 c.font='12px Segoe UI';text(c,'registros',x,y+13)
 hit.ring=(u,v)=>{
  const angle=(Math.atan2(v-y,u-x)+Math.PI*2.5)%(2*Math.PI)
  const i=Math.abs(Math.hypot(u-x,v-y)-r)<=r*.2?ends.findIndex(e=>angle<e):
   (small||u>w*.46)?ys.findIndex(ly=>Math.abs(ly-v)<16):-1
  if(i>=0)return categories[i]+'\n'+num(stats.bins[i])+' registros · '+pct(stats.bins[i],n)
 }
}
function trend(){
 const {c,w,h}=plot('trend'),[start,end]=stats.bounds.map(dayNumber),span=end-start
 const left=44,right=w-28,base=h-28
 const X=d=>span?left+(d-start)/span*(right-left):(left+right)/2,Y=p=>base-p*(base-13)/100
 for(let p=0;p<=100;p+=25){
  line(c,left,Y(p),right,Y(p));text(c,p+' %',left-6,Y(p),'right')
 }
 const ticks=Math.min(span,Math.floor((right-left)/78))
 for(let i=0;i<=ticks;i++){
  const d=start+Math.round(i*span/(ticks||1))
  text(c,dateLabel(dayKey(d)).slice(0,5),X(d),h-9)
 }
 const gradient=c.createLinearGradient(0,0,0,base)
 gradient.addColorStop(0,'#ff606e90');gradient.addColorStop(1,'#ff606e08')
 let prev
 for(const key of [...stats.daily.keys()].sort()){
  const p=stats.daily.get(key).counts,d=dayNumber(key),x=X(d),y=Y(100*p[1]/total(p))
  if(prev&&prev.d+1===d){
   c.fillStyle=gradient;c.beginPath();c.moveTo(prev.x,base);c.lineTo(prev.x,prev.y);c.lineTo(x,y);c.lineTo(x,base);c.fill()
   c.strokeStyle=red;c.lineWidth=2;line(c,prev.x,prev.y,x,y)
  }
  dot(c,x,y,span>100?1.5:4,red);prev={x,y,d}
 }
 hit.trend=x=>{
  const day=dayKey(start+Math.round(span*Math.max(0,Math.min(1,(x-left)/(right-left)))))
  return summary(dateLabel(day),stats.daily.get(day)?.counts||pair())
 }
}
function patterns(){
 const {c,w,h}=plot('patterns'),left=36,step=(w-left)/24,dy=(h-22)/7
 const max=Math.max(1,...stats.cells.map(p=>p[1])),radius=Math.min(step,dy)*.46
 for(let i=0;i<7;i++){
  const y=(i+.5)*dy
  text(c,labels[i].slice(0,3),0,y,'left');line(c,left,y+dy/2,w,y+dy/2)
  for(let j=0;j<24;j++){
   const x=left+(j+.5)*step,p=stats.cells[i*24+j]
   if(!i&&j%(step>=19?1:step>=11?2:3)===0)text(c,pad(j),x,h-8)
   if(p[1])dot(c,x,y,radius*Math.sqrt(p[1]/max),red)
   else if(p[0])dot(c,x,y,2,green)
  }
 }
 hit.patterns=(x,y)=>{
  const j=Math.floor((x-left)/step),i=Math.floor(y/dy)
  if(j>=0&&j<24&&i<7)return summary(labels[i]+' · '+pad(j)+':00 – '+pad(j)+':59',stats.cells[i*24+j])
 }
}

// Búsqueda binaria dentro de la ventana temporal visible.
function lower(items,t){
 let lo=0,hi=items.length
 while(lo<hi){const m=(lo+hi)>>>1;if(items[m][3]<t)lo=m+1;else hi=m}
 return lo
}
let view,extent=null,marks=null,selection=0,near=[],hoverKey=''
function cloud(){
 const {c,w,h}=plot('cloud'),list=stats.items
 if(!list.length)return
 const first=list[0][3],last=list.at(-1)[3],padMs=Math.max(500,(last-first)*.015)
 // Una extensión estable evita reproyectar el histórico con cada lectura.
 if(!extent||first<extent[0]||last>extent[1])extent=[first-padMs,last+padMs]
 const [min,max]=extent,[a,b]=viewport||extent,width=w-64,base=h-44
 const top=Math.max(10,Math.ceil(stats.max/40)*40),X=t=>44+width*(t-a)/(b-a),Y=v=>base-(base-12)*v/top
 view={min,max,a,b,width}
 for(let i=0;i<=4;i++){
  const v=i*top/4
  line(c,44,Y(v),w-20,Y(v));text(c,v,37,Y(v),'right')
 }
 const ticks=Math.max(1,Math.floor(width/100))
 for(let i=0;i<=ticks;i++){
  const t=a+(b-a)*i/ticks,d=new Date(t),align=i===0?'left':i===ticks?'right':'center'
  text(c,dateLabel(localDay(t)),X(t),base+14,align)
  text(c,d.toTimeString().slice(0,8)+(b-a<5000?'.'+String(d.getMilliseconds()).padStart(3,'0'):''),X(t),base+30,align)
 }
 const start=lower(list,a),stop=lower(list,Math.floor(b)+1)
 // Caché por píxel. Las filas completas permanecen disponibles al hacer zoom.
 const key=[a,b,width,base,top,start].join('/')
 if(marks?.key!==key||marks.stop>stop)marks={key,stop:start,points:new Map()}
 for(let i=marks.stop;i<stop;i++){
  const row=list[i],x=Math.round(X(row[3])),y=Math.round(Y(row[1])),alert=row[2]==='ALERTA'
  marks.points.set((x*h+y)*2+Number(alert),[x,y,alert])
 }
 marks.stop=stop
 const radius=stop-start>1500?1.65:stop-start>250?2.3:3.4
 for(const [x,y,alarm] of marks.points.values())dot(c,x,y,radius,alarm?red:green)
 if(start===stop)text(c,'Sin registros en esta ventana',44+width/2,base/2)
 hit.cloud=(x,y)=>{
  const left=lower(list,a+(x-52)*(b-a)/width),right=lower(list,a+(x-35)*(b-a)/width)
  near=[]
  for(let i=Math.max(start,left);i<Math.min(stop,right);i++){
   const row=list[i],distance=Math.hypot(X(row[3])-x,Y(row[1])-y)
   if(distance<8)near.push({row,distance})
  }
  near.sort((u,v)=>u.distance-v.distance)
  if(!near.length)return
  const k=near[0].row[0]+'_'+near.length
  if(hoverKey!==k){hoverKey=k;selection=0}
  const [stamp,value,state]=near[selection%near.length].row
  return stamp+'\n'+fixed(value)+' cm · '+state+(near.length>1?'\n'+(selection+1)+' / '+near.length+' · Clic para ver otra':'')
 }
}
function changeView(a,span){
 if(!stats?.items.length)return
 const {min,max}=view
 span=Math.min(max-min,Math.max(50,span))
 a=Math.max(min,Math.min(max-span,a))
 viewport=span>=max-min?null:[a,a+span]
 tip.hidden=true;cloud()
}
function zoom(factor,anchor=.5){
 if(!stats?.items.length)return
 const {a,b}=view
 changeView(a+(b-a)*anchor*(1-factor),(b-a)*factor)
}
$('more').onclick=()=>zoom(.5)
$('less').onclick=()=>zoom(2)
$('resetView').onclick=()=>{viewport=null;cloud()}
$('cloud').onwheel=e=>{
 if(!stats?.items.length)return
 e.preventDefault()
 zoom(e.deltaY>0?1.5:1/1.5,Math.max(0,Math.min(1,(e.offsetX-44)/view.width)))
}
$('cloud').onpointerdown=e=>{
 if(!stats?.items.length)return
 drag={x:e.clientX,...view};e.target.setPointerCapture(e.pointerId)
}
$('cloud').onpointerup=e=>{
 if(drag&&Math.abs(e.clientX-drag.x)<3&&near.length>1){
  selection=(selection+1)%near.length
  displayTip(e)
 }
 drag=null
}
$('cloud').onpointercancel=()=>{drag=null}
function displayTip(e){
 const str=hit[e.target.id]?.(e.offsetX,e.offsetY)
 tip.hidden=!str
 if(!str)return
 tip.textContent=str
 tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14))+'px'
 tip.style.top=Math.max(4,Math.min(innerHeight-tip.offsetHeight-8,e.clientY+14))+'px'
}
for(const el of panel.querySelectorAll('canvas')){
 el.onpointermove=e=>{
  if(drag&&el.id==='cloud'){
   const span=drag.b-drag.a
   changeView(drag.a-(e.clientX-drag.x)*span/drag.width,span)
  }else displayTip(e)
 }
 el.onpointerleave=()=>{tip.hidden=true}
}
window.addEventListener('resize',()=>{if(!panel.hidden&&stats)drawAll()})
})()

