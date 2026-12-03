// Second pass: STYLE post tagged-product rows + /search filter chip + product card internals.
import { chromium } from 'playwright';
const UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const pick=(el)=>{const cs=getComputedStyle(el),r=el.getBoundingClientRect();return{cls:typeof el.className==='string'?el.className:'',tag:el.tagName,box:`${Math.round(r.x)},${Math.round(r.y)} ${+r.width.toFixed(1)}x${+r.height.toFixed(1)}`,fs:cs.fontSize,fw:cs.fontWeight,lh:cs.lineHeight,ls:cs.letterSpacing,color:cs.color,bg:cs.backgroundColor,br:cs.borderRadius,pad:cs.padding,gap:cs.gap,border:cs.border,fvn:cs.fontVariantNumeric,clamp:cs.webkitLineClamp,to:cs.textOverflow,text:(el.innerText||'').slice(0,40).replace(/\n/g,'|')};};
const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:900},userAgent:UA,locale:'ko-KR'}); const p=await ctx.newPage();
await p.exposeFunction('noop',()=>{});
const out={};
await p.goto('https://kream.co.kr/social/posts/20059440',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
await p.mouse.wheel(0,900); await p.waitForTimeout(2500);
await p.screenshot({path:process.env.SHOTDIR+'/post-scroll.png'});
out.post=await p.evaluate((pickSrc)=>{const pick=eval(pickSrc);const res=[];
  const roots=[...document.querySelectorAll('[class*="product"], [class*="Product"]')];
  for(const r of roots.slice(0,1)){for(const el of [r,...r.querySelectorAll('*')].slice(0,40))res.push(pick(el));} return res;}, pick.toString());
await p.goto('https://kream.co.kr/search?keyword=%ED%82%A4%EB%B3%B4%EB%93%9C',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
out.chip=await p.evaluate((pickSrc)=>{const pick=eval(pickSrc);const c=document.querySelector('.filter_button');const t=document.querySelector('.tag_element');const tab=document.querySelector('.ul_tab .tab, .ul_tab a');
 return{chip:c&&pick(c),chipTitle:c&&c.querySelector('.title')&&pick(c.querySelector('.title')),tag:t&&pick(t),tab:tab&&pick(tab),activeTab:[...document.querySelectorAll('.ul_tab a')].map(pick).find(x=>x.fw==='700')};},pick.toString());
out.card=await p.evaluate((pickSrc)=>{const pick=eval(pickSrc);const c=document.querySelector('.product_card');return [c,...c.querySelectorAll('*')].slice(0,45).map(pick).filter(x=>x.text||x.cls.includes('thumb'));},pick.toString());
await b.close(); console.log(JSON.stringify(out,null,0).replace(/\},\{/g,'},\n{'));
