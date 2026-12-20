// The animated scenes, the moving background and the clock. page.html has the styles, the small helpers and the simple scenes.
const pop=(t,at,len=.5)=>{const x=Math.min(1,Math.max(0,(t-at)/len));return x===0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const scene=(title,body,tag='')=>$(`<div class="scene"><div class="top"><h1>${title}</h1>${tag?`<span class="tag">${tag}</span>`:''}</div>${body}</div>`);
const art=(inner)=>`<svg class="art" viewBox="0 0 1760 760">${inner}</svg>`;
const node=(c,x,y,w,h,a,b='',col='#4CC9A6')=>`<g class="${c}" data-x="${x+w/2}" data-y="${y+h/2}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="#14213a" stroke="${col}" stroke-width="3"/><text x="${x+w/2}" y="${y+h/2+(b?-6:13)}" text-anchor="middle" font-size="36" font-weight="700">${a}</text>${b?`<text x="${x+w/2}" y="${y+h/2+34}" text-anchor="middle" font-size="26" style="fill:#a9b8d0">${b}</text>`:''}</g>`;
const grow=(g,p)=>{const x=g.dataset.x,y=g.dataset.y;g.style.opacity=Math.min(1,p*1.4);g.setAttribute('transform',`translate(${x*(1-p)} ${y*(1-p)}) scale(${Math.max(.001,p)})`)};
const draw=(e,p)=>{const n=e.getTotalLength();e.style.strokeDasharray=n+' '+n;e.style.strokeDashoffset=n*(1-p);e.style.opacity=p>0?1:0};
// A dot that runs along a line again and again.
const run=(dot,path,t,at,len=1.6,wait=0,back=false)=>{
  let x=(t-at)/(len+wait);const on=x>0;x=(x-Math.floor(x))*(len+wait)/len;
  if(!on||x>1){dot.style.opacity=0;return}
  const n=path.getTotalLength(),q=ease(x),p=path.getPointAtLength(n*(back?1-q:q));
  dot.style.opacity=Math.min(1,x*8,(1-x)*8);dot.setAttribute('transform',`translate(${p.x} ${p.y})`)};
const chip=(c,txt,col,w)=>`<g class="${c}" style="opacity:0"><rect x="${-w/2}" y="-24" width="${w}" height="48" rx="24" fill="${col}"/><text text-anchor="middle" y="9" font-size="26" font-weight="700" style="fill:#0d1729">${txt}</text></g>`;
const ICON={order:'M5 6h3M5 12h3M5 18h3M12 6h7M12 12h5M12 18h3',flag:'M6 21V4h11l-2 4 2 4H6',both:'M4 7h10l-3-3M20 17H10l3 3',clock:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',back:'M4 12a8 8 0 1 0 3-6M4 4v4h4',lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'};
const icon=(n)=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#5fe0b7" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;
const tile=([a,b,i])=>`<div class="card p">${i?icon(i):''}<h2>${a}</h2><p>${b}</p></div>`;
const LIVE='Screens from the live Jira site';

// Real pictures of Rovo as a deck of cards. items: [title, text, picture]. at(i, s) says when a card comes to the front.
function deck(title,items,at){
  const el=scene(title,`<div class="cols"><div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:44px">${items.map(([a,b])=>`<div class="pick"><h2>${a}</h2><p>${b}</p></div>`).join('')}</div><div class="deck">${items.map(x=>`<img src="shots/${x[2]}.png">`).join('')}</div></div>`,LIVE);
  return {el,f(t,d,s){
    let pos=0;items.forEach((_,i)=>{if(i)pos+=ease((t-at(i,s))/.6)});
    el.querySelectorAll('.pick').forEach((x,i)=>{const on=Math.max(0,1-Math.abs(pos-i));x.style.opacity=(.42+.58*on)*ease((t-i*.15)/.4);x.style.borderColor=on>.5?'#4CC9A6':'#24365a'});
    el.querySelectorAll('.deck img').forEach((x,i)=>{const o=i-pos,a=Math.abs(o);x.style.zIndex=10-Math.round(a*2);x.style.filter=`brightness(${1-Math.min(.6,a*.5)})`;x.style.opacity=ease((t-.1-i*.1)/.5);x.style.transform=`translateX(calc(-50% + ${o*150}px)) scale(${1-Math.min(.35,a*.14)})`});
  }};
}

// The three agents in the terminal: the real picture, uncovered line by line at the recorded times.
// Each column: left, width, then [y of a line, second of the run].
const ROWS=[[8,610,[169,4],[188,5],[207,5],[226,8],[245,11],[264,14],[321,18],[340,20],[378,23],[397,37],[416,37],[435,40],[492,43],[511,45],[568,45],[587,48],[606,49],[625,50],[644,53],[663,55],[682,56],[701,60]],
 [638,610,[169,4],[188,7],[207,8],[226,11],[245,13],[264,15],[283,17],[302,18],[321,19],[340,21],[359,25],[397,29],[416,30],[435,33]],
 [1268,620,[169,4],[188,8],[207,8],[226,11],[245,12],[264,14],[321,17],[340,20],[378,25],[397,64],[416,64],[435,66],[492,69],[511,70],[568,70],[587,71],[606,73],[625,75],[644,78],[663,79],[682,83]]];
const STATE=[[[0,'Works','#ccc'],[20,'Waits for a person','#f9f1a5'],[37,'Works','#ccc'],[56,'Landed','#16c60c']],[[0,'Works','#ccc'],[30,'Landed','#16c60c']],[[0,'Works','#ccc'],[20,'Waits for a person','#f9f1a5'],[64,'Works','#ccc'],[79,'Landed','#16c60c']]];
function three(){
  const el=scene('Three Claude Code agents, one function',`<div class="shot" style="background:#0c0c0c"><div class="term"><img src="shots/three-done.png" width="1900" height="937">${ROWS.map(r=>`<div class="m" style="left:${r[0]-6}px;width:${r[1]+12}px"></div><div class="st" style="left:${r[0]}px;top:121px;width:${r[1]}px;height:20px"></div>`).join('')}<div class="ck" style="left:520px;top:7px;width:70px;height:20px;color:#ccc"></div><div class="e1" style="left:0;top:899px;width:900px;height:19px"></div><div class="e2" style="left:0;top:918px;width:900px;height:19px"></div></div>${[0,1,2,3,4,5,6].map(()=>'<div class="ring"></div>').join('')}</div>`,'Replay of a real run, waiting time cut');
  return {el,f(t,d,s){
    const box=el.querySelector('.shot'),W=1760,H=box.clientHeight||760,a=s.at,all=(q)=>el.querySelectorAll(q);
    const times=[[0,0],[a[1],9],[a[2],11.5],[a[2]+1,13.2],[a[3]-.1,13.9],[a[3]+1,14.2],[a[3]+s.dur[3],25.5],[a[4]+.5,30.1],[a[5],34],[a[5]+s.dur[5]*.62,61],[a[5]+s.dur[5]+.1,84],[d,90]];
    let now=90;for(let i=1;i<times.length;i++)if(t<times[i][0]){const[p,q]=[times[i-1],times[i]];now=p[1]+(q[1]-p[1])*(t-p[0])/(q[0]-p[0]);break}
    const cams=[[0,-10,0,1920],[a[1]-.2,622,14,700],[a[1]+s.dur[1]*.55,-10,0,1920],[a[2]-.2,618,30,760],[a[3]-.2,0,118,760],[a[3]+s.dur[3]*.72,1240,118,660],[a[4]-.3,618,170,760],[a[5]-.2,0,380,760],[a[5]+s.dur[5]*.6,1240,408,660]];
    let c=cams[0].slice(1);for(const k of cams.slice(1)){const p=ease((t-k[0])/.9);c=c.map((v,i)=>v+(k[i+1]-v)*p)}
    if(t>a[6]-.1){/* the whole terminal */const p=ease((t-a[6]+.1)/.9),w=937*W/H;c=[c[0]+((1900-w)/2-c[0])*p,c[1]*(1-p),c[2]+(w-c[2])*p];const q=ease((t-a[6]-1)/.9);c=[c[0]+(-14-c[0])*q,c[1]+(640-c[1])*q,c[2]+(820-c[2])*q]}
    const z=W/c[2];el.querySelector('.term').style.transform=`translate(${-c[0]*z}px,${-c[1]*z}px) scale(${z})`;
    ROWS.forEach((r,i)=>{const next=r.slice(2).find(x=>x[1]>now),m=all('.m')[i];m.style.top=(next?next[0]-10:890)+'px';m.style.height=(next?909-next[0]-10:0)+'px';
      const st=STATE[i].findLast(x=>now>=x[0]),e=all('.st')[i];e.textContent=st[1];e.style.color=st[2]});
    el.querySelector('.ck').textContent=clock(Math.min(83,now));
    el.querySelector('.e1').style.display=now>37?'none':'block';el.querySelector('.e2').style.display=t>a[6]?'none':'block';
    const rings=[[a[1]+.7,a[1]+s.dur[1]*.55,630,66,620,56],[a[1]+s.dur[1]*.7,a[2]-.1,0,66,618,38],[a[1]+s.dur[1]*.7,a[2]-.1,1260,66,620,56],[a[2]+.9,a[3]-.2,632,234,616,22],[a[3]+.7,a[4]-.3,0,254,620,58],[a[4]+.6,a[5]-.2,632,406,616,22],[a[6]+.9,1e9,2,919,440,19]];
    all('.ring').forEach((r,i)=>{const[on,off,x,y,w,h]=rings[i];r.style.opacity=Math.min(ease((t-on)/.3),ease((off-t)/.2));Object.assign(r.style,{left:(x-c[0])*z+'px',top:(y-c[1])*z+'px',width:w*z+'px',height:h*z+'px',borderWidth:'4px'})});
  }};
}

Object.assign(make,{
 three,
 title(){
  const L=[[.5,.8,.6,.4,.7],[.7,.45,.8,.6,.3],[.6,.75,.35,.8,.5],[.4,.7,.6,.5,.8],[.8,.5,.65,.4,.6]],X=[110,560,1010,1410,760],Y=[190,420,170,430,690];
  const el=$(`<div class="scene center"><div class="w" style="position:absolute;inset:0">${L.map((r,i)=>`<div class="card t" style="position:absolute;width:420px;height:270px;padding:22px 26px;left:${X[i]}px;top:${Y[i]}px"><div class="mono" style="font-size:22px;color:#5fe0b7;text-align:left">agent ${i+1}</div>${r.map((w,j)=>`<i style="display:block;height:13px;border-radius:9px;margin-top:20px;background:${j===2?'#4CC9A6':'#3a5382'}" data-w="${w}"></i>`).join('')}</div>`).join('')}</div><div class="l">${logo(240)}</div><h1 class="n" style="font-size:118px">Airspace for Jira</h1><h1 class="n green" style="font-size:46px;font-weight:600;max-width:1300px">Stops AI agents that work at the same time from breaking each other's work</h1><div class="src n">Codegeist 2026 &nbsp;|&nbsp; Apps for Software Teams</div></div>`);
  return {el,f(t,d,s){
   const b=s.at[1]-.25,w=el.querySelector('.w');w.style.opacity=1-ease((t-b)/.5);w.style.transform=`scale(${1+.0125*t+.25*ease((t-b)/.6)})`;
   el.querySelectorAll('.t').forEach((x,i)=>{const p=pop(t,.1+i*.28);x.style.transform=`scale(${Math.max(.001,p)})`;x.style.opacity=Math.min(1,p);x.querySelectorAll('i').forEach((y,j)=>y.style.width=y.dataset.w*100*ease((t-.5-i*.28-j*.3)/.5)+'%')});
   const p=pop(t,b+.2);el.querySelector('.l').style.transform=`scale(${Math.max(.001,p)})`;el.querySelectorAll('.l path').forEach(x=>draw(x,ease((t-b-.4)/.8)));el.querySelectorAll('.n').forEach((x,i)=>show(x,t,b+.5+i*.3))}}},
 pairs(){
  const G=[[2,250,150],[5,820,200],[10,1440,240]],N=[1,10,45];
  const pts=(n,cx,r)=>Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n-(n===2?0:Math.PI/2);return [cx+r*Math.cos(a),290+r*Math.sin(a)]});
  const el=scene('More agents, many more ways to clash',art(G.map(([n,cx,r],g)=>{const p=pts(n,cx,r);let e='';for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e+=`<line class="e${g}" x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}" stroke="#ff8585" stroke-width="${g===2?2.4:4}"/>`;
   return e+p.map(q=>`<circle class="c${g}" cx="${q[0]}" cy="${q[1]}" r="${g===2?20:26}" fill="#14213a" stroke="#4CC9A6" stroke-width="5"/>`).join('')+`<text class="a${g}" x="${cx}" y="620" text-anchor="middle" font-size="40" style="fill:#a9b8d0">${n} agents</text><text class="b${g}" x="${cx}" y="712" text-anchor="middle" font-size="76" font-weight="800" style="fill:#ff8585"></text>`}).join('')));
  return {el,f(t,d,s){const on=[s.at[0]+1.1,s.at[1],s.at[1]+1.7];
   G.forEach((x,g)=>{const q=t-on[g],k=Math.floor(N[g]*ease((q-.3)/.9)+.001);el.querySelectorAll('.c'+g).forEach((c,i)=>c.style.opacity=ease((q-i*.03)/.25));el.querySelector('.a'+g).style.opacity=ease(q/.3);el.querySelectorAll('.e'+g).forEach((e,i)=>e.style.opacity=i<k?.85:0);el.querySelector('.b'+g).textContent=k?k+(k===1?' pair':' pairs'):''})}}},
 flow(){
  const X=[150,515,880,1245,1610],N=[['Plan','what it changes','and relies on'],['Verdict'],['New shape','the agent proposes','the exact signature'],['Agreement','only a person','can accept it'],['Landing check','real code against','the promise']];
  const V=[['Clear','#5fe0b7'],['Caution','#ffd06b'],['Hold','#ff8585']];
  const el=scene('Agree before you build',art(`<path class="l0" d="M-90 120C60 120 40 250 150 250H1850" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path class="l1" d="M-90 420C60 420 40 290 150 290H1850" fill="none" stroke="#4CC9A6" stroke-width="9" stroke-linecap="round"/>${X.map(x=>`<circle cx="${x}" cy="270" r="66" fill="#0d172966" stroke="#4CC9A6" stroke-width="3" stroke-dasharray="5 12" opacity=".45"/>`).join('')}${N.map((n,i)=>`<g class="n" data-x="${X[i]}" data-y="270"><circle cx="${X[i]}" cy="270" r="66" fill="#0d1729" stroke="#4CC9A6" stroke-width="7"/><text x="${X[i]}" y="290" text-anchor="middle" font-size="58" font-weight="800">${i+1}</text><text x="${X[i]}" y="420" text-anchor="middle" font-size="42" font-weight="750">${n[0]}</text>${i===1?V.map(([a,c],j)=>`<rect x="${X[1]-100}" y="${448+j*66}" width="200" height="54" rx="27" fill="${c}"/><text x="${X[1]}" y="${485+j*66}" text-anchor="middle" font-size="29" font-weight="700" style="fill:#0d1729">${a}</text>`).join(''):n.slice(1).map((l,j)=>`<text x="${X[i]}" y="${474+j*40}" text-anchor="middle" font-size="30" style="fill:#a9b8d0">${l}</text>`).join('')}</g>`).join('')}`));
  return {el,f(t,d,s){const on=[s.at[0]+.2,s.at[1]+.2,s.at[2]+.6,s.at[2]+s.dur[2]*.68,s.at[3]+.2];let p=.05*ease(t/.4);on.forEach((a,i)=>p=Math.max(p,ease((t-a+.35)/.6)*[.14,.33,.52,.71,1][i]));draw(el.querySelector('.l0'),p);draw(el.querySelector('.l1'),p);el.querySelectorAll('.n').forEach((g,i)=>grow(g,pop(t,on[i])))}}},
 accepted(){
  const el=scene('A person accepts. Both go on.',`<div class="shot"><img src="shots/hold.png" width="1537" height="1168"><img src="shots/accepted.png" width="1537" height="680" style="background:#fff;box-shadow:0 0 0 40px #fff"><div class="ring"></div><div class="ring"></div><svg class="cursor" viewBox="0 0 24 24"><path d="M5 2l14 11-6.5.8L16 21l-3 1.2-3.2-7.4L5 19z" fill="#111" stroke="#fff" stroke-width="1.4"/></svg></div>`,LIVE);
  return {el,f(t,d,s){const[A,B]=el.querySelectorAll('img'),[r1,r2]=el.querySelectorAll('.ring'),cur=el.querySelector('.cursor'),click=s.at[0]+1,sw=ease((t-click-.3)/.35),z=1760/737;
   A.style.transform=`translate(${-800*z}px,${-330*z}px) scale(${z})`;
   const bx=(1466-800)*z,by=(552-330)*z,p=ease((t-.1)/(click-.25));cur.style.left=900+(bx-900)*p+'px';cur.style.top=640+(by-640)*p+'px';cur.style.transform=`scale(${t>click-.08&&t<click+.12?.82:1})`;cur.style.opacity=1-sw;
   Object.assign(r1.style,{left:bx-95+'px',top:by-42+'px',width:'190px',height:'84px',opacity:t>click?1-sw:0});
   const y=1760/1567;B.style.opacity=sw;B.style.transform=`translateX(${15*y}px) scale(${y})`;
   Object.assign(r2.style,{left:20*y+'px',top:238*y+'px',width:340*y+'px',height:98*y+'px',opacity:ease((t-s.at[1]-.5)/.4)})}}},
 agents(){
  const el=scene('One shared board for every agent',art(`<path class="x" d="M480 118C760 50 1000 50 1280 118" fill="none" stroke="#ff8585" stroke-width="4" stroke-dasharray="4 14"/><path class="x" d="M240 190C260 520 420 640 640 660" fill="none" stroke="#ff8585" stroke-width="4" stroke-dasharray="4 14"/><path class="x" d="M1520 190C1500 520 1340 640 1120 660" fill="none" stroke="#ff8585" stroke-width="4" stroke-dasharray="4 14"/>${[[880,67],[370,548],[1390,548]].map(([x,y])=>`<g class="no"><circle cx="${x}" cy="${y}" r="30" fill="#0d1729" stroke="#ff8585" stroke-width="5"/><path d="M${x-11} ${y-11}l22 22m0-22l-22 22" stroke="#ff8585" stroke-width="6" stroke-linecap="round"/></g>`).join('')}
   <path class="k" d="M480 150C560 160 580 270 640 300" fill="none" stroke="#4CC9A6" stroke-width="6"/><path class="k" d="M1280 150C1200 160 1180 270 1120 300" fill="none" stroke="#4CC9A6" stroke-width="6"/><path class="k" d="M880 590V430" fill="none" stroke="#4CC9A6" stroke-width="6"/>
   ${node('a',0,60,480,130,'PLAT-1','Claude Code','#3a5382')}${node('a',1280,60,480,130,'PLAT-2','Claude Code','#3a5382')}${node('a',640,590,480,130,'PLAT-3','Claude Code','#3a5382')}
   <g class="h" data-x="880" data-y="320"><rect x="640" y="210" width="480" height="220" rx="28" fill="#14213a" stroke="#4CC9A6" stroke-width="5"/><g transform="translate(840 232)">${logo(80)}</g><text x="880" y="362" text-anchor="middle" font-size="42" font-weight="800">Airspace</text><text x="880" y="402" text-anchor="middle" font-size="26" style="fill:#a9b8d0">plans, verdicts, agreements</text></g>
   ${[0,1,2].map(()=>chip('up','plan','#4CC9A6',96)+chip('dn','brief','#ffd06b',104)).join('')}`));
  const K=el.querySelectorAll('.k'),U=el.querySelectorAll('.up'),D=el.querySelectorAll('.dn');
  return {el,f(t,d,s){el.querySelectorAll('.a').forEach((g,i)=>grow(g,pop(t,.2+i*.25)));const x=ease((t-s.at[0]-1.7)/.4),f=1-.75*ease((t-s.at[1])/.5);
   el.querySelectorAll('.x').forEach(e=>e.style.opacity=ease((t-1)/.4)*f);el.querySelectorAll('.no').forEach(e=>e.style.opacity=x*f);grow(el.querySelector('.h'),pop(t,s.at[1]-.5));
   K.forEach((k,i)=>{draw(k,ease((t-s.at[1]+.1-i*.1)/.5));run(U[i],k,t,s.at[1]+.4+i*.2,1.1,1.5);run(D[i],k,t,s.at[1]+2+i*.2,1.1,1.5,true)})}}},
 arch(){
  const el=scene('Built on Atlassian',art(`<rect class="cloud" x="520" y="20" width="1240" height="600" rx="34" fill="#4CC9A60d" stroke="#4CC9A6" stroke-width="3" stroke-dasharray="14 12"/><text class="cloud" x="556" y="72" font-size="30" font-weight="700" style="fill:#5fe0b7">Atlassian cloud</text>
   <path class="k" d="M380 180C460 180 470 310 560 310" fill="none" stroke="#7f95bd" stroke-width="5"/><path class="k" d="M190 375V240" fill="none" stroke="#7f95bd" stroke-width="5"/><path class="k" d="M840 320H930" fill="none" stroke="#4CC9A6" stroke-width="6"/><path class="k" d="M1320 300C1370 300 1370 175 1410 175" fill="none" stroke="#4CC9A6" stroke-width="5"/><path class="k" d="M1320 320H1410" fill="none" stroke="#4CC9A6" stroke-width="5"/><path class="k" d="M1320 340C1370 340 1370 465 1410 465" fill="none" stroke="#4CC9A6" stroke-width="5"/>
   ${node('g0',0,110,380,130,'Coding agents','Claude Code, Codex and more','#3a5382')}${node('g0',0,375,380,130,'Scanner','on your own machine','#3a5382')}${node('g1',560,240,280,160,'MCP server','by Atlassian')}
   <g class="g2" data-x="1125" data-y="320"><rect x="930" y="105" width="390" height="430" rx="24" fill="#14213a" stroke="#4CC9A6" stroke-width="5"/><text x="1125" y="162" text-anchor="middle" font-size="38" font-weight="800">Airspace on Forge</text>${['Five MCP tools','Fixed rules','Forge storage','UI Kit screens'].map((x,i)=>`<rect x="960" y="${192+i*82}" width="330" height="64" rx="14" fill="#24365a"/><text x="1125" y="${234+i*82}" text-anchor="middle" font-size="30" font-weight="600">${x}</text>`).join('')}</g>
   ${node('g3',1410,115,310,120,'Jira page','the whole board')}${node('g3',1410,260,310,120,'Work item panel','the next step')}${node('g3',1410,405,310,120,'Rovo agent','explains')}
   ${[0,1,2,3,4,5].map(()=>'<circle class="dot" r="11" fill="#fff"/>').join('')}${[['No outside server',330],['No AI key',710],['Open source',1090]].map(([x,a])=>`<g class="bd" data-x="${a+170}" data-y="695"><rect x="${a}" y="662" width="340" height="66" rx="33" fill="#4CC9A6"/><text x="${a+170}" y="706" text-anchor="middle" font-size="32" font-weight="700" style="fill:#0d1729">${x}</text></g>`).join('')}`));
  const K=el.querySelectorAll('.k'),D=el.querySelectorAll('.dot');
  return {el,f(t,d,s){const a=s.at;el.querySelectorAll('.cloud').forEach(x=>x.style.opacity=ease((t-a[0]-.3)/.6));el.querySelectorAll('.g0').forEach((g,i)=>grow(g,pop(t,a[0]+1.9+i*.2)));grow(el.querySelector('.g1'),pop(t,a[0]+3.4));grow(el.querySelector('.g2'),pop(t,a[1]));el.querySelectorAll('.g3').forEach((g,i)=>grow(g,pop(t,a[1]+1.2+i*.25)));
   const on=[a[0]+3.2,a[0]+2.4,a[1]+.2,a[1]+1.3,a[1]+1.5,a[1]+1.7];K.forEach((k,i)=>{draw(k,ease((t-on[i])/.5));run(D[i],k,t,on[i]+.6,.9,.5)});el.querySelectorAll('.bd').forEach((g,i)=>grow(g,pop(t,a[2]+[0,1.1,1.6][i])))}}},
 rovo:()=>deck('Rovo explains. A person decides.',[['Ask Rovo why','Why is this work on hold?','rovo-why'],['Help me decide','What follows from Accept, and from Reject?','rovo-decide'],['Give me a summary','Who works on what, and what lands next?','rovo-summary']],(i,s)=>i===1?s.at[0]+s.dur[0]*.66:s.at[1]),
 agent:()=>deck('Airspace Controller, our Rovo agent',[['Find it in Rovo chat','Choose a question, or ask your own','rovo-agent'],['It reads the live board','Every plan, with verdict and reason','rovo-board'],['It cannot accept','It sends you to the page in Jira','rovo-refuse']],(i,s)=>i===1?s.at[0]+s.dur[0]*.55:s.at[1]),
 buttons(){
  const el=scene('Every button in Jira',`<div class="grid" style="grid-template-columns:repeat(4,1fr);flex:1;align-content:center">${[['Accept','Sets the new shape, and judges all plans again'],['Reject','Refuses it. The plan stays on hold'],['Ask Rovo','Why, Help me decide, Give me a summary'],['Show all','The whole history, step by step'],['Load sample data','Two plans that clash, to try everything'],['Connect your agent','Setup to copy, for each coding agent'],['Refresh','Loads the board at once. It also does so by itself'],['Withdraw plan','For a plan whose agent has given up']].map(tile).join('')}</div>`);
  return {el,f(t,d,s){el.querySelectorAll('.p').forEach((x,i)=>{show(x,t,.15+i*.13);const on=i===4?t>s.at[0]+s.dur[0]*.4&&t<s.at[1]+.3:i===7&&t>s.at[1]+1;x.classList.toggle('hot',on)})}}},
 more:()=>list(scene('More inside',`<div class="grid" style="grid-template-columns:repeat(3,1fr);flex:1;align-content:center">${[['Landing order','Which work goes first, for all plans at once','order'],['Harmless or breaking','Both signatures are read and compared','both'],['Right of way','Who declared first keeps it. One side waits','flag'],['The same instant','Two agents cannot both hear "clear" for a clash','clock'],['Landed work still counts','It warns older branches for 7 days','back'],['Hidden stays hidden','Jira permissions apply to every answer','lock']].map(tile).join('')}</div>`),'.p',(i,s)=>[s.at[0]+1,s.at[1],s.at[1]+1.5,s.at[2],s.at[2]+1.7,s.at[3]][i]),
 scanner(){
  const C=[['map','what these files export and rely on'],['diff','what this branch really changed'],['check','who still relies on what changed'],['rehearse','merges the branches in a throwaway copy, and runs your tests']];
  const el=scene('The scanner, on your own machine',`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px"><div style="background:#0a0f1c;border:2px solid #24365a;border-radius:20px;padding:40px 48px;box-shadow:0 20px 70px #0008" class="mono">${C.map(()=>'<div style="font-size:38px;line-height:1.3;min-height:50px" class="c"></div><div class="o dim" style="font-size:29px;margin:2px 0 24px 46px"></div>').join('')}</div><div class="dim" style="font-size:32px">TypeScript, JavaScript and Python. Your code stays on your machine.</div></div>`);
  return {el,f(t,d,s){const D=s.dur[0],on=[s.at[0]+.2,s.at[0]+D*.4,s.at[0]+D*.7,s.at[1]];
   el.querySelectorAll('.c').forEach((x,i)=>{const w='airspace '+C[i][0],n=Math.floor(Math.max(0,(t-on[i])*26)),blink=n<w.length||(i===3||t<on[i+1])&&Math.floor(t*2.4)%2===0;x.innerHTML=t<on[i]?'':`<span class="green">&gt;</span> <b>${w.slice(0,n)}</b>${blink?'<span class="green">_</span>':''}`});
   el.querySelectorAll('.o').forEach((x,i)=>{x.textContent=C[i][1];x.style.opacity=ease((t-on[i]-.6)/.3)})}}},
 business(){
  const S=['Plan','Code','Review','Merge','Tests'];
  const el=scene('Who it is for, and what it is worth',`<div class="grid" style="grid-template-columns:repeat(3,1fr)">${[['For whom','Teams that run several AI agents on one codebase, and the leads who decide'],['The value','A clash is found while it is still a plan. Decisions stay in Jira, with their history'],['The model','Free and open source today. A Marketplace listing is on the roadmap']].map(tile).join('')}</div><svg class="art" viewBox="0 0 1760 400"><path class="k" d="M120 200H1640" stroke="#3a5382" stroke-width="10" stroke-linecap="round"/>${S.map((x,i)=>`<g class="s"><circle cx="${120+i*380}" cy="200" r="22" fill="#0d1729" stroke="#7f95bd" stroke-width="7"/><text x="${120+i*380}" y="280" text-anchor="middle" font-size="34" font-weight="650">${x}</text></g>`).join('')}<g class="m" data-x="120" data-y="200"><circle cx="120" cy="200" r="34" fill="#4CC9A6"/><text x="60" y="126" font-size="36" font-weight="750" style="fill:#5fe0b7">With Airspace, the clash shows here</text></g><g class="m" data-x="1640" data-y="200"><circle cx="1640" cy="200" r="34" fill="#ff8585"/><text x="1700" y="126" text-anchor="end" font-size="36" font-weight="750" style="fill:#ff8585">Without it, our test runs broke here</text></g></svg>`);
  return {el,f(t,d,s){el.querySelectorAll('.p').forEach((x,i)=>show(x,t,s.at[i]+(i?0:.9)));draw(el.querySelector('.k'),ease((t-.3)/1.2));el.querySelectorAll('.s').forEach((x,i)=>x.style.opacity=ease((t-.4-i*.2)/.3));const M=el.querySelectorAll('.m');grow(M[1],pop(t,s.at[1]-.9));grow(M[0],pop(t,s.at[1]+.3))}}},
 future(){
  const el=scene('Next: agents settle more themselves',art(`${node('a',0,130,470,180,'Agent A','wants a new shape')}${node('a',1290,130,470,180,'Agent B','relies on the old one')}<path class="k" d="M470 150H1290" stroke="#3a5382" stroke-width="5"/><path class="k" d="M470 220H1290" stroke="#3a5382" stroke-width="5"/><path class="k" d="M470 290H1290" stroke="#3a5382" stroke-width="5"/><path class="k" d="M880 330V500" stroke="#4CC9A6" stroke-width="6"/>${node('q',560,500,640,170,'A person accepts, in Jira','this rule does not change','#ffd06b')}${chip('c','1. proposal','#fff',220)}${chip('c','2. counter-proposal','#ffd06b',310)}${chip('c','3. agree','#5fe0b7',190)}`),'Planned, not built yet');
  return {el,f(t,d,s){const b=s.at[1],D=s.dur[1],K=el.querySelectorAll('.k'),C=el.querySelectorAll('.c'),on=[b,b+D*.45,b+D*.2];el.querySelectorAll('.a').forEach((g,i)=>grow(g,pop(t,.3+i*.3)));
   // Line 1 is the proposal, line 2 the counter-proposal, line 3 the yes. The voice names the yes first.
   [0,1,2].forEach(i=>{draw(K[i],ease((t-on[i]+.2)/.4));const p=ease((t-on[i])/.9);C[i].style.opacity=ease((t-on[i])/.2);C[i].setAttribute('transform',`translate(${i===0?600+280*p:1160-280*p} ${[150,220,290][i]})`)});
   draw(K[3],ease((t-b-D*.62)/.5));grow(el.querySelector('.q'),pop(t,b+D*.68))}}},
 a2a(){
  const Y=[60,330,600];
  const el=scene('What we look at next',`<div class="cols" style="gap:60px"><svg viewBox="0 0 820 760" style="flex:none;width:820px;overflow:visible">${Y.map(y=>`<path class="k" d="M360 ${y+50}C450 ${y+50} 430 380 520 380" fill="none" stroke="#4CC9A6" stroke-width="5"/>`).join('')}${['Claude Code','Codex','Other agents'].map((x,i)=>node('a',20,Y[i],340,100,x,'','#3a5382')).join('')}${node('h',520,290,280,180,'Airspace','over A2A')}${Y.map(()=>'<circle class="dot" r="11" fill="#fff"/><circle class="dot2" r="11" fill="#ffd06b"/>').join('')}</svg><div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:22px">${[['A2A','The open agent-to-agent protocol'],['Early warning','As soon as code leaves the plan'],['Splitting work','Into parts that do not clash'],['More languages','And contracts from OpenAPI files']].map(x=>tile(x).replace('class="card p"','class="card p" style="padding:22px 30px"')).join('')}</div></div>`,'Planned, not built yet');
  return {el,f(t,d,s){const a=s.at,D=s.dur[1];el.querySelectorAll('.a').forEach((g,i)=>grow(g,pop(t,.2+i*.2)));grow(el.querySelector('.h'),pop(t,.7));el.querySelectorAll('.k').forEach((k,i)=>{draw(k,ease((t-1-i*.1)/.5));run(el.querySelectorAll('.dot')[i],k,t,1.6+i*.3,1.1,1.2);run(el.querySelectorAll('.dot2')[i],k,t,2.8+i*.3,1.1,1.2,true)});el.querySelectorAll('.p').forEach((x,i)=>show(x,t,[a[0]+.5,a[1]+.8,a[1]+D*.55,a[1]+D*.8][i]))}}},
});

// Moving air lanes behind everything: red while we show the problem, teal after that.
const bg=document.getElementById('bg').getContext('2d');
function back(T,warm){
  const g=bg.createRadialGradient(960,-200,100,960,400,1500);g.addColorStop(0,warm?'#2a1c34':'#17304a');g.addColorStop(1,'#0b1424');bg.fillStyle=g;bg.fillRect(0,0,1920,1300);
  for(let i=0;i<7;i++){
    const y=i*170+20,a=60+i*12,f=(x)=>y+Math.sin(x/420+T*.16+i*1.7)*a;
    bg.beginPath();for(let x=-20;x<=1940;x+=40)x<0?bg.moveTo(x,f(x)):bg.lineTo(x,f(x));bg.strokeStyle=i%2?'#4CC9A614':'#ffffff0d';bg.lineWidth=3;bg.stroke();
    for(let k=0;k<2;k++){const x=((T*(70+i*13)+k*1000+i*400)%2040)-60,c=warm&&i%3===0?'255,133,133':'95,224,183';for(let n=0;n<14;n++){bg.fillStyle=`rgba(${c},${.24*(1-n/14)})`;bg.beginPath();bg.arc(x-n*9,f(x-n*9),4.4-n*.25,0,7);bg.fill()}}
  }
}
const parts=[];
window.setup=(timing,D)=>{
  for(const s of timing){const m=make[s.id](D);document.getElementById('root').append(m.el);scenes.push({...s,...m});const p=parts.at(-1),end=s.start+s.len;if(p?.name===s.part)p.end=end;else parts.push({name:s.part,start:s.start,end})}
  document.querySelector('.parts').innerHTML=parts.map(p=>`<div>${p.name}<i><b></b></i></div>`).join('');
  return Promise.all([document.fonts.load('700 40px Overpass'),...[...document.images].map(i=>i.decode())]).then(()=>true);
};
window.seek=(T)=>{
  const s=scenes.findLast(x=>T>=x.start)??scenes[0],t=T-s.start,first=s===scenes[0],last=s===scenes.at(-1),change=!first&&parts.some(p=>p.start===s.start);
  for(const x of scenes)x.el.style.display=x===s?'flex':'none';
  back(T,s.part==='Problem'&&!first);s.f(t,s.len,s);
  const i0=ease(t/.4),o=ease((s.len-t)/.22);
  s.el.style.opacity=Math.min(change?1:i0,last?ease((s.len-t)/.9):o);s.el.style.transform=`translateY(${(1-i0)*26-(last?0:(1-o)*18)}px)`;
  const strip=document.querySelector('.parts');strip.style.opacity=first?ease((t-s.len+.6)/.5):last?1-ease(t/.5):1;
  [...strip.children].forEach((x,i)=>{const p=parts[i];x.className=p.name===s.part?'on':'';x.querySelector('b').style.width=100*Math.min(1,Math.max(0,(T-p.start)/(p.end-p.start)))+'%'});
  // A band crosses the screen when a new part starts.
  const near=parts.slice(1).find(p=>Math.abs(T-p.start)<.5);
  document.querySelectorAll('.wipe').forEach((w,i)=>{w.style.display=near?'block':'none';if(near){const q=(T-near.start)/.5+(i?-.05:.05);w.style.left=-190+2500*Math.sign(q)*Math.pow(Math.abs(q),1.6)+'px'}});
  const i=s.at.findLastIndex(a=>t>=a-.05),c=document.getElementById('cap'),on=i>=0&&t<s.at[i]+s.dur[i]+.35;
  c.textContent=on?s.say[i]:'';c.style.visibility=on?'visible':'hidden';
};
