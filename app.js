const KEY='dryer-monitor-v1';
const seedResins=[
{name:'PP+GF30 Hostacom G3R11',code:'1670722202',target:null,min:null,max:null},
{name:'PP+TD40 Hostacom 642X',code:'1670822114',target:null,min:null,max:null},
{name:'PA6+GF30% BKV30 H2.0',code:'1673522012',target:null,min:null,max:null},
{name:'PP+TD20 Hostacom 1103',code:'1670822118',target:null,min:null,max:null},
{name:'PP+EPDM Santoprene',code:'1679722211',target:null,min:null,max:null},
{name:'PA66+GF35% AKV30 H2.0',code:'1673322040',target:null,min:null,max:null}
];
const initial=()=>({dryers:Array.from({length:10},(_,i)=>'Dryer '+String(i+1).padStart(2,'0')),resins:seedResins,records:[],config:{}});
let db=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||initial()}catch{return initial()}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function el(id){return document.getElementById(id)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){el('toast').textContent=s;el('toast').style.display='block';setTimeout(()=>el('toast').style.display='none',2600)}
function today(){let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function nav(tab){document.querySelectorAll('.section').forEach(x=>x.classList.toggle('active',x.id===tab));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));render()}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>nav(b.dataset.tab));
function fillSelect(id,items,first=''){let s=el(id),old=s.value;s.innerHTML=(first?`<option value="">${first}</option>`:'')+items.map(x=>`<option value="${esc(typeof x==='string'?x:x.code)}">${esc(typeof x==='string'?x:x.name+(x.code?' · '+x.code:''))}</option>`).join('');if([...s.options].some(o=>o.value===old))s.value=old}
function resinByCode(code){return db.resins.find(r=>r.code===code)}
function dateFmt(d){return d?new Date(d+'T00:00:00').toLocaleDateString('th-TH'):''}
function alerts(){let a=[];const t=today();db.dryers.forEach(d=>{if(!db.records.some(r=>r.dryer===d&&r.date===t))a.push({type:'warn',msg:d+' ยังไม่มีบันทึกวันนี้'})});db.records.forEach(r=>{let x=resinByCode(r.resinCode);if(x&&x.min!=null&&r.temperature<x.min)a.push({type:'bad',msg:r.dryer+' อุณหภูมิต่ำกว่าเกณฑ์ ('+r.temperature+'°C)' });if(x&&x.max!=null&&r.temperature>x.max)a.push({type:'bad',msg:r.dryer+' อุณหภูมิสูงกว่าเกณฑ์ ('+r.temperature+'°C)'})});
db.dryers.forEach(d=>{let last=db.records.filter(r=>r.dryer===d).sort((a,b)=>b.date.localeCompare(a.date))[0];if(last){let days=(new Date(t)-new Date(last.date+'T00:00:00'))/86400000;if(days>2)a.push({type:'warn',msg:d+' ไม่มีบันทึกเกิน 2 วัน: ตรวจสอบสถานะและปิดเครื่องตาม WI'})}});return a}
function render(){
fillSelect('entryDryer',db.dryers);fillSelect('entryResin',db.resins.map(r=>({name:r.name,code:r.code})));
fillSelect('filterDryer',db.dryers,'ทั้งหมด');fillSelect('filterResin',db.resins.map(r=>({name:r.name,code:r.code})),'ทั้งหมด');
el('kpiDryers').textContent=db.dryers.length;let todays=db.records.filter(r=>r.date===today());el('kpiToday').textContent=todays.length;el('kpiPending').textContent=Math.max(0,db.dryers.length-new Set(todays.map(r=>r.dryer)).size);el('kpiAlerts').textContent=alerts().length;
el('dryerStatus').innerHTML=db.dryers.map(d=>{let r=todays.filter(x=>x.dryer===d).slice(-1)[0];return `<div class="card"><b>${esc(d)}</b><div style="margin-top:7px">${r?'<span class="pill ok">บันทึกแล้ว</span>':'<span class="pill warn">รอบันทึก</span>'}</div><div class="muted" style="margin-top:5px">${r?esc(r.resinName)+' · '+r.temperature+'°C':'ยังไม่มีข้อมูลวันนี้'}</div></div>`}).join('');
let latest=[...db.records].sort((a,b)=>(b.date+b.createdAt).localeCompare(a.date+a.createdAt)).slice(0,8);el('latestRows').innerHTML=latest.map(r=>`<tr><td>${dateFmt(r.date)}</td><td>${esc(r.dryer)}</td><td>${esc(r.resinName)}</td><td>${r.temperature}°C</td><td>${r.startTime}</td><td>${r.readyTime}</td><td>${esc(r.operator)}</td></tr>`).join('')||'<tr><td colspan="7">ยังไม่มีข้อมูล</td></tr>';
renderHistory();renderDryers();renderResins();renderReport();
}
function renderHistory(){let rows=filteredRecords();el('historyRows').innerHTML=rows.map(r=>`<tr><td>${dateFmt(r.date)}</td><td>${esc(r.dryer)}</td><td>${esc(r.resinName)}</td><td>${r.heatType}</td><td>${r.startTime}</td><td>${r.readyTime}</td><td>${r.temperature}</td><td>${esc(r.operator)}</td><td><div class="actions"><button class="small" onclick="editRecord('${r.id}')">แก้ไข</button><button class="small danger" onclick="deleteRecord('${r.id}')">ลบ</button></div></td></tr>`).join('')||'<tr><td colspan="9">ไม่พบข้อมูล</td></tr>'}
function filteredRecords(){let from=el('filterFrom').value,to=el('filterTo').value,d=el('filterDryer').value,r=el('filterResin').value;return [...db.records].filter(x=>(!from||x.date>=from)&&(!to||x.date<=to)&&(!d||x.dryer===d)&&(!r||x.resinCode===r)).sort((a,b)=>b.date.localeCompare(a.date))}
el('applyFilter').onclick=renderHistory;el('clearFilter').onclick=()=>{['filterFrom','filterTo','filterDryer','filterResin'].forEach(x=>el(x).value='');renderHistory()};
el('entryDate').value=today();
el('entryForm').onsubmit=e=>{e.preventDefault();let code=el('entryResin').value,x=resinByCode(code),id=el('editId').value;let r={id:id||crypto.randomUUID(),date:el('entryDate').value,dryer:el('entryDryer').value,resinCode:code,resinName:x?.name||'',heatType:el('heatType').value,startTime:el('startTime').value,readyTime:el('readyTime').value,temperature:Number(el('temperature').value),operator:el('operator').value.trim(),remarks:el('remarks').value.trim(),createdAt:new Date().toISOString(),createdBy:el('operator').value.trim()};
if(!r.dryer||!code||!r.operator||!r.startTime||!r.readyTime||!Number.isFinite(r.temperature)){toast('กรุณากรอกข้อมูลให้ครบ');return}
if(r.readyTime<r.startTime&&!r.remarks.toLowerCase().includes('ข้ามวัน')){toast('เวลาพร้อมใช้ก่อนเวลาเริ่ม กรุณาระบุหมายเหตุกรณีข้ามวัน');return}
if(x?.min!=null&&r.temperature<x.min||x?.max!=null&&r.temperature>x.max){if(!confirm('อุณหภูมิอยู่นอกช่วงเกณฑ์ที่กำหนด ต้องการบันทึกต่อหรือไม่?'))return}
if(id){let i=db.records.findIndex(q=>q.id===id);if(i>=0)db.records[i]={...db.records[i],...r}}else db.records.push(r);save();resetForm();nav('history');toast('บันทึกข้อมูลแล้ว')};
function resetForm(){el('entryForm').reset();el('editId').value='';el('entryDate').value=today()}
el('resetEntry').onclick=resetForm;
window.editRecord=id=>{let r=db.records.find(x=>x.id===id);if(!r)return;nav('entry');el('editId').value=r.id;['entryDate','entryDryer','entryResin','heatType','startTime','readyTime','temperature','operator','remarks'].forEach((k,i)=>el(k).value=[r.date,r.dryer,r.resinCode,r.heatType,r.startTime,r.readyTime,r.temperature,r.operator,r.remarks][i])};
window.deleteRecord=id=>{if(confirm('ยืนยันลบรายการนี้?')){db.records=db.records.filter(r=>r.id!==id);save();toast('ลบรายการแล้ว')}};
el('addDryer').onclick=()=>{let n=el('newDryer').value.trim();if(!n)return;if(db.dryers.includes(n)){toast('มีชื่อเครื่องนี้แล้ว');return}db.dryers.push(n);el('newDryer').value='';save()};
function renderDryers(){el('dryerList').innerHTML=db.dryers.map(d=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:9px 0"><b>${esc(d)}</b><button class="small danger" onclick="removeDryer('${encodeURIComponent(d)}')">ลบ</button></div>`).join('')}
window.removeDryer=s=>{let d=decodeURIComponent(s);if(db.records.some(r=>r.dryer===d)){toast('เครื่องนี้มีประวัติ ไม่สามารถลบได้');return}if(confirm('ลบ '+d+' ?')){db.dryers=db.dryers.filter(x=>x!==d);save()}};
el('addResin').onclick=()=>{let name=el('newResinName').value.trim(),code=el('newResinCode').value.trim();if(!name||!code){toast('กรอกชื่อและรหัส Resin');return}if(db.resins.some(r=>r.code===code)){toast('รหัส Resin ซ้ำ');return}let num=id=>el(id).value===''?null:Number(el(id).value);let target=num('newResinTarget'),min=num('newResinMin'),max=num('newResinMax');if(min!=null&&max!=null&&min>max){toast('ค่าต่ำสุดต้องไม่มากกว่าค่าสูงสุด');return}db.resins.push({name,code,target,min,max});['newResinName','newResinCode','newResinTarget','newResinMin','newResinMax'].forEach(id=>el(id).value='');save();toast('เพิ่ม Resin แล้ว')};
function renderResins(){el('resinList').innerHTML=db.resins.map(r=>`<div class="card" style="margin-top:8px"><div class="row" style="justify-content:space-between"><div><b>${esc(r.name)}</b><div class="muted">${esc(r.code)}</div></div><button class="small secondary" onclick="editResin('${encodeURIComponent(r.code)}')">ตั้งเกณฑ์</button></div><div class="muted" style="margin-top:8px">เป้าหมาย: ${r.target??'ไม่กำหนด'}°C · ช่วง: ${r.min??'—'} ถึง ${r.max??'—'}°C</div></div>`).join('')}
window.editResin=code=>{let r=resinByCode(decodeURIComponent(code));if(!r)return;let target=prompt('อุณหภูมิเป้าหมาย °C (เว้นว่างหากไม่กำหนด)',r.target??'');if(target===null)return;let min=prompt('อุณหภูมิต่ำสุด °C',r.min??'');if(min===null)return;let max=prompt('อุณหภูมิสูงสุด °C',r.max??'');if(max===null)return;r.target=target===''?null:Number(target);r.min=min===''?null:Number(min);r.max=max===''?null:Number(max);if(r.min!=null&&r.max!=null&&r.min>r.max){toast('ช่วงอุณหภูมิไม่ถูกต้อง');return}save()};
function reportRows(){let f=el('reportFrom').value,t=el('reportTo').value;return db.records.filter(r=>(!f||r.date>=f)&&(!t||r.date<=t)).sort((a,b)=>a.date.localeCompare(b.date))}
function renderReport(){let rows=reportRows();let count=rows.length,avg=count?rows.reduce((s,r)=>s+r.temperature,0)/count:0;el('reportSummary').innerHTML=`<div class="grid"><div class="card"><div class="muted">จำนวนบันทึก</div><div class="num">${count}</div></div><div class="card"><div class="muted">อุณหภูมิเฉลี่ย</div><div class="num">${count?avg.toFixed(1):'—'}°C</div></div></div><div class="tablewrap"><table><thead><tr><th>Dryer</th><th>จำนวนรายการ</th><th>สัดส่วน</th></tr></thead><tbody>${db.dryers.map(d=>{let n=rows.filter(r=>r.dryer===d).length;return `<tr><td>${esc(d)}</td><td>${n}</td><td><div class="chartbar"><span style="width:${count?n/count*100:0}%"></span></div></td></tr>`}).join('')}</tbody></table></div>`}
['reportFrom','reportTo'].forEach(id=>el(id).onchange=renderReport);
el('exportCsv').onclick=()=>{let rows=reportRows(),headers=['Date','Dryer No','Resin','Resin Code','Heat/Warm','Start Time','Ready Time','Temperature C','Operator','Remarks'];let data=rows.map(r=>[r.date,r.dryer,r.resinName,r.resinCode,r.heatType,r.startTime,r.readyTime,r.temperature,r.operator,r.remarks]);let csv='\ufeff'+[headers,...data].map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');download(csv,'dryer-report-'+today()+'.csv','text/csv;charset=utf-8');};
el('printPdf').onclick=()=>{nav('reports');window.print()};
function download(content,name,type){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
el('saveConfig').onclick=()=>{db.config.url=el('sbUrl').value.trim();db.config.key=el('sbKey').value.trim();save();toast('บันทึกค่าแล้ว · ต้องพัฒนาและทดสอบการเชื่อมต่อก่อนใช้งานจริง')};
el('backup').onclick=()=>download(JSON.stringify(db,null,2),'dryer-backup-'+today()+'.json','application/json');
el('restoreFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.dryers)||!Array.isArray(x.resins)||!Array.isArray(x.records))throw Error();if(confirm('นำเข้าข้อมูลและแทนที่ข้อมูลปัจจุบัน?')){db=x;save();toast('นำเข้าข้อมูลแล้ว')}}catch{toast('ไฟล์ไม่ถูกต้อง')}e.target.value=''};
el('clearData').onclick=()=>{if(confirm('ลบข้อมูลทั้งหมดในเบราว์เซอร์นี้? แนะนำสำรองข้อมูลก่อน')){db=initial();save();toast('ล้างข้อมูลแล้ว')}};
el('syncStatus').textContent='โหมดทดลองในเครื่อง · ยังไม่เชื่อมฐานข้อมูลกลาง';
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();