import { chromium } from 'playwright';
const url = process.argv[2]; const w = +process.argv[3]||1440, h = +process.argv[4]||900; const shot = process.argv[5];
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:w,height:h}, userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', locale:'ko-KR' });
const r = await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(5000);
console.log('status', r.status(), p.url());
if (shot) await p.screenshot({path:shot});
const out = await p.evaluate(()=>{
  const seen = {}; const res=[];
  for (const el of document.querySelectorAll('body *')) {
    const c = typeof el.className==='string'? el.className.split(' ')[0]:''; if(!c||seen[c]) continue; seen[c]=1;
    const r = el.getBoundingClientRect(); if (r.width===0||r.top>1800) continue;
    res.push(`${el.tagName.toLowerCase()}.${c} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} "${(el.innerText||'').slice(0,30).replace(/\n/g,'|')}"`);
  } return res.slice(0,260).join('\n');
});
console.log(out); await b.close();
