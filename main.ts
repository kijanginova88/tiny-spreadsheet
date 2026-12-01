import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const V={e:'#VALUE!'},U={e:'#NUM!'},D={e:'#DIV/0!'},A={e:'#N/A'},R={e:'#REF!'},M={e:'#NAME?'},EP=Date.UTC(1899,11,30);
const isE=v=>v?.e;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|([<>=]{1,2}|[-+*/^&%(),]))/gy;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let RR=[];
function parse(src){RR=[];let i=0;TOK.lastIndex=0;const ts=[...src.matchAll(TOK)];const op=v=>ts[i]?.[5]===v;const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=[2,ts[i++][5],a,n()];return a};const prim=()=>{const t=ts[i++];if(t[1])return[0,+t[1]];if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const s=t[3].replaceAll('$','').split(':'),p=at(s[0]),q=s[1]?at(s[1]):p,g=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];RR.push(g);return[1,g,!s[1]]}if(t[4]){const w=t[4].toUpperCase(),a=[];if(op('(')){for(i++;!op(')');i+=op(',')?1:0)a.push(cmp());i++;return[5,w,a]}return[0,{TRUE:true,FALSE:false}[w]??M]}const e=cmp();return i++,e};const un=()=>{let a=op('-')||op('+')?[3,ts[i++][5],un()]:prim();for(;op('%');i++)a=[4,a];return a};const cmp=['^','*/','+-','&','=<> < > <= >='].reduce(bin,un);return cmp()}
function workbook(text){
const cells={},forms=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={ref,c,r};if(s[0]==='='){x.a=parse(s.slice(1));x.q=RR;forms.push(x)}else x.v=s[0]==="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);cells[r*32+c]=x}
const circ=new Set();
for(const f of forms){const s=new Set();for(const q of f.q)for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])s.add(g);f.d=s}
const cyc=(o,f,s=[o])=>[...f.d].some(d=>d===o||!s.includes(d)&&cyc(o,d,[...s,d]));
for(const f of forms)if(cyc(f,f))circ.add(f);
const get=(c,r)=>{const x=cells[r*32+c];if(!x||circ.has(x))return x?{e:'#CIRC!'}:null;return x.v??=ev(x.a)??0};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(isE(v))return v;if(typeof v!=='string')return+v||0;const m=NR.exec(v);return m?m[2]==='%'?+m[1]/100:+m[1]:V};
const toT=v=>typeof v==='number'?v===0?'0':''+(+v.toPrecision(15)):typeof v==='string'?v:v===null?'':isE(v)?v:v?'TRUE':'FALSE';
const toB=v=>{if(typeof v==='string'){const u=v.toUpperCase();return{TRUE:1,FALSE:0}[u]??V}return typeof v==='boolean'?v:isE(v)?v:v===null?false:v!==0};
const fin=x=>Number.isFinite(x)?x:U;
const rk=v=>+(typeof v==='string')+2*(typeof v==='boolean');
const ord=(a,b)=>{if(a===null||b===null){if(a===null&&b===null)return 0;const t=typeof(a??b),z=t==='number'?0:t==='string'?'':false;if(a===null)a=z;if(b===null)b=z}const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const rect=n=>n[0]===1?n[1]:null;
const all=(q,w)=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=(w?q[0]:q[2]);c++)o.push(get(c,r));return o};
const ag=(a,f)=>{const x=[];for(const n of a){const q=rect(n);for(const v of q?all(q):[toN(ev(n))]){if(isE(v))return v;if(typeof v==='number')x.push(v)}}return f(x)};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t){if(o*t<=0)f=k;else break}else if(o===0)return k}return f};
const wh=v=>isE(v)?v:Math.trunc(v);
const w2=n=>wh(toN(ev(n)));
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
function side(a,l){if(!cnt(a,1,2))return V;const t=toT(ev(a[0]));if(isE(t))return t;const n=a.length===2?w2(a[1]):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):t.slice(-n||9e9)}
function part(a,k){if(!cnt(a,1,1))return V;let n;if(isE(n=toN(ev(a[0]))))return n;if((n=Math.floor(n))<61||n>2958465)return U;return new Date(EP+n*864e5)['getUTC'+['FullYear','Month','Date'][k]]()+(k===1)}
const F={
SUM:a=>ag(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v==='number')n++}else{const v=ev(x);n+=typeof v==='number'?1:typeof v==='boolean'||typeof v==='string'&&!isE(toN(v))?1:0}}return n},
IF:a=>{if(!cnt(a,2,3))return V;const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const q=rect(a[1]);if(!q)return V;const c=w2(a[2]);if(isE(c))return c;const p=a.length===4?toB(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=look(v,all(q,1),p?1:0);return k<0?A:get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))return V;const q=rect(a[0]);if(!q)return V;let r=w2(a[1]),c=a.length===3?w2(a[2]):1;if(isE(r))return r;if(isE(c))return c;if(a.length!==3&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const q=rect(a[1]);if(!q)return V;const t=a.length===3?w2(a[2]):1;if(isE(t))return t;if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=look(v,all(q),Math.sign(t));return k<0?A:k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return V;const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return V;const p=a.map(w2);for(const x of p)if(isE(x))return x;if(p[0]<1900||p[0]>9999)return U;const s=Math.round((Date.UTC(p[0],p[1]-1,p[2])-EP)/864e5);return s>60&&s<2958466?s:U},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){const k=n[0];if(k===0)return n[1];if(k===1)return n[2]?get(n[1][0],n[1][1]):V;if(k===3){const v=ev(n[2]),x=toN(v);return n[1]==='+'?v:isE(x)?x:-x||0}if(k===4){const x=toN(ev(n[1]));return isE(x)?x:x/100}if(k===5){const f=F[n[1]];return f?f(n[2]):M}const o=n[1],a=ev(n[2]),b=ev(n[3]);if(o==='&'){const s=toT(a),t=isE(s)?s:toT(b);return isE(t)?t:s+t}if('=<>'.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const r=ord(a,b);return r===0?o.includes('='):r<0?o[0]==='<':o[0]==='>'||o==='<>'}const x=toN(a),y=toN(b);if(isE(x))return x;if(isE(y))return y;if(o==='/')return y===0?D:fin(x/y);if(o==='^'){if(x===0)return y?y<0?D:0:U;const p=Math.pow(x,y);return isNaN(p)?U:fin(p)}return fin(o==='+'?x+y:o==='-'?x-y:x*y)}
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+v;
return forms.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('')}
for(const id of fs.readdirSync(I).sort()){const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
