import './style.css';
import {encryptDemo, signatureDemo, pixelPattern} from './crypto.js';
const $ = id => document.getElementById(id);
const colors = ['#0c180e','#137537','#50ca36','#d4ff42'];
const canvas = $('pixel');
const ctx = canvas.getContext('2d');
function draw(pattern) {
  pattern.forEach((v, i) => {ctx.fillStyle=colors[v];ctx.fillRect((i%8)*32,Math.floor(i/8)*32,32,32);});
}
draw(Array.from({length:64},(_,i)=>(i+Math.floor(i/8))%2));
function lines(output, items) {
  output.replaceChildren();
  for (const [label, value, tone] of items) {
    const row=document.createElement('div'); row.className='terminal-row';
    const k=document.createElement('span'); k.className='muted'; k.textContent=label;
    const v=document.createElement('span');v.className=tone||''; v.textContent=String(value);
    row.append(k,v);output.append(row);
  }
}
const state={};
function setup(kind, run, render) {
  const btn=$(kind+'-run'), copy=$(kind+'-copy'), output=$(kind+'-output');
  const original=btn.innerHTML;
  btn.addEventListener('click', async ()=>{
    btn.disabled=true;btn.textContent='Running…';copy.hidden=true; delete state[kind];
    output.textContent='$ Executing cryptographic operations…';
    try {
      await new Promise(requestAnimationFrame);
      const start=performance.now();
      const result=await run($(kind+'-message').value);
      const elapsed=(performance.now()-start).toFixed(1)+' ms';
      state[kind]=result;
      render(output,result,elapsed);
      copy.hidden=false;
    } catch(e) {lines(output,[['Experiment failed',e.message,'error']]);}
    finally {btn.disabled=false;btn.innerHTML=original;}
  });
  copy.addEventListener('click',async()=>{
    if(!state[kind]) return;
    try{await navigator.clipboard.writeText(JSON.stringify(state[kind],null,2));copy.textContent='Copied ✓';}
    catch{copy.textContent='Clipboard unavailable';}
    setTimeout(()=>copy.textContent='Copy demo results',2000);
  });
}
setup('kem',encryptDemo,(out,r,t)=>{
  lines(out,[['Shared secret',r.matched?'MATCH':'MISMATCH',r.matched?'ok':'error'],['Decrypted message',r.recovered],['Tampered ciphertext',r.tamperRejected?'REJECTED':'ACCEPTED',r.tamperRejected?'ok':'error'],['KEM public key',r.publicKeyBytes+' bytes'],['KEM ciphertext',r.encapsulationBytes+' bytes'],['AES-GCM ciphertext',r.ciphertextBytes+' bytes'],['Local runtime',t]]);
  $('fingerprint').textContent=r.publicKeyFingerprint;
  draw(pixelPattern(r.publicKeyFingerprint));$('save-pixel').disabled=false;
});
setup('sig',signatureDemo,(out,r,t)=>{
  lines(out,[['Original signature',r.valid?'VALID':'INVALID',r.valid?'ok':'error'],['Modified message',!r.tamperedValid?'REJECTED':'ACCEPTED',!r.tamperedValid?'ok':'error'],['Public key',r.publicKeyBytes+' bytes'],['Signature',r.signatureBytes+' bytes'],['Local runtime',t],['Signature preview',r.signature.slice(0,48)+'…']]);
});
$('save-pixel').addEventListener('click',()=>{
  const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='qcat-key-fingerprint.png';a.click();
});
