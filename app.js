const $=id=>document.getElementById(id);

/* ---- ticket background: tiled ring pattern ---- */
(function(){
  const c=$('bg'), g=c.getContext('2d'), W=904, H=430;
  g.fillStyle='#e4f3e2'; g.fillRect(0,0,W,H);
  g.lineWidth=1;
  for(let y=14;y<H+20;y+=27) for(let x=14;x<W+20;x+=27){
    g.strokeStyle='rgba(70,150,95,.30)'; g.beginPath(); g.arc(x,y,12,0,7); g.stroke();
    g.strokeStyle='rgba(70,150,95,.20)'; g.beginPath(); g.arc(x,y,8.5,0,7); g.stroke();
    g.strokeStyle='rgba(70,150,95,.24)'; g.beginPath();
    for(let t=0;t<=Math.PI*2+.01;t+=.1){const r=3+2.2*Math.cos(4*t);const px=x+r*Math.cos(t),py=y+r*Math.sin(t);t?g.lineTo(px,py):g.moveTo(px,py);} g.stroke();
  }
  g.strokeStyle='#5d8b6a'; g.lineWidth=1; g.strokeRect(.5,.5,W-1,H-1);
})();

/* ---- emblem: dark green band with scrollwork, 本 / rosette seal / 票 ---- */
(function(){
  const c=$('rosette'), g=c.getContext('2d'); g.scale(2,2);
  const W=130,H=384,cx=65, DK='#2c5e3d', LT='#cfe8d3';
  // band
  g.fillStyle=DK; g.fillRect(28,8,74,H-16);
  // scrollwork leaves on both sides
  g.strokeStyle=DK; g.fillStyle=DK; g.lineWidth=2.2;
  const curl=(x,y,s,f)=>{g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+f*16*s,y-14*s,x+f*30*s,y+4*s,x+f*20*s,y+16*s);g.bezierCurveTo(x+f*12*s,y+24*s,x+f*4*s,y+12*s,x+f*12*s,y+8*s);g.stroke();};
  for(let y=24;y<H-10;y+=34){ curl(28,y,1,-1); curl(102,y+17,1,1); curl(28,y+17,.7,-1); curl(102,y,.7,1); }
  // inner light ornament on band
  g.strokeStyle='rgba(207,232,211,.55)'; g.lineWidth=1;
  for(let y=16;y<H-16;y+=12){ g.beginPath(); g.moveTo(34,y); g.bezierCurveTo(50,y-8,80,y+8,96,y); g.stroke(); }
  // seal
  const ring=(y,r)=>{g.fillStyle=LT;g.beginPath();g.arc(cx,y,r,0,7);g.fill();g.strokeStyle=DK;g.lineWidth=1.5;g.beginPath();g.arc(cx,y,r-3,0,7);g.stroke();};
  ring(H/2,40);
  g.strokeStyle=DK; g.lineWidth=.8;
  for(const [R,n] of [[30,10],[22,14],[13,7]]){g.beginPath();for(let t=0;t<=Math.PI*2+.01;t+=.004){const r=R*(.6+.4*Math.cos(n*t));t?g.lineTo(cx+r*Math.cos(t),H/2+r*Math.sin(t)):g.moveTo(cx+r*Math.cos(t),H/2+r*Math.sin(t));}g.stroke();}
  g.beginPath(); g.arc(cx,H/2,33,0,7); g.stroke();
  // 本 / 票 discs
  const ch=(t,y)=>{ring(y,20);g.fillStyle=DK;g.textAlign='center';g.textBaseline='middle';g.font='600 22px "Noto Serif TC","Songti TC",serif';g.fillText(t,cx,y+1);};
  const draw=()=>{ch('本',62);ch('票',H-62);};
  draw(); document.fonts && document.fonts.ready.then(draw);
})();

/* ---- amount in Chinese capitals ---- */
const D='零壹貳參肆伍陸柒捌玖', U=['','拾','佰','仟'], B=['','萬','億','兆'];
function toCN(n){
  n=Math.floor(Math.abs(n)); if(!n) return '零';
  const groups=[]; while(n>0){groups.push(n%10000); n=Math.floor(n/10000);}
  let s='';
  for(let g=groups.length-1; g>=0; g--){
    const v=groups[g];
    if(v===0){ if(s && !s.endsWith('零')) s+='零'; continue; }
    if(s && v<1000 && !s.endsWith('零')) s+='零';
    let part='', zero=false;
    for(let i=3;i>=0;i--){
      const d=Math.floor(v/Math.pow(10,i))%10;
      if(d){ if(zero && part) part+='零'; part+=D[d]+U[i]; zero=false; }
      else zero=true;
    }
    s+=part+B[g];
  }
  return s.replace(/零+$/,'');
}
function roc(v){const d=new Date(v+'T00:00:00'); if(isNaN(d)) return ['','',''];
  return [d.getFullYear()-1911, d.getMonth()+1, d.getDate()];}
function hash(str){let h=0x811c9dc5,out='';for(let k=0;k<4;k++){for(const c of str+k){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}out+=h.toString(16).padStart(8,'0')}return out;}
function maskId(s){return s.length>=10? s.slice(0,3)+'****'+s.slice(7):s}

let LOCKED=false, SIGNED=false;
function render(){
  const amt=parseInt(($('amount').value||'0').replace(/\D/g,''),10)||0;
  $('o-cn').textContent=amt? toCN(amt):'';
  $('o-num').textContent=amt.toLocaleString('en-US');
  const [dy,dm,dd]=roc($('due').value); $('o-dy').textContent=dy;$('o-dm').textContent=dm;$('o-dd').textContent=dd;
  const [iy,im,id]=roc($('issue').value); $('o-iy').textContent=iy;$('o-im').textContent=im;$('o-id2').textContent=id;
  const [cy,cm,cd]=roc($('contract').value); $('o-cy').textContent=cy;$('o-cm').textContent=cm;$('o-cd').textContent=cd;
  $('o-payee').textContent=$('payee').value;
  $('o-rate').textContent=$('rate').value; $('o-late').textContent=$('late').value;
  $('o-place').textContent=$('place').value;
  $('o-name').textContent=$('name').value; $('o-name2').textContent=$('name').value;
  $('o-id').textContent=maskId($('idno').value.toUpperCase());
  $('o-addr').textContent=$('addr').value;
  $('o-co').textContent=$('co').value; $('o-coaddr').textContent=$('coaddr').value;
  $('s-date').textContent=iy?`民國${iy}年${im}月${id}日`:'';
  $('s-amt').textContent=amt?'NT$ '+amt.toLocaleString('en-US'):'';
  $('s-payee').textContent=$('payee').value;
  $('s-place').textContent=$('place').value;
  $('s-note').textContent=cy?`擔保民國${cy}年${cm}月${cd}日借款契約`:'';
  $('s-y').textContent=iy; $('s-m').textContent=im; $('s-d').textContent=id;
  if(!LOCKED){$('o-ts').textContent='（簽署鎖定後產生）';}
  $('o-no').textContent=String(parseInt(hash([$('name').value,$('issue').value,amt].join('|')).slice(0,8),16)%1000000).padStart(6,'0');
  $('s-no').textContent=$('o-no').textContent;
  if(!LOCKED){$('o-hash').textContent='（簽署鎖定後產生）';}
  checkIssues();
}
document.querySelectorAll('#f input').forEach(i=>i.addEventListener('input',()=>{
  if(SIGNED && i.id!=='agree'){clearSig(); $('issues').dataset.note='內容已變更，原簽名已清除，請重新簽名。';}
  render();}));

/* ---- signature pad ---- */
const pad=$('pad'), ctx=pad.getContext('2d'); let drawing=false, last=null, dirty=false;
function size(){const r=pad.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  pad.width=Math.max(1,r.width*dpr); pad.height=Math.max(1,r.height*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.lineWidth=2.4; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#1b2430';}
function pt(e){const r=pad.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function commit(){ if(dirty){$('o-sig').src=pad.toDataURL('image/png');$('o-sig').hidden=false;SIGNED=true;delete $('issues').dataset.note;render();} }
pad.addEventListener('pointerdown',e=>{if(LOCKED)return;drawing=true;last=pt(e);pad.setPointerCapture(e.pointerId)});
pad.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;dirty=true});
pad.addEventListener('pointerup',()=>{drawing=false;commit()});
function clearSig(){ctx.clearRect(0,0,pad.width,pad.height);dirty=false;SIGNED=false;$('o-sig').hidden=true;$('o-sig').removeAttribute('src');}
$('clear').addEventListener('click',()=>{if(LOCKED)return;clearSig();render();});

/* ---- pre-signing checks ---- */
const REQ={payee:'受款人',amount:'金額',due:'到期日',issue:'發票日',place:'付款地',contract:'借款契約日期',name:'發票人姓名',idno:'身分證統一編號',addr:'發票人地址'};
function checkIssues(){
  if(LOCKED)return;
  const out=[];
  const miss=Object.entries(REQ).filter(([k])=>!$(k).value.trim()).map(([,n])=>n);
  if(miss.length)out.push('尚未填寫：'+miss.join('、'));
  const id=$('idno').value.trim().toUpperCase(); if(id&&!/^[A-Z][12]\d{8}$/.test(id))out.push('身分證統一編號格式不正確。');
  const di=new Date($('issue').value), dd=new Date($('due').value); if(!isNaN(di)&&!isNaN(dd)&&dd<di)out.push('到期日早於發票日。');
  const r=parseFloat($('rate').value); if(r>0.0438)out.push('利息每百元日息超過0.0438元（約年息16%）。');
  if(!SIGNED)out.push('發票人尚未簽名。');
  if(!$('agree').checked)out.push('尚未勾選確認條款。');
  $('lock').disabled=out.length>0;
  if($('issues').dataset.note)out.unshift($('issues').dataset.note);
  $('issues').innerHTML=out.map(x=>'<li>'+x.replace(/[<>&]/g,'')+'</li>').join('');
}

/* ---- lock ---- */
async function sha256(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return hash(t)+hash(t+'#')}}
$('lock').addEventListener('click',async()=>{
  checkIssues(); if($('lock').disabled)return;
  const fields={};document.querySelectorAll('#f input').forEach(i=>fields[i.id]=i.type==='checkbox'?i.checked:i.value);
  const now=new Date(); const ts=now.toLocaleString('zh-TW',{hour12:false,timeZone:'Asia/Taipei'});
  const digest=await sha256(JSON.stringify({fields,signature:$('o-sig').src,no:$('o-no').textContent,signedAt:now.toISOString()}));
  LOCKED=true;
  document.querySelectorAll('#f input, #clear').forEach(i=>i.disabled=true);
  pad.style.pointerEvents='none'; pad.style.opacity='.5';
  $('o-ts').textContent=ts+'（UTC+8）'; $('o-hash').textContent='SHA-256 '+digest;
  $('note').insertAdjacentHTML('beforeend','<div class="lockstamp" id="stamp">已簽署・內容鎖定<br>'+ts+'</div>');
  $('issues').innerHTML=''; $('lock').hidden=true; $('void').hidden=false;
  $('done').hidden=false; $('done').textContent='本票已簽署並鎖定（號碼 '+$('o-no').textContent+'）。票面內容與簽名均不能再修改；如需更正，請作廢此張重新填寫。';
});
$('void').addEventListener('click',()=>{
  LOCKED=false; $('stamp')?.remove();
  document.querySelectorAll('#f input, #clear').forEach(i=>i.disabled=false);
  pad.style.pointerEvents=''; pad.style.opacity='';
  clearSig(); $('agree').checked=false; $('lock').hidden=false; $('void').hidden=true; $('done').hidden=true; render();
});
$('f').addEventListener('submit',e=>e.preventDefault());

function sample(){const pts=[[40,90],[70,40],[92,95],[118,45],[142,92],[165,58],[190,88],[225,50],[255,86],[290,68]];
  ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const [x,y]=pts[i],[px,py]=pts[i-1];ctx.quadraticCurveTo(px+10,py-20,x,y)}ctx.stroke();
  dirty=true;commit();}
size(); render();
