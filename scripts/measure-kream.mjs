// Live DOM computed-style measurement of kream.co.kr (STYLE / SHOP search). Output: JSON to stdout.
import { chromium } from 'playwright';
const UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const PROPS=['height','width','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','color','backgroundColor','borderRadius','padding','margin','gap','columnGap','rowGap','borderBottom','boxShadow','fontVariantNumeric','textOverflow','whiteSpace','webkitLineClamp','overflow','aspectRatio','objectFit','transform','backdropFilter'];
async function measure(page, sels){
  return page.evaluate(({sels,PROPS})=>{
    const o={};
    for (const [k,s] of Object.entries(sels)){
      const el=document.querySelector(s); if(!el){o[k]=null;continue;}
      const cs=getComputedStyle(el), r=el.getBoundingClientRect(); const v={sel:s,box:`${Math.round(r.x)},${Math.round(r.y)} ${+r.width.toFixed(1)}x${+r.height.toFixed(1)}`};
      for(const p of PROPS){const x=cs[p]; if(x&&x!=='normal'&&x!=='none'&&x!=='0px'&&x!=='auto'&&x!=='rgba(0, 0, 0, 0)') v[p]=x;}
      const af=getComputedStyle(el,'::after'); if(af.content&&af.content!=='none'&&af.content!=='normal') v.after={content:af.content,height:af.height,bottom:af.bottom,bg:af.backgroundColor,width:af.width};
      v.text=(el.innerText||'').slice(0,40).replace(/\n/g,'|'); o[k]=v;
    } return o;
  },{sels,PROPS});
}
const b=await chromium.launch(); const out={measuredAt:new Date().toISOString()};
for (const [vw,vh] of [[1440,900],[390,844]]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},userAgent:UA,locale:'ko-KR'}); const p=await ctx.newPage();
  await p.goto('https://kream.co.kr/social/tabs/style_discovery',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
  const style=await measure(p,{header:'header.header',headerMain:'.header_main',logo:'a.logo',logoSvg:'a.logo svg, a.logo img',gnbLink:'.gnb_link',gnbActive:'.gnb_link.router-link-active, a.router-link-active',pageTitle:'h1.page_title',tabsNav:'nav.tabs',tab:'a.tab',tabActive:'a.tab.active, a.tab.on, a.tab[aria-selected="true"], li.li_tab.on a, a.tab.router-link-exact-active',tabName:'a.tab span.tab_name',shortcut:'.shortcut',shortcutImg:'.shortcut picture',shortcutTitle:'.shortcut_title',sorting:'ul.social_sorting',sortItem:'ul.social_sorting li, ul.social_sorting a',masonry:'.masonry_feed',gutter:'.gutter_item',feedCard:'.feed_card',imageBox:'.social_image_box',cardDetail:'.card_detail',userBox:'.user_box',userName:'.user_name',likeCount:'.like_count',textBox:'.text_box'});
  // column count + row gap from card positions
  style.grid=await p.evaluate(()=>{const cs=[...document.querySelectorAll('.feed_card')].map(e=>e.getBoundingClientRect());const xs=[...new Set(cs.map(r=>Math.round(r.x)))].sort((a,b)=>a-b);
    const col=cs.filter(r=>Math.round(r.x)===xs[0]).sort((a,b)=>a.y-b.y);const rowGap=col.length>1?Math.round(col[1].y-col[0].bottom):null;
    return {columns:xs.length,columnXs:xs,cardWidth:cs[0]&&Math.round(cs[0].width),columnGap:xs.length>1?Math.round(xs[1]-xs[0]-cs[0].width):null,rowGap};});
  // tab active bar candidates
  style.tabActiveBar=await p.evaluate(()=>{for(const a of document.querySelectorAll('a.tab, a.tab *')){for(const ps of ['::after','::before']){const c=getComputedStyle(a,ps);if(c.content!=='none'&&c.content!=='normal'&&parseFloat(c.height)>0&&parseFloat(c.height)<5)return{el:a.className,pseudo:ps,height:c.height,bg:c.backgroundColor,bottom:c.bottom,text:a.innerText};}
    const c=getComputedStyle(a);if(parseFloat(c.borderBottomWidth)>=1)return{el:a.className,border:c.borderBottom,text:a.innerText};}return null;});
  out[`style_${vw}`]=style;
  // first post detail → product tags
  if (vw===1440){
    const href=await p.evaluate(()=>{const a=document.querySelector('.feed_card a[href*="/social/posts"]');return a&&a.href;});
    if(href){await p.goto(href,{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
      await p.screenshot({path:process.env.SHOTDIR+'/post1440.png',fullPage:false});
      out.post_1440={url:href,...await measure(p,{productList:'[class*="product_list"], [class*="tagged_product"], [class*="product-list"]',productItem:'[class*="product_item"], [class*="product-item"]',productThumb:'[class*="product_item"] picture, [class*="product-item"] picture, [class*="product"] img',productBrand:'[class*="brand"]',productName:'[class*="product_name"], [class*="name"]',productPrice:'[class*="price"]'})};
      out.post_1440.classes=await p.evaluate(()=>[...new Set([...document.querySelectorAll('[class*="product"]')].map(e=>e.className).filter(c=>typeof c==='string'))].slice(0,60));
    }
  }
  if (vw===1440){
    await p.goto('https://kream.co.kr/search?keyword=%ED%82%A4%EB%B3%B4%EB%93%9C',{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
    await p.screenshot({path:process.env.SHOTDIR+'/search1440.png'});
    out.search_1440=await measure(p,{chip:'[class*="filter_chip"], [class*="chip"], .filter-chip, button[class*="Chip"]',productCard:'[class*="product_card"], [class*="product-card"], .search_result_item',thumb:'[class*="product_card"] [class*="image"], [class*="product"] picture',brand:'[class*="brand"]',name:'[class*="name"]',price:'[class*="amount"], [class*="price"]'});
    out.search_1440.classes=await p.evaluate(()=>[...new Set([...document.querySelectorAll('main *, #__nuxt *')].map(e=>typeof e.className==='string'?e.className.split(' ')[0]:'').filter(Boolean))].slice(0,150));
  }
  await ctx.close();
}
await b.close(); console.log(JSON.stringify(out,null,1));
