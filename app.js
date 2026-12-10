const $=id=>document.getElementById(id);
let generatedPdfUrl='';
function invalidatePdf(){
  if(generatedPdfUrl){URL.revokeObjectURL(generatedPdfUrl);generatedPdfUrl='';}
}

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
let LOCKED=false, SIGNED=false;
function render(){
  const amt=parseInt(($('amount').value||'0').replace(/\D/g,''),10)||0;
  $('o-cn').textContent=amt? toCN(amt):'';
  $('o-num').textContent=amt.toLocaleString('en-US');
  const [dy,dm,dd]=roc($('due').value); $('o-dy').textContent=dy;$('o-dm').textContent=dm;$('o-dd').textContent=dd;
  const [iy,im,id]=roc($('issue').value);
  $('o-issue-year').textContent=iy;$('o-issue-month').textContent=iy?im:'';$('o-issue-day').textContent=iy?id:'';
  const [cy,cm,cd]=roc($('contract').value); $('o-cy').textContent=cy;$('o-cm').textContent=cm;$('o-cd').textContent=cd;
  $('o-payee').textContent=$('payee').value;
  $('o-place').textContent=$('place').value;
  $('o-addr').textContent=$('addr').value;
  $('s-date').textContent=iy?`民國${iy}年${im}月${id}日`:'';
  $('s-amt').textContent=amt?'NT$ '+amt.toLocaleString('en-US'):'';
  $('s-payee').textContent=$('payee').value;
  $('s-place').textContent=$('place').value;
  $('s-note').textContent=cy?`擔保民國${cy}年${cm}月${cd}日借款契約`:'';
  $('s-y').textContent=iy; $('s-m').textContent=im; $('s-d').textContent=id;
  $('o-no').textContent='';
  $('s-no').textContent='';
  checkIssues();
}
function updateBankOtherVisibility(){ $('bankOtherField').hidden=$('bankName').value!=='other'; }
function handleFormValueChange(i){
  invalidatePdf();
  if(SIGNED && i.id!=='agree'){clearSig(); $('issues').dataset.note='內容已變更，原簽名已清除，請重新簽名。';}
  if(i.id==='bankName')updateBankOtherVisibility();
  render();updateExportAvailability();
}
document.querySelectorAll('#f input:not([type="file"])').forEach(i=>i.addEventListener('input',()=>handleFormValueChange(i)));
$('bankName').addEventListener('change',()=>handleFormValueChange($('bankName')));

/* ---- local identity-photo preview (never uploaded or persisted) ---- */
const photoInput=$('proofPhoto'), photoPreview=$('photoPreview'), photoImage=$('photoImage'), photoStatus=$('photoStatus');
let photoUrl='';
function resetPhotoPreview(message='尚未選取照片。'){
  if(photoUrl){URL.revokeObjectURL(photoUrl);photoUrl='';}
  photoImage.removeAttribute('src'); photoPreview.hidden=true; photoStatus.textContent=message;
}
function clearPhoto(message='尚未選取照片。'){resetPhotoPreview(message);photoInput.value='';checkIssues();updateExportAvailability();}
function updateExportAvailability(){
  const hasPhoto=Boolean(photoInput.files&&photoInput.files[0]&&photoImage.naturalWidth);
  const ready=hasPhoto&&SIGNED&&LOCKED;
  $('sharePdf').disabled=!ready;$('downloadPdf').disabled=!ready;
  if(!ready)invalidatePdf();
  if(!photoInput.files||!photoInput.files[0])$('exportStatus').textContent='請先選取持證照片、完成簽名並鎖定本票。';
  else if(!photoImage.naturalWidth)$('exportStatus').textContent='正在載入持證照片…';
  else if(!SIGNED)$('exportStatus').textContent='照片已就緒，請完成簽名並確認條款。';
  else if(!LOCKED)$('exportStatus').textContent='簽名完成，請按「確認簽署並鎖定」後即可產生 PDF。';
  else if(!generatedPdfUrl)$('exportStatus').textContent='照片與簽署已鎖定，可以產生或分享 PDF。';
}
photoInput.addEventListener('change',()=>{
  invalidatePdf();
  const file=photoInput.files && photoInput.files[0];
  resetPhotoPreview();
  updateExportAvailability();
  if(!file)return;
  if(!file.type.startsWith('image/')){clearPhoto('檔案格式不支援，請選擇圖片。');return;}
  if(file.size>10*1024*1024){clearPhoto('照片超過 10 MB，請選擇較小的圖片。');return;}
  photoUrl=URL.createObjectURL(file);
  photoImage.onload=()=>{
    photoPreview.hidden=false;
    photoStatus.textContent=`已選取：${file.name}（${(file.size/1024/1024).toFixed(2)} MB）。僅在此頁面預覽。`;
    checkIssues();updateExportAvailability();
  };
  photoImage.onerror=()=>{clearPhoto('無法讀取這張圖片，請換一個檔案。');checkIssues();};
  photoImage.src=photoUrl;
});
$('clearPhoto').addEventListener('click',()=>{invalidatePdf();clearPhoto();checkIssues();});

/* ---- local two-page PDF export and system sharing ---- */
const PDF_W=842, PDF_H=595;
function getPdfFilename(){
  const issueDate=$('issue').value.replace(/-/g,'')||'未填日期';
  const issuer=$('name').value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/[. ]+$/g,'')||'未命名';
  return `${issueDate}-${issuer}-借款本票.pdf`;
}
const encoder=new TextEncoder();
const pdfBytes=text=>encoder.encode(text);
function waitForImage(img){
  if(img.complete&&img.naturalWidth)return Promise.resolve();
  return new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('圖片無法讀取。'));});
}
function configurePdfCaptureLayout(clone){
  const note=clone.getElementById('note');if(!note)return;
  const page=clone.getElementById('pdfCapture'),statement=clone.getElementById('loanStatement');
  page.style.width='1140px';page.style.height='806px';page.style.display='block';page.style.overflow='visible';page.style.background='#fff';
  statement.hidden=false;statement.style.display='block';statement.style.boxSizing='border-box';statement.style.height='360px';statement.style.marginTop='16px';statement.style.padding='20px 28px';statement.style.borderTop='1px solid #6f9c7b';statement.style.color='#1d2a22';statement.style.fontFamily='"Noto Sans TC", "Microsoft JhengHei", sans-serif';statement.style.fontSize='15px';statement.style.lineHeight='1.5';statement.style.letterSpacing='.02em';
  note.style.margin='0';
  const stub=note.querySelector('.stub'),ticket=note.querySelector('.ticket');
  note.style.display='flex';note.style.gridTemplateColumns='none';
  stub.style.flex='0 0 236px';stub.style.width='236px';
  ticket.style.flex='1 1 auto';ticket.style.width='904px';
  const inner=ticket.querySelector('.inner'),[emb,main,side]=inner.children;
  inner.style.display='flex';inner.style.gridTemplateColumns='none';
  emb.style.display='flex';emb.style.flex='0 0 150px';emb.style.width='150px';emb.style.alignItems='center';emb.style.justifyContent='center';
  main.style.flex='1 1 auto';main.style.minWidth='0';
  side.style.display='flex';side.style.flex='0 0 116px';side.style.width='116px';side.style.flexDirection='column';side.style.overflow='hidden';
  side.querySelector('.hd').style.flex='none';
  const sideCols=side.querySelector('.cols');sideCols.style.flex='1';sideCols.style.minHeight='0';sideCols.style.display='block';sideCols.style.position='relative';
  const columnsWidth=sideCols.getBoundingClientRect().width,columnsHeight=sideCols.getBoundingClientRect().height;
  const columnsCanvas=clone.createElement('canvas'),renderScale=2;
  columnsCanvas.width=Math.ceil(columnsWidth*renderScale);columnsCanvas.height=Math.ceil(columnsHeight*renderScale);
  columnsCanvas.style.cssText=`position:absolute;inset:0;display:block;width:${columnsWidth}px;height:${columnsHeight}px`;
  const columnsContext=columnsCanvas.getContext('2d');columnsContext.scale(renderScale,renderScale);columnsContext.fillStyle='#1d2a22';columnsContext.textAlign='center';columnsContext.textBaseline='middle';
  const centerX=columnsWidth/2,dateX=centerX-12,descriptionX=centerX+12,lineHeight=15;
  const descriptionText='此票背書人免作拒絕事由通知義務';
  const dateTokens=[...'本票係擔保民國',clone.getElementById('o-cy').textContent,'年',clone.getElementById('o-cm').textContent,'月',clone.getElementById('o-cd').textContent,'日',...'借款契約之債務'];
  const sharedTop=Math.max(lineHeight/2,(columnsHeight-Math.max(descriptionText.length,dateTokens.length)*lineHeight)/2+lineHeight/2);
  columnsContext.font='13px "Noto Serif TC", "PMingLiU", "Microsoft JhengHei", serif';
  [...descriptionText].forEach((character,index)=>columnsContext.fillText(character,descriptionX,sharedTop+index*lineHeight));
  let dateY=sharedTop;
  for(const token of dateTokens){
    if(!token)continue;
    if(/^\d+$/.test(token)){
      columnsContext.strokeStyle='#4f7a5c';columnsContext.lineWidth=.7;columnsContext.beginPath();columnsContext.moveTo(dateX-8,dateY-6);columnsContext.lineTo(dateX-8,dateY+6);columnsContext.stroke();
      columnsContext.font='600 11px "Noto Serif TC", "PMingLiU", serif';columnsContext.fillText(token,dateX,dateY,16);
    }else{
      columnsContext.font='12px "Noto Serif TC", "PMingLiU", "Microsoft JhengHei", serif';
      for(const character of token){columnsContext.fillText(character,dateX,dateY);dateY+=lineHeight;}
      continue;
    }
    dateY+=lineHeight;
  }
  sideCols.replaceChildren(columnsCanvas);
  const party=main.querySelector('.party'),[issuer,signature,address,addressValue]=party.children;
  party.style.display='flex';party.style.columnGap='8px';
  signature.style.flex='0 0 200px';address.style.flex='none';addressValue.style.flex='1 1 auto';addressValue.style.minWidth='0';
}
async function elementToJpeg(element,scale=2,heightOverride=0){
  for(const img of element.querySelectorAll('img'))if(img.src)await waitForImage(img);
  if(document.fonts?.ready)await document.fonts.ready;
  if(typeof window.html2canvas!=='function')throw new Error('PDF 版面元件尚未載入，請重新整理頁面後再試。');
  const bounds=element.getBoundingClientRect(),width=Math.ceil(bounds.width),height=heightOverride||Math.ceil(bounds.height);
  const canvas=await window.html2canvas(element,{
    scale,backgroundColor:'#fbfdf9',logging:false,width,height,
    onclone:configurePdfCaptureLayout
  });
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('本票票面轉檔失敗。')),'image/jpeg',.92)).catch(()=>{throw new Error('本票畫面仍無法匯出，請重新整理頁面後再試。');});
  return {bytes:new Uint8Array(await blob.arrayBuffer()),width:canvas.width,height:canvas.height};
}
function loanStatementText(){
  const [year,month,day]=roc($('loanDate').value);
  const amount=parseInt(($('amount').value||'0').replace(/\D/g,''),10)||0;
  const payee=$('payee').value.trim()||'受款人';
  const bank=$('bankName').value==='other'?$('bankOther').value.trim():$('bankName').value;
  return `本票係擔保發票人於民國${year}年${month}月${day}日向${payee}借款新臺幣${amount.toLocaleString('en-US')}元之債務，借款已由受款人以轉帳方式匯入發票人${bank}帳戶（帳號末五碼${$('accountLast5').value.trim()}）。`;
}
async function photoToJpeg(){
  const file=photoInput.files&&photoInput.files[0];
  if(!file||!photoImage.naturalWidth)throw new Error('請先選取一張有效的本人持證照片。');
  await waitForImage(photoImage);
  const maxEdge=2400, factor=Math.min(1,maxEdge/Math.max(photoImage.naturalWidth,photoImage.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(photoImage.naturalWidth*factor));canvas.height=Math.max(1,Math.round(photoImage.naturalHeight*factor));
  const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(photoImage,0,0,canvas.width,canvas.height);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('持證照片轉檔失敗。')),'image/jpeg',.9));
  return {bytes:new Uint8Array(await blob.arrayBuffer()),width:canvas.width,height:canvas.height};
}
function joinBytes(chunks){
  const length=chunks.reduce((sum,chunk)=>sum+chunk.length,0), joined=new Uint8Array(length);let offset=0;
  for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.length;}
  return joined;
}
function fittedImage(image){
  const scale=Math.min((PDF_W-40)/image.width,(PDF_H-40)/image.height),width=image.width*scale,height=image.height*scale;
  return {width,height,x:(PDF_W-width)/2,y:(PDF_H-height)/2};
}
function imageObject(id,image){
  const head=pdfBytes(`${id} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`);
  return joinBytes([head,image.bytes,pdfBytes('\nendstream\nendobj\n')]);
}
function contentObject(id,imageId,image){
  const box=fittedImage(image),stream=pdfBytes(`q\n${box.width.toFixed(2)} 0 0 ${box.height.toFixed(2)} ${box.x.toFixed(2)} ${box.y.toFixed(2)} cm\n/Im0 Do\nQ\n`);
  return joinBytes([pdfBytes(`${id} 0 obj\n<< /Length ${stream.length} >>\nstream\n`),stream,pdfBytes(`endstream\nendobj\n`)]);
}
function buildTwoPagePdf(photo,note){
  const chunks=[new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10])],offsets=new Array(9).fill(0);let length=chunks[0].length;
  const add=(id,bytes)=>{offsets[id]=length;chunks.push(bytes);length+=bytes.length;};
  add(1,pdfBytes('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'));
  add(2,pdfBytes('2 0 obj\n<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>\nendobj\n'));
  add(3,pdfBytes('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 7 0 R >> >> /Contents 4 0 R >>\nendobj\n'));
  add(4,contentObject(4,7,photo));
  add(5,pdfBytes('5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 8 0 R >> >> /Contents 6 0 R >>\nendobj\n'));
  add(6,contentObject(6,8,note));
  add(7,imageObject(7,photo));add(8,imageObject(8,note));
  const xrefOffset=length,xref=`xref\n0 9\n0000000000 65535 f \n${offsets.slice(1).map(offset=>`${String(offset).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size 9 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  chunks.push(pdfBytes(xref));return new Blob(chunks,{type:'application/pdf'});
}
function exposePdf(blob){
  invalidatePdf();generatedPdfUrl=URL.createObjectURL(blob);
}
async function makePdf(){
  $('loanStatement').textContent=loanStatementText();
  const photo=await photoToJpeg(),note=await elementToJpeg($('pdfCapture'),2,806);
  const blob=buildTwoPagePdf(photo,note),filename=getPdfFilename();exposePdf(blob);return new File([blob],filename,{type:'application/pdf'});
}
function downloadCurrentPdf(){
  const link=document.createElement('a');link.href=generatedPdfUrl;link.download=getPdfFilename();
  link.style.position='fixed';link.style.left='-10000px';document.body.appendChild(link);link.click();link.remove();
}
async function withExportButton(button,action){
  const buttons=[$('sharePdf'),$('downloadPdf')];buttons.forEach(item=>item.disabled=true);
  try{await action();}catch(error){$('exportStatus').textContent=error&&error.message?error.message:'PDF 產生失敗，請重試。';}
  finally{updateExportAvailability();}
}
$('sharePdf').addEventListener('click',()=>withExportButton($('sharePdf'),async()=>{
  $('exportStatus').textContent='正在本機產生兩頁 PDF…';
  const file=await makePdf();
  const shareable=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});
  if(!shareable){downloadCurrentPdf();$('exportStatus').textContent='PDF 已下載；請在 LINE 聊天訊息中附加檔案回傳。若未自動下載，請再按「下載 PDF」。';return;}
  try{
    await navigator.share({files:[file],title:'本票文件 PDF',text:'請將附件回傳至 LINE 聊天訊息。'});
    $('exportStatus').textContent='已開啟分享面板；請選擇 LINE 聊天訊息回傳附件。';
  }catch(error){
    if(error&&error.name==='AbortError'){$('exportStatus').textContent='分享已取消；PDF 已產生，可重新分享或下載。';return;}
    throw new Error('無法開啟系統分享面板。PDF 已產生，可重新分享或下載。');
  }
}));
$('downloadPdf').addEventListener('click',()=>withExportButton($('downloadPdf'),async()=>{
  $('exportStatus').textContent='正在本機產生兩頁 PDF…';
  await makePdf();downloadCurrentPdf();$('exportStatus').textContent='PDF 已下載；請在 LINE 聊天訊息中附加檔案回傳。若未自動下載，請再按「下載 PDF」。';
}));

/* ---- signature pad ---- */
const pad=$('pad'), ctx=pad.getContext('2d'); let drawing=false, last=null, dirty=false;
const signatureDialog=$('signatureDialog');
let signatureScrollY=0;
let signatureSnapshot=null;
function size(){
  const previous=document.createElement('canvas');
  if(pad.width>1&&pad.height>1){previous.width=pad.width;previous.height=pad.height;previous.getContext('2d').drawImage(pad,0,0);}
  const r=pad.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  pad.width=Math.max(1,r.width*dpr); pad.height=Math.max(1,r.height*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
  if(previous.width&&previous.height)ctx.drawImage(previous,0,0,previous.width,previous.height,0,0,r.width,r.height);
  ctx.lineWidth=4.6; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#1b2430';}
function openSignature(){
  if(LOCKED||signatureDialog.open)return;
  const canvas=document.createElement('canvas');canvas.width=pad.width;canvas.height=pad.height;
  if(canvas.width&&canvas.height)canvas.getContext('2d').drawImage(pad,0,0);
  signatureSnapshot={canvas,signed:SIGNED,image:$('o-sig').src};
  signatureScrollY=window.scrollY;
  document.body.style.setProperty('--signature-scroll-top',`-${signatureScrollY}px`);
  document.body.classList.add('signature-mode');
  signatureDialog.showModal();
  requestAnimationFrame(size);
}
function closeSignature(){if(signatureDialog.open)signatureDialog.close();}
function cancelSignature(){
  if(signatureSnapshot){
    ctx.clearRect(0,0,pad.width,pad.height);
    if(signatureSnapshot.signed&&signatureSnapshot.canvas.width&&signatureSnapshot.canvas.height)
      ctx.drawImage(signatureSnapshot.canvas,0,0,signatureSnapshot.canvas.width,signatureSnapshot.canvas.height,0,0,pad.width,pad.height);
    SIGNED=signatureSnapshot.signed;dirty=false;
    $('o-sig').hidden=!SIGNED;
    if(SIGNED)$('o-sig').src=signatureSnapshot.image;else $('o-sig').removeAttribute('src');
    $('signatureStatus').textContent=SIGNED?'已完成簽名。':'尚未簽名。';
    render();updateExportAvailability();
    signatureSnapshot=null;
  }
  closeSignature();
}
$('openSignature').addEventListener('click',openSignature);
signatureDialog.addEventListener('close',()=>{
  signatureSnapshot=null;
  document.body.classList.remove('signature-mode');
  document.body.style.removeProperty('--signature-scroll-top');
  window.scrollTo(0,signatureScrollY);
});
signatureDialog.addEventListener('cancel',cancelSignature);
$('cancelSignature').addEventListener('click',cancelSignature);
$('finishSignature').addEventListener('click',()=>{
  if(dirty)commit();
  if(!SIGNED){$('signatureStatus').textContent='請先在簽名框內簽名。';return;}
  signatureSnapshot=null;
  closeSignature();
});
function pt(e){const r=pad.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function commit(){ if(dirty){invalidatePdf();$('o-sig').src=pad.toDataURL('image/png');$('o-sig').hidden=false;SIGNED=true;dirty=false;$('signatureStatus').textContent='已完成簽名。';delete $('issues').dataset.note;render();updateExportAvailability();} }
pad.addEventListener('pointerdown',e=>{if(LOCKED)return;if(e.pointerType==='touch')e.preventDefault();drawing=true;last=pt(e);pad.setPointerCapture(e.pointerId)});
pad.addEventListener('pointermove',e=>{if(!drawing)return;if(e.pointerType==='touch')e.preventDefault();const p=pt(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;dirty=true});
pad.addEventListener('pointerup',()=>{drawing=false;commit()});
pad.addEventListener('pointercancel',()=>{drawing=false;commit()});
function clearSig(){invalidatePdf();ctx.clearRect(0,0,pad.width,pad.height);dirty=false;SIGNED=false;$('signatureStatus').textContent='尚未簽名。';$('o-sig').hidden=true;$('o-sig').removeAttribute('src');updateExportAvailability();}
$('clear').addEventListener('click',()=>{if(LOCKED)return;clearSig();render();});

/* ---- pre-signing checks ---- */
const REQ={amount:'金額',issue:'發票日',contract:'借款契約日期',loanDate:'借款日期',bankName:'發票人銀行名稱',accountLast5:'發票人銀行帳號末五碼',name:'發票人姓名',idno:'身分證統一編號',addr:'發票人地址'};
function checkIssues(){
  if(LOCKED)return;
  const out=[];
  const miss=Object.entries(REQ).filter(([k])=>!$(k).value.trim()).map(([,n])=>n);
  if(miss.length)out.push('尚未填寫：'+miss.join('、'));
  if($('bankName').value==='other'&&!$('bankOther').value.trim())out.push('尚未填寫：其他銀行名稱');
  const id=$('idno').value.trim().toUpperCase(); if(id&&!/^[A-Z][12]\d{8}$/.test(id))out.push('身分證統一編號格式不正確。');
  const accountLast5=$('accountLast5').value.trim();if(accountLast5&&!/^\d{5}$/.test(accountLast5))out.push('發票人銀行帳號末五碼須為 5 位數字。');
  if(!photoInput.files||!photoInput.files[0]||!photoImage.naturalWidth)out.push('尚未上傳有效的本人持證照片。');
  if($('issue').value&&$('due').value){const di=new Date($('issue').value), dd=new Date($('due').value);if(dd<di)out.push('到期日早於發票日。');}
  if(!SIGNED)out.push('發票人尚未簽名。');
  if(!$('agree').checked)out.push('尚未勾選確認條款。');
  $('lock').disabled=out.length>0;
  if($('issues').dataset.note)out.unshift($('issues').dataset.note);
  $('issues').innerHTML=out.map(x=>'<li>'+x.replace(/[<>&]/g,'')+'</li>').join('');
}

/* ---- lock ---- */
$('lock').addEventListener('click',()=>{
  checkIssues(); if($('lock').disabled)return;
  invalidatePdf();
  const now=new Date(); const ts=now.toLocaleString('zh-TW',{hour12:false,timeZone:'Asia/Taipei'});
  LOCKED=true;
  document.querySelectorAll('#f input, #f select, #clear, #clearPhoto, #openSignature').forEach(i=>i.disabled=true);
  pad.style.pointerEvents='none'; pad.style.opacity='.5';
  $('note').insertAdjacentHTML('beforeend','<div class="lockstamp" id="stamp">已簽署・內容鎖定<br>'+ts+'</div>');
  $('issues').innerHTML=''; $('lock').hidden=true; $('void').hidden=false;
  $('done').hidden=false; $('done').textContent='本票已簽署並鎖定。票面內容與簽名均不能再修改；如需更正，請作廢此張重新填寫。';
  updateExportAvailability();
});
$('void').addEventListener('click',()=>{
  LOCKED=false; $('stamp')?.remove();
  document.querySelectorAll('#f input, #f select, #clear, #clearPhoto, #openSignature').forEach(i=>i.disabled=false);
  pad.style.pointerEvents=''; pad.style.opacity='';
  clearSig(); clearPhoto(); $('agree').checked=false; $('lock').hidden=false; $('void').hidden=true; $('done').hidden=true; render();updateExportAvailability();
});
$('f').addEventListener('submit',e=>e.preventDefault());

function sample(){const pts=[[40,90],[70,40],[92,95],[118,45],[142,92],[165,58],[190,88],[225,50],[255,86],[290,68]];
  ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const [x,y]=pts[i],[px,py]=pts[i-1];ctx.quadraticCurveTo(px+10,py-20,x,y)}ctx.stroke();
  dirty=true;commit();}
function localToday(){const now=new Date();return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;}
updateBankOtherVisibility();
const today=localToday();$('issue').value=today;$('contract').value=today;$('loanDate').value=today;
size(); render();updateExportAvailability();
