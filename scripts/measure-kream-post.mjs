// Third pass: tagged-product mini cards inside a STYLE post (first post that has product tags).
import { chromium } from 'playwright';
const UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1440,height:900},userAgent:UA,locale:'ko-KR'})).newPage();
await p.goto('https://kream.co.kr/social/tabs/style_discovery',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
const hrefs=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href*="/social/posts/"]')].map(a=>a.href))].slice(1,8));
for(const h of hrefs){
  await p.goto(h,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(4000);
  const found=await p.evaluate(()=>{const prices=[...document.querySelectorAll('p,span,div')].filter(e=>e.children.length===0&&/^[\d,]+원$/.test((e.innerText||'').trim()));
    if(!prices.length)return null; let card=prices[0]; for(let i=0;i<6&&card.parentElement;i++){card=card.parentElement; if(card.querySelector('img')) break;}
    card.scrollIntoView({block:'center'});
    const pick=(el)=>{const cs=getComputedStyle(el),r=el.getBoundingClientRect();return{cls:(typeof el.className==='string'?el.className:'').slice(0,60),tag:el.tagName,box:`${Math.round(r.x)},${Math.round(r.y)} ${+r.width.toFixed(1)}x${+r.height.toFixed(1)}`,fs:cs.fontSize,fw:cs.fontWeight,lh:cs.lineHeight,color:cs.color,bg:cs.backgroundColor,br:cs.borderRadius,pad:cs.padding,gap:cs.gap,clamp:cs.webkitLineClamp,to:cs.textOverflow,text:(el.children.length?'':(el.innerText||'').slice(0,30))};};
    const list=card.parentElement; const lr=list.getBoundingClientRect();
    return {list:pick(list),listCount:list.children.length,items:[card,...card.querySelectorAll('*')].map(pick).filter(x=>x.text||x.tag==='IMG'||x.tag==='PICTURE'||x===0||x.br!=='0px')};});
  if(found){ await p.waitForTimeout(800); await p.screenshot({path:process.env.SHOTDIR+'/post-products.png'}); console.log(h); console.log(JSON.stringify(found,null,0).replace(/\},\{/g,'},\n{')); break; }
}
await b.close();
