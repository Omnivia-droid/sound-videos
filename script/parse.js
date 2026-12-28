// 프렌즈 대본 묶음(transcripts.zip)을 폰 안에서 풀고, 화·진도·문단으로 나눈다. 대본 내용은 이 파일에 없다.
(function(root){
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',apos:"'",rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',mdash:'—',ndash:'–',eacute:'é',egrave:'è',agrave:'à',ccedil:'ç',ntilde:'ñ',ouml:'ö',uuml:'ü'};
const unent=s=>s.replace(/&(#x?[0-9a-f]+|\w+);?/gi,(m,e)=>{if(e[0]==='#'){const n=/^#x/i.test(e)?parseInt(e.slice(2),16):+e.slice(1);return n?String.fromCodePoint(n):m}return ENT[e]??ENT[e.toLowerCase()]??m});
const tidy=s=>unent(s).replace(/\s+/g,' ').trim();
const words=s=>(s.match(/[A-Za-z][\w'’-]*/g)||[]).length;
const COLOR={blue:/^(blue|#?0000ff)$/i,green:/^(green|#?00(80|ff)(00|40))$/i,purple:/^(purple|#?bf40bf|#?800080)$/i,red:/^(red|#?ff0000)$/i};

// DVD에만 있는 대사는 색으로 표시돼 있다. 넷플릭스 같은 스트리밍판에 없는 색만 골라 뺀다.
function dropColors(head){
  const d=new Set(['blue']);
  for(const s of head.split(/(?<=\.)\s+/)){const m=s.match(/text in (green|purple|red)\b/i);if(m&&/not present in the original|only in the extended|only in the original NBC "?super/i.test(s))d.add(m[1].toLowerCase())}
  return [...d].map(c=>COLOR[c]);
}
function blocks(src,drop){
  const out=[];let cur='',cut=false;const st=[];
  const flush=()=>{const t=tidy(cur.replace(/\u0001/g,' '));if(t)out.push(t);cur=''};
  const hidden=()=>{for(let i=st.length-1;i>=0;i--)if(st[i].c)return drop.some(r=>r.test(st[i].c));return false};
  for(const m of src.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-z][a-z0-9]*)([^>]*)>|[^<]+|</gi)){
    const tag=m[2]?.toLowerCase();
    if(!tag){if(m[0].startsWith('<!--'))continue;if(!hidden())cur+=m[0];continue}
    if(/^(p|div|h\d|hr|br|tr|li|center|blockquote)$/.test(tag)){if(tag==='br'){if(/\u0001\s*$/.test(cur))flush();else cur+='\u0001'}else flush()}
    if(/^(br|hr|img|meta|link|input)$/.test(tag))continue;
    if(tag==='p')for(let i=st.length-1;i>=0;i--)if(st[i].t==='span')st.splice(i,1);
    if(m[1]){for(let i=st.length-1;i>=0;i--)if(st[i].t===tag){st.splice(i,1);break}}
    else{if(tag==='p')for(let i=st.length-1;i>=0;i--)if(st[i].t==='p'){st.splice(i,1)}
      const c=(m[3].match(/(?:^|[\s;"'])color\s*[:=]\s*["']?\s*(#?\w+)/i)||[])[1];st.push({t:tag,c})}
  }
  flush();return out;
}
const SKIP=/^\W*(opening (credits|titles)|closing (credits|titles)|ending credits|end credits|credits|commercial break|commercial|end|the end|teaser|written by|transcribed|story by|teleplay|directed by|produced by|part (one|two|i+)|extended dialogue|further revisions|additional transcrib|the text in|lines from the original|note:|\[?season \d+)\b(?![^:]{0,3}:\s*\w)/i;
function parseEpisode(html,name){
  html=html.replace(/<(script|style)[\s\S]*?<\/\1>/gi,'');
  const body=html.replace(/[\s\S]*?<body[^>]*>/i,'');
  const title=tidy(((body.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i)||html.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]||name).replace(/<[^>]+>/g,' ')).replace(/\s*\([^)]*(version|broadcast|dvd)[^)]*\)\s*$/i,'').replace(/^friends tv show\s*/i,'');
  const drop=dropColors(tidy(body.slice(0,5000).replace(/<[^>]+>/g,' ')));
  const L=[];let started=false;
  for(let t of blocks(body,drop)){
    if(/^(end|the end)\W*$/i.test(t))break;
    const say=t.match(/^([A-Z][\w .,'’&\/#-]{0,40}?)(?:\s*[\[(]([^)\]]*)[)\]])?\s*:\s*(.*)$/);
    if(!started){if(/^([\[(]|scene\s*[:;])/i.test(t)&&!/^\W*season \d/i.test(t)&&!SKIP.test(t))started=true;else if(say&&!SKIP.test(t)&&!/^(note|by|written|transcri|directed)/i.test(t))started=true;else continue}
    if(/transcribed by|written by:|mailto|extended dialogue added/i.test(t)||(SKIP.test(t)&&words(t)<14))continue;
    if(/^\[/.test(t)&&!/^\[[^\]]*\]\s*\S/.test(t)){L.push({k:/^\[\s*(time lapse|cut)/i.test(t)?'cut':'scene',t:t.replace(/^\[\s*(scene\s*[:;,]?\s*)?/i,'').replace(/\]\s*$/,'')});continue}
    const sc=t.match(/^[(\[]?\s*scene\s*[:;]\s*(.+)$/i);if(sc){L.push({k:'scene',t:sc[1].replace(/[)\]]\s*$/,'')});continue}
    if(say){const who=say[1].trim(),txt=(say[2]?`(${say[2]}) `:'')+say[3];if(words(txt))L.push({k:'say',w:who,t:txt.trim()});continue}
    if(words(t))L.push({k:'act',t:t.replace(/^[(\[]\s*|\s*[)\]]$/g,'')});
  }
  return{title,lines:L};
}
const spoken=l=>l.k==='say'?words(l.t.replace(/\([^)]*\)/g,'')):0;
// 줄 묶음을 n등분하되, 장면이 바뀌거나 동작이 끼는 곳에서 끊는 것을 우선한다.
function even(ls,a,b,target,near){
  const w=[0];for(let i=a;i<b;i++)w.push(w.at(-1)+spoken(ls[i]));
  const tot=w.at(-1),n=Math.max(1,Math.round(tot/target)),cuts=[a];
  for(let j=1;j<n;j++){const want=tot*j/n;let best=-1,bs=1e9;
    for(let i=1;i<b-a;i++){if(a+i<=cuts.at(-1))continue;const k=ls[a+i].k,d=Math.abs(w[i]-want)-(k==='cut'||k==='scene'?near:k==='act'?near/3:0);if(d<bs){bs=d;best=a+i}}
    if(best>0)cuts.push(best)}
  cuts.push(b);return cuts.slice(0,-1).map((c,i)=>[c,cuts[i+1]]).filter(([x,y])=>ls.slice(x,y).some(l=>spoken(l)));
}
const PAGE=260,PARA=75; // A4 한 장쯤(대사 낱말 수) · 발음 연습 문단
function portions(ls){
  // 장면 경계로 먼저 나누고, 짧은 장면은 다음 장면과 합친다
  const sc=[0];ls.forEach((l,i)=>{if(l.k==='scene'&&i)sc.push(i)});sc.push(ls.length);
  const size=(a,b)=>ls.slice(a,b).reduce((s,l)=>s+spoken(l),0),g=[];
  for(let i=0;i<sc.length-1;i++){const p=g.at(-1),s=size(sc[i],sc[i+1]);
    if(p&&(p.s<PAGE*.55||s<PAGE*.35)&&p.s+s<PAGE*1.35){p.b=sc[i+1];p.s+=s}else g.push({a:sc[i],b:sc[i+1],s})}
  const out=[];for(const r of g.flatMap(x=>x.s?even(ls,x.a,x.b,PAGE,45):[])){const p=out.at(-1);if(p&&(size(...r)<90||size(...p)<90)&&size(p[0],r[1])<440)p[1]=r[1];else out.push(r)}
  return out;
}
const paras=(ls,[a,b])=>even(ls,a,b,PARA,12);
// 대본에는 시각이 없어서, 앞에 나온 대사 양으로 어림한다
function where(ls,[a,b]){
  const tot=ls.reduce((s,l)=>s+spoken(l),0),bef=ls.slice(0,a).reduce((s,l)=>s+spoken(l),0),len=ls.slice(a,b).reduce((s,l)=>s+spoken(l),0);
  const mins=tot>4900?45:22.5;let scene=0;for(let i=0;i<=a;i++)if(ls[i].k==='scene')scene++;
  return{from:Math.floor(bef/tot*mins),to:Math.max(1,Math.ceil((bef+len)/tot*mins)),scene:Math.max(1,scene),scenes:Math.max(1,ls.filter(l=>l.k==='scene').length),pct:Math.round(bef/tot*100)};
}
async function unzip(buf){
  const v=new DataView(buf),n=buf.byteLength;let e=n-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw Error('not zip');
  let p=v.getUint32(e+16,true);const cnt=v.getUint16(e+10,true),out=[];
  for(let i=0;i<cnt&&v.getUint32(p,true)===0x02014b50;i++){
    const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),o=v.getUint32(p+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));p+=46+nl+xl+cl;
    if(!/\.html?$/i.test(name)||/__MACOSX/.test(name))continue;
    const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),raw=new Uint8Array(buf,s,cs);
    const data=m===8?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():raw;
    out.push({name:name.split('/').pop(),html:new TextDecoder('windows-1252').decode(data)});
  }
  return out;
}
const epId=name=>{const m=name.match(/^(\d{1,2})(\d\d)\D/);return m?{s:+m[1],e:+m[2]}:null};
root.Script={parseEpisode,portions,paras,where,unzip,epId,spoken,words};
})(typeof globalThis!=='undefined'?globalThis:self);
