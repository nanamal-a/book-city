// 背表紙ごとの版下（赤＝箔、緑＝題箋、青＝墨）を描き出す
const {chromium}=require('playwright');const fs=require('fs');
const T0=process.env.SPINE_TMP;const books=JSON.parse(fs.readFileSync(T0+'/books.json'));const S=4;
const orn=(w,h)=>{ // 箔押しの唐草ふう菱飾り
 const cx=w/2,cy=h/2,rx=w*.36,ry=h*.36;let s='';
 const leaf=(x,y,a,l)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0q${l*.45} ${-l*.42} ${l} 0q${-l*.55} ${l*.42} ${-l} 0z" fill="#f00"/></g>`;
 s+=`<path d="M${cx} ${cy-ry}L${cx+rx} ${cy}L${cx} ${cy+ry}L${cx-rx} ${cy}z" fill="none" stroke="#f00" stroke-width=".7"/>`;
 for(const a of [0,45,90,135,180,225,270,315])s+=leaf(cx,cy,a,a%90?4.2:6.2);
 s+=`<circle cx="${cx}" cy="${cy}" r="1.5" fill="#000"/><circle cx="${cx}" cy="${cy}" r=".8" fill="#f00"/>`;
 for(let i=1;i<6;i++){const t=i/6;for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])s+=`<circle cx="${cx+a*rx*t}" cy="${cy+b*ry*(1-t)}" r="1" fill="#f00"/>`}
 for(const [a,b,r] of [[1,1,45],[-1,1,135],[-1,-1,225],[1,-1,315]]){const x=cx+a*(w/2-4.2),y=cy+b*(h/2-4.2);s+=leaf(x,y,r+180,6)+leaf(x,y,r+145,4.6)+leaf(x,y,r+215,4.6)+`<circle cx="${x+a*.6}" cy="${y+b*.6}" r=".9" fill="#f00"/>`}
 return s};
// 布装・和装に押す小さな花形
const rose=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">`+[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a})" d="M1 0q2.2 -2 4.8 0q-2.6 2 -4.8 0z" fill="${c}"/>`).join('')+[30,90,150,210,270,330].map(a=>`<circle transform="rotate(${a})" cx="4.6" cy="0" r=".6" fill="${c}"/>`).join('')+`<circle r=".7" fill="${c}"/></g>`;
const line=(y,w,m,t)=>`<rect x="${m}" y="${y}" width="${w-2*m}" height="${t}" fill="#f00"/>`;
const txt=(t,x,y,h,fs,c,ls,wt=700)=>`<div style="position:absolute;left:${x-20}px;top:${y}px;width:40px;height:${h}px;display:flex;align-items:center;justify-content:center"><span style="writing-mode:vertical-rl;white-space:nowrap;font:${wt} ${fs}px Sh;letter-spacing:${ls}em;margin-top:${ls}em;color:${c};line-height:1">${t}</span></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:S,viewport:{width:200,height:700}});
const f=w=>fs.readFileSync(`${T0}/S-${w}.ttf`).toString('base64');
await p.setContent(`<style>@font-face{font-family:Sh;font-weight:700;src:url(data:font/ttf;base64,${f('Bold')})}@font-face{font-family:Sh;font-weight:500;src:url(data:font/ttf;base64,${f('Medium')})}body{margin:0;background:#000}</style><div id=r></div>`);
const out=[];
for(const k of books){const i=[...k.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%60,T=k.title,A=k.author;let w,h,svg='',tx='',bands=[],label=null;
 if(k.genre==='world'){const lat=/^[A-Za-z]/.test(T);w=48+(i*29%4)*3;const fs=T.length>8?15.5:17.5;const tl=lat?T.length*fs*.62:T.length*fs*1.06;const al=/^[A-Za-z .]+$/.test(A)?A.length*6.6:A.length*11.2;
  let c1=40+(i*7%3)*3,lab=Math.max(tl+22,74),au=Math.max(al+14,36),c4=38+(i*5%3)*4;/* 短い題の本も棚で低くなりすぎないように */const add=Math.max(0,272+(i%5)*7-(24+c1+lab+au+c4));c1+=add*.22;c4+=add*.22;lab+=add*.38;au+=add*.18;const y=[9,9+c1];y.push(y[1]+lab);y.push(y[2]+c4);y.push(y[3]+au);h=y[4]+15;bands=y;
  svg+=`<g transform="translate(5 ${y[0]+4})">${orn(w-10,c1-8)}</g>`;
  label=[3,y[1]+4.5,w-6,lab-9];svg+=`<rect x="3" y="${label[1]}" width="${w-6}" height="${label[3]}" fill="#0f0"/>`+[[1.6,.9],[lab-9-2.5,.9],[4,.5],[lab-9-4.5,.5]].map(([d,t])=>`<rect x="3" y="${label[1]+d}" width="${w-6}" height="${t}" fill="#ff0"/>`).join('');
  tx+=txt(T,w/2,label[1],label[3],fs,'#ff0',.06);
  svg+=`<g transform="translate(5 ${y[2]+4})">${orn(w-10,c4-8)}</g>`;
  tx+=txt(A,w/2,y[3],au,10.2,'#f00',.04);
  for(const q of y){svg+=line(q-3.6,w,0,.8)+line(q+2.9,w,0,.8)}
  svg+=line(2.5,w,0,.8)+line(h-4,w,0,.9)+line(h-7,w,0,.5);
 }else if(k.genre==='modern'){w=44+(i*29%4)*3;h=Math.max(244,132+T.length*22)+((i*37)%5)*6;
  for(const [y,t] of [[9,1.3],[12,.5],[h-14,.5],[h-11.8,1.3]])svg+=line(y,w,0,t);
  svg+=rose(w/2,28,1.05,'#f00');tx+=txt(T,w/2,44,T.length*22+10,19,'#f00',.12);
  tx+=txt(A,w/2,h-26-A.length*12.4,A.length*12.4+6,10.8,'#f00',.1);
 }else{w=46+(i*29%4)*3;const fs=18;const lh=T.length*fs*1.1+20;h=Math.max(236,lh+62+A.length*12)+((i*37)%5)*6;label=[w/2-14,20,28,lh];
  svg+=`<rect x="${label[0]}" y="20" width="28" height="${lh}" fill="#0f0"/><rect x="${label[0]+2}" y="22" width="24" height="${lh-4}" fill="none" stroke="#0ff" stroke-width=".7"/>`;
  tx+=txt(T,w/2,20,lh,fs,'#0ff',.08);tx+=txt(A,w/2,h-18-A.length*12,A.length*12,10.5,'#f00',.06);
 }
 w=Math.round(w);h=Math.round(h);
 await p.evaluate(([w,h,svg,tx])=>{r.innerHTML=`<div style="position:relative;width:${w}px;height:${h}px;background:#000"><svg style="position:absolute;inset:0" width="${w}" height="${h}">${svg}</svg>${tx}</div>`},[w,h,svg,tx]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(40);
 await p.screenshot({path:`${T0}/m_${k.id}.png`,clip:{x:0,y:0,width:w,height:h}});out.push({id:k.id,genre:k.genre,w,h,bands,label,i})}
fs.writeFileSync(T0+'/layout.json',JSON.stringify(out));await b.close()})()
