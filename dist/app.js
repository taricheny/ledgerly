const $=s=>document.querySelector(s),money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n%1?2:0}),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),round=n=>Math.round(n*100)/100
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M5 3h14v19l-3-2-4 2-4-2-3 2zM9 8h6M9 13h6','M3 7h18v13H3zM3 7V5l13-3v5M21 12h-6v4h6','M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7M18 15q4 1 3 6','M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11','M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M9 16v4','M3 5h18v16H3zM7 3v4M17 3v4M3 10h18','M6 9l6 6 6-6','M12 5v14M5 12h14','M4 17l6-6 4 4 7-9m-7 0h7v7','M4 20V10M11 20V4M18 20v-7']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
const pages=['Overview','Invoices','Expenses','Clients'],cats=['Operations','Marketing','Software','Other'],colors=['#7655e8','#fea872','#4bc5b2','#aeb8f2'],pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),now=new Date(),today=iso(now),period=n=>iso(new Date(now.getFullYear(),now.getMonth()+n,1)).slice(0,7),label=(m,format='long')=>new Date(m+'-01T12:00').toLocaleString('en-US',{month:format,year:'numeric'})
function demo(){
 const clients=['Orbit Labs','Forma Studio','Bloom Creative','Atlas Design','Oak & Co','Motion Works'].map((name,i)=>({id:i+1,name,email:name.split(' ')[0].toLowerCase()+'@example.com'}))
 const bills=[],costs=[]
 const amounts=[5400,7200,6350,8450,7610,9940,8750,10600,9420,12500,10350,12480],spend=[2200,2890,1980,3150,2680,3740,3010,4160,2920,3980,3860,3460]
 amounts.forEach((amt,k)=>{
 const date=d=>period(k-11)+'-'+pad(k===11?Math.min(now.getDate(),d):d)
 let left=amt
 ;[.17,.22,.16,.25,.20].forEach((part,i)=>{let amount=i===4?left:Math.round(amt*part);left-=amount;const day=date(2+i*4);bills.unshift({id:1001+bills.length,client:(k+i)%6+1,date:day,due:day,paid:day,amount})})
 cats.forEach((category,i)=>costs.unshift({id:1+costs.length,name:['Studio rent','Ad campaign','Design tools','Office supplies'][i],category,amount:round(spend[k]*[.4,.28,.2,.12][i]),date:date(i*4+1)}))
 })
 ;[2400,950,1750].forEach((amount,i)=>bills.unshift({id:1001+bills.length,client:3-i,date:period(0)+'-'+pad(Math.max(1,now.getDate()-4+i)),due:period(0)+'-'+pad(i===1?Math.max(1,now.getDate()-1):27),paid:'',amount}))
 return {clients,bills,costs}
}
let db=JSON.parse(localStorage.getItem('ledger1')||'null')||demo(),page=0,month=period(0),dark=localStorage.getItem('dark')==='true'
const sum=a=>round(a.reduce((v,b)=>v+b.amount,0)),inMonth=(d,m)=>d?.startsWith(m),paid=m=>db.bills.filter(b=>inMonth(b.paid,m)),expenses=m=>db.costs.filter(b=>inMonth(b.date,m)),stats=m=>{const r=sum(paid(m)),e=sum(expenses(m));return [r,e,round(r-e)]}
const shift=n=>{let d=new Date((month==='all'?period(0):month)+'-01T12:00');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)}
const option=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>'
const statusOf=b=>b.paid?'Paid':b.due<today?'Overdue':'Pending'
let selectedStatus='All'
function go(i,status='All'){if(month==='all'&&i!==1)month=period(0);selectedStatus=status;page=i;$('aside').classList.remove('open');render();window.scrollTo(0,0)}
$('#mobile').onclick=()=>$('aside').classList.toggle('open')
$('main').addEventListener('click',e=>{if(!e.target.closest('#mobile'))$('aside').classList.remove('open')})
$('#theme').onclick=()=>{dark=!dark;localStorage.setItem('dark',dark);render()}
$('#prefs').innerHTML=icon(5)+'Workspace'
function render(){
 $('#tip').hidden=true
 document.body.classList.toggle('dark',dark)
 $('#theme').innerHTML=icon(4)+(dark?'Light mode':'Dark mode')
 $('nav').innerHTML=pages.map((p,i)=>'<button class="'+(page===i?'active':'')+'" onclick="go('+i+')">'+icon(i)+p+'</button>').join('')
 $('h1').textContent=pages[page]
 const months=[...new Set([month==='all'?'':month,...Array.from({length:12},(_,i)=>period(-i)),...db.bills.flatMap(b=>[b.date.slice(0,7),b.paid.slice(0,7)]),...db.costs.map(e=>e.date.slice(0,7))])].filter(Boolean).sort().reverse()
 $('#range').innerHTML=page===3?'':icon(6)+'<select aria-label="Month" onchange="month=this.value;render()">'+(page===1?option('all','All months'):'')+months.map(m=>option(m,label(m))).join('')+'</select>'+icon(7)
 if(page!==3)$('#range select').value=month
 $('#add').innerHTML=icon(8)+['New invoice','New invoice','Add expense','Add client'][page]
 $('#add').onclick=()=>edit(page||1)
 const history=Array.from({length:7},(_,i)=>stats(shift(i-6)))
 const cards=['Revenue','Expenses','Net profit'].map((title,i)=>{
 const v=history[6][i],p=history[5][i],change=p?(v-p)/Math.abs(p)*100:0
 return '<article><div class="metric"><i style="background:'+['var(--soft)','#fff0e4','var(--mint)'][i]+';color:'+['var(--accent)','#c86121','var(--green)'][i]+'">'+icon([9,2,10][i])+'</i>'+title+'</div><strong>'+money(v)+'</strong><small>'+(p?'<span class="badge '+((i===1?change>0:change<0)?'bad':'')+'">'+(change<0?'↓ ':change>0?'↑ ':'')+Math.abs(change).toFixed(1)+'%</span> vs last month':'No prior comparison')+'</small>'+(money(v).length<9?'<canvas class="spark" data-i="'+i+'"></canvas>':'')+'</article>'
 }).join('')
 const values=cats.map(c=>sum(expenses(month).filter(e=>e.category===c))),total=stats(month)[1]
 let pos=0
 const fill=values.map((v,i)=>{let start=pos;pos+=total?v/total*100:0;return colors[i]+' '+start+'% '+Math.max(start,pos-.55)+'%, var(--card) '+Math.max(start,pos-.55)+'% '+pos+'%'}).join(',')
 const key=(c,t)=>'<span class="key"><i class="dot" style="--c:'+c+'"></i>'+t+'</span>'
 const charts='<div class="charts"><article><div class="flex"><h2>Revenue vs expenses</h2><div class="legend">'+key(colors[0],'Revenue')+key(colors[1],'Expenses')+'</div></div><canvas class="cash" role="img" aria-label="Seven months of revenue and expenses"></canvas></article><article><h2>Expense breakdown</h2><div class="ring" style="background:'+(total?'conic-gradient('+fill+')':'var(--line)')+'"><div><small>Total</small>'+money(total)+'</div></div>'+cats.map((c,i)=>'<div class="line">'+key(colors[i],c)+'<span>'+money(values[i])+'</span></div>').join('')+'</article></div>'
 const open=db.bills.filter(b=>!b.paid)
 const overdue=open.filter(b=>statusOf(b)==='Overdue')
 const reminder='<article class="outstanding"><div><strong>'+money(sum(open))+' outstanding</strong><small>'+open.length+' unpaid across all months · '+money(sum(overdue))+' overdue</small></div><button class="flat" onclick="review()">Review unpaid</button></article>'
 const filters=page===1?'<div class="filters">'+['All','Unpaid','Overdue','Pending','Paid'].map((status,i)=>'<button aria-pressed="'+(status===selectedStatus)+'" onclick="filterBills(this)">'+status+'</button>').join('')+'</div>':''
 const details='<details><summary>Monthly figures</summary><div class="scrollable"><table><thead><tr><th>Month</th><th>Revenue</th><th>Expenses</th><th>Profit</th></tr></thead><tbody>'+history.map((a,i)=>'<tr><td>'+label(shift(i-6),'short')+'</td>'+a.map(n=>'<td>'+money(n)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
 $('#content').innerHTML=(!page?'<div class="cards">'+cards+'</div>'+charts.replace('</canvas></article>','</canvas>'+details+'</article>')+reminder:'')+'<article><div class="flex"><h2>'+['Recent invoices',month==='all'?'All invoices':'Invoices issued','Expense records','All clients'][page]+'</h2>'+(page?'<input class="filter" type="search" placeholder="Search" aria-label="Search records" oninput="rows(this.value)">':'<button class="flat" onclick="go(1)">View all</button>')+'</div>'+filters+'<div class="scroll"></div></article>'
 rows('');draw()
}
const avatar=c=>'<span class="avatar" style="background:'+['#e7e3ff','#ffe7d7','#cef3eb','#e0ebff'][c.id%4]+';color:#393451">'+esc(c.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())+'</span><span class="client">'+esc(c.name)+'</span>'
const short=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
function review(){month='all';go(1,'Unpaid')}
function filterBills(button){
 selectedStatus=button.textContent
 document.querySelectorAll('.filters button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
 rows($('.filter').value)
}
function rows(q){
 const t=page||1,head=[[],['Client','Invoice','Due date','Status','Amount'],['Expense','Category','Date','Amount'],['Client','Email','Invoices','Outstanding']][t]
 let list=t===3?db.clients:(t===1?db.bills:db.costs).filter(b=>month==='all'||inMonth(b.date,month)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id)
 if(page===1&&selectedStatus!=='All')list=list.filter(b=>selectedStatus==='Unpaid'?!b.paid:statusOf(b)===selectedStatus)
 if(!page)list=list.slice(0,5)
 const body=list.map(b=>{
 const c=t===1?db.clients.find(c=>c.id===b.client):b,inv=db.bills.filter(x=>x.client===b.id)
 const fields=t===1?[avatar(c),'INV-'+b.id,short(b.due),'<span class="badge '+(b.paid?'">Paid':b.due<today?'bad">Overdue':'wait">Pending')+'</span>',money(b.amount)]:t===2?[esc(b.name),b.category,short(b.date),money(b.amount)]:[avatar(b),esc(b.email),inv.length,money(sum(inv.filter(x=>!x.paid)))]
 if(!fields.join(' ').replace(/<[^>]*>/g,'').toLowerCase().includes(q.toLowerCase()))return ''
 return '<tr tabindex="0" onclick="edit('+t+','+b.id+')" onkeydown="if(event.key===&quot;Enter&quot;)this.click()">'+fields.map((v,i)=>'<td class="'+(i===fields.length-1?'number':'')+'">'+v+'</td>').join('')+'</tr>'
 }).join('')
 $('.scroll').innerHTML=body?'<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>':'<p class="empty">No matching records</p>'
}
function draw(){
 const tip=$('#tip');tip.hidden=true
 if(page)return
 const hist=Array.from({length:7},(_,i)=>stats(shift(i-6)))
 document.querySelectorAll('canvas').forEach(el=>{
 const big=el.classList.contains('cash'),w=el.clientWidth,h=el.clientHeight,ctx=el.getContext('2d'),ratio=devicePixelRatio
 el.width=w*ratio;el.height=h*ratio;ctx.scale(ratio,ratio)
 const idx=big?[0,1]:[+el.dataset.i],all=hist.flatMap(a=>idx.map(i=>a[i])),lo=big?0:Math.min(...all),hi=big?Math.max(4000,Math.ceil(Math.max(...all)/4000)*4000):Math.max(...all)
 const left=big?48:1,right=big?w-19:w-1,top=big?12:6,end=big?h-32:h-6,step=(right-left)/6,x=i=>left+i*step,y=v=>end-(v-lo)/(hi-lo||1)*(end-top)
 if(big){
 const style=getComputedStyle(document.body);ctx.font='13px DM, sans-serif';ctx.fillStyle=style.getPropertyValue('--muted');ctx.strokeStyle=style.getPropertyValue('--line')
 for(let j=0;j<=4;j++){const v=hi*j/4;ctx.fillText(v?'$'+v/1000+'k':'$0',0,y(v)+4);ctx.beginPath();ctx.setLineDash([4,4]);ctx.moveTo(left,y(v));ctx.lineTo(right,y(v));ctx.stroke()}
 ctx.setLineDash([]);ctx.textAlign='center'
 hist.forEach((a,i)=>{if(w>320||i%2===0)ctx.fillText(label(shift(i-6),'short').slice(0,3),x(i),h-4)})
 el.onpointermove=e=>{const i=Math.max(0,Math.min(6,Math.round((e.offsetX-left)/step)));tip.hidden=false;tip.style.left=Math.min(innerWidth-190,e.clientX+10)+'px';tip.style.top=Math.max(0,e.clientY-105)+'px';tip.innerHTML=label(shift(i-6))+'<br>Revenue '+money(hist[i][0])+'<br>Expenses '+money(hist[i][1])}
 el.onpointerleave=()=>tip.hidden=true
 }
 idx.forEach(j=>{
 const color=colors[j],line=new Path2D()
 hist.forEach((v,i)=>{if(!i)line.moveTo(x(i),y(v[j]));else line.bezierCurveTo(x(i-.55),y(hist[i-1][j]),x(i-.45),y(v[j]),x(i),y(v[j]))})
 ctx.strokeStyle=color;ctx.lineWidth=big?3:2;ctx.stroke(line)
 line.lineTo(right,end+3);line.lineTo(left,end+3);line.closePath()
 const g=ctx.createLinearGradient(0,top,0,end);g.addColorStop(0,color+'44');g.addColorStop(1,color+'02');ctx.fillStyle=g;ctx.fill(line)
 if(big)hist.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v[j]),3.6,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='white';ctx.stroke()})
 })
 })
}
const dialog=$('dialog'),form=$('form')
function openForm(title,body){
 form.innerHTML='<div class="flex"><h2>'+title+'</h2><button type="button" aria-label="Close" onclick="dialog.close()">✕</button></div>'+body
 dialog.showModal()
}
function edit(t,id){
 let list=[null,db.bills,db.costs,db.clients][t],old=list.find(x=>x.id===id),date=month==='all'||month===period(0)||t===3?today:month+'-01',b=old||{date,due:date}
 if(t===1&&!db.clients.length){edit(3);return}
 function input(key,title,type='text',opts){
 return '<label>'+title+(opts?'<select name="'+key+'">'+opts.map(([v,l])=>option(v,l).replace('<option ','<option '+(v===b[key]?'selected ':''))).join('')+'</select>':'<input name="'+key+'" type="'+type+'" value="'+esc(b[key]||'')+'" '+(key==='email'||key==='paid'?'':'required ')+(type==='number'?'min="0.01" max="9999999" step="0.01"':'maxlength="70"')+(type==='date'&&key!=='due'?' max="'+today+'"':'')+'>')+'</label>'
 }
 const fields=t===1?input('client','Client','',db.clients.map(c=>[c.id,c.name]))+input('amount','Amount ($)','number')+input('date','Issue date','date')+input('due','Due date','date')+input('paid','Payment date (leave blank if unpaid)','date')+(!b.paid?'<button id="pay" type="button">Set payment date to today</button>':''):t===2?input('name','Description')+input('category','Category','',cats.map(c=>[c,c]))+input('amount','Amount ($)','number')+input('date','Date','date'):input('name','Client name')+input('email','Email (optional)','email')
 openForm((id?'Edit ':'New ')+['','invoice','expense','client'][t],fields+'<div class="flex">'+(id?'<button type="button" id="remove">Delete</button>':'<span></span>')+'<button class="primary">Save '+['','invoice','expense','client'][t]+'</button></div>')
 if(t===1&&!b.paid)$('#pay').onclick=()=>{form.elements.paid.value=today}
 if(id)$('#remove').onclick=()=>{
 if(t===3&&db.bills.some(x=>x.client===id))return alert('Reassign this client’s invoices before deleting.')
 if(confirm('Delete this record?')){list.splice(list.indexOf(old),1);save()}
 }
 form.onsubmit=e=>{
 e.preventDefault();const v=Object.fromEntries(new FormData(form))
 if(t!==1){v.name=v.name.trim();if(!v.name)return alert('Enter a name or description.')}
 if(t===1){v.client=Number(v.client);if(v.due<v.date||v.paid&&v.paid<v.date)return alert('Due and payment dates cannot precede the issue date.')}
 if(t!==3){v.amount=Number(v.amount);if(month!=='all')month=v.date.slice(0,7)}
 if(t===1&&selectedStatus!=='All'&&!(selectedStatus==='Unpaid'&&!v.paid)&&selectedStatus!==statusOf(v))selectedStatus='All'
 if(id)Object.assign(old,v);else list.unshift({...v,id:Math.max(t===1?1000:0,...list.map(x=>x.id))+1})
 save()
 }
}
function save(){localStorage.setItem('ledger1',JSON.stringify(db));dialog.close();render()}
$('#prefs').onclick=()=>{
 openForm('Demo workspace','<p>Northstar Studio uses sample data. Edits stay in this browser. Revenue counts payments received in the selected month. Expenses count on their recorded dates.</p><button type="button" id="export">Export financial activity (.csv)</button><button id="reset" type="button">Reset demo data</button>')
 form.onsubmit=e=>e.preventDefault()
 $('#reset').onclick=()=>{if(confirm('Replace all local records with the sample data?')){db=demo();month=period(0);selectedStatus='All';save()}}
 $('#export').onclick=()=>{
 const rows=[['Type','Name','Amount USD','Recorded','Due','Paid'],...db.bills.map(b=>['Invoice '+b.id,db.clients.find(c=>c.id===b.client).name,b.amount,b.date,b.due,b.paid]),...db.costs.map(c=>[c.category,c.name,c.amount,c.date,'',''])]
 const csv=rows.map(r=>r.map(v=>'"'+(/^[\s=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Ledgerly.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
window.addEventListener('resize',draw)
render();document.fonts.ready.then(draw)
