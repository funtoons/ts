// Tiny spreadsheet: a general evaluator for make.fun's formula subset (SPEC.md v1).
// Reads /input/<id>/workbook.txt, writes /output/<id>/values.txt. Node 22, no deps.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c});
const ie=v=>v!==null&&typeof v==='object'&&typeof v.e==='string';
const D=E('#DIV/0!'),V=E('#VALUE!'),R=E('#REF!'),N=E('#NAME?'),A=E('#N/A'),U=E('#NUM!'),C=E('#CIRC!');
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function tk(s){const t=[];let a=0;while(a<s.length){if(/^\s*$/.test(s.slice(a)))break;TK.lastIndex=a;const m=TK.exec(s);if(!m)throw 0;a=TK.lastIndex;if(m[1]!==undefined)t.push(['n',+m[1]]);else if(m[2]!==undefined)t.push(['s',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3]!==undefined)t.push(['r',m[3].replaceAll('$','')]);else if(m[4]!==undefined)t.push(['w',m[4].toUpperCase()]);else t.push(['o',m[5]])}return t}
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function ps(s){const t=tk(s);let i=0;
const o=v=>t[i]!==undefined&&t[i][0]==='o'&&t[i][1]===v;
function pr(){const x=t[i++];if(x===undefined)throw 0;
if(x[0]==='n'||x[0]==='s')return['l',x[1]];
if(x[0]==='r'){const p=x[1].split(':'),a=[p[0].charCodeAt(0)-64,+p[0].slice(1)];if(p.length===1)return['ref',a[0],a[1]];const b=[p[1].charCodeAt(0)-64,+p[1].slice(1)];return['rng',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
if(x[0]==='w'){if(o('(')){i++;const a=[];if(!o(')')){a.push(ex(1));while(o(',')){i++;a.push(ex(1))}}if(!o(')'))throw 0;i++;return['f',x[1],a]}if(x[1]==='TRUE')return['l',true];if(x[1]==='FALSE')return['l',false];return['nm',x[1]]}
if(x[1]==='('){const e=ex(1);if(!o(')'))throw 0;i++;return e}
throw 0}
function ex(m){let a;if(o('-')||o('+')){const q=t[i++][1];a=['u',q,ex(6)]}else{a=pr();while(o('%')){i++;a=['p',a]}}for(;;){const x=t[i];if(x===undefined||x[0]!=='o')break;const p=P[x[1]];if(p===undefined||p<m)break;const q=t[i++][1];a=['b',q,a,ex(p+1)]}return a}
const r=ex(1);if(i<t.length)throw 0;return r}
function wb(s){const cl=new Map(),od=[];
for(const l of s.split('\n')){if(!l)continue;const t=l.indexOf('\t'),ct=l.slice(t+1),rf=l.slice(0,t),c=rf.charCodeAt(0)-64,r=+rf.slice(1),g=ct[0]==='=';const x=[c,r,g,g?ps(ct.slice(1)):null,g?undefined:ct[0]==="'"?ct.slice(1):ct==='TRUE'?true:ct==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct];cl.set(r*32+c,x);if(g)od.push(x)}
const fs=[...cl.values()].filter(x=>x[2]),dp=new Map();
const cc=(n,a,b)=>{if(n[0]==='ref')a.push(n);else if(n[0]==='rng')b.push(n);else if(n[0]==='b'){cc(n[2],a,b);cc(n[3],a,b)}else if(n[0]==='u')cc(n[2],a,b);else if(n[0]==='p')cc(n[1],a,b);else if(n[0]==='f')for(const z of n[2])cc(z,a,b)};
for(const f of fs){const a=[],b=[];cc(f[3],a,b);const o=new Set();for(const s of a){const y=cl.get(s[2]*32+s[1]);if(y&&y[2])o.add(y)}for(const q of b)for(const y of fs)if(y[0]>=q[1]&&y[0]<=q[3]&&y[1]>=q[2]&&y[1]<=q[4])o.add(y);dp.set(f,[...o])}
const cr=new Set();
for(const f of fs){const sn=new Set([f]),st=[...dp.get(f)];let h=false;while(st.length){const w=st.pop();if(w===f){h=true;break}if(sn.has(w))continue;sn.add(w);for(const y of dp.get(w))st.push(y)}if(h)cr.add(f)}
const fin=x=>Number.isFinite(x)?x:U;
const cv=(c,r)=>{const x=cl.get(r*32+c);if(!x)return null;if(!x[2])return x[4];if(cr.has(x))return C;if(x[4]===undefined){const v=ev(x[3]);x[4]=v===null?0:v===undefined?V:v}return x[4]};
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(ie(v))return v;if(typeof v==='boolean')return v?1:0;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V};
const tt=v=>typeof v==='string'?v:v===null?'':ie(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)));
const tb=v=>{if(typeof v==='boolean')return v;if(ie(v))return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const or2=(a,b)=>{if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const l=a.toLowerCase(),m=b.toLowerCase();return l<m?-1:l>m?1:0}return+a<+b?-1:+a>+b?1:0};
const st2=(a,b)=>a!==null&&b!==null&&!ie(a)&&!ie(b)&&rk(a)===rk(b);
const rq=n=>n[0]==='rng'?[n[1],n[2],n[3],n[4]]:n[0]==='ref'?[n[1],n[2],n[1],n[2]]:null;
const co=(a,b,c,d)=>{const o=[];for(let r=b;r<=d;r++)for(let x=a;x<=c;x++)o.push(cv(x,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rq(x);if(q){for(const v of co(...q)){if(ie(v))return v;if(typeof v==='number')o.push(v)}}else{const v=tn(ev(x));if(ie(v))return v;o.push(v)}}return o};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!st2(x,v))continue;const o=or2(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const wh=v=>ie(v)?v:Math.trunc(v);
const ac=(a,l,h)=>a.length>=l&&a.length<=h;
const w2=a=>wh(tn(ev(a)));
function sd(a,l){if(!ac(a,1,2))return V;const t=tt(ev(a[0]));if(ie(t))return t;const n=a.length===2?w2(a[1]):1;if(ie(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function pt(a,k){if(!ac(a,1,1))return V;let n=tn(ev(a[0]));if(ie(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return k===0?d.getUTCFullYear():k===1?d.getUTCMonth()+1:d.getUTCDate()}
const ag=(a,d)=>{const x=nums(a);if(ie(x))return x;if(!x.length)return d;let s=0;for(const y of x)s+=y;return fin(s/(d===0?1:x.length))};
const mm=(a,h)=>{const x=nums(a);if(ie(x))return x;let m=x.length?x[0]:0;for(const y of x)if(h?y>m:y<m)m=y;return m};
const F={
SUM:a=>ag(a,0),
AVERAGE:a=>ag(a,D),
MIN:a=>mm(a,0),
MAX:a=>mm(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rq(x);if(q){for(const v of co(...q))if(typeof v==='number')n++;continue}const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||typeof v==='string'&&!ie(tn(v)))n++}return n},
IF:a=>{if(!ac(a,2,3))return V;const c=tb(ev(a[0]));return ie(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!ac(a,3,4))return V;const v=ev(a[0]);if(ie(v))return v;if(v===null)return A;const q=rq(a[1]);if(!q)return V;const c=w2(a[2]);if(ie(c))return c;const p=a.length===4?tb(ev(a[3])):true;if(ie(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=lk(v,co(q[0],q[1],q[0],q[3]),p?1:0);return k<0?A:cv(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!ac(a,2,3))return V;const q=rq(a[0]);if(!q)return V;let r=w2(a[1]);if(ie(r))return r;let c=1;if(a.length===3){c=w2(a[2]);if(ie(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return cv(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!ac(a,2,3))return V;const v=ev(a[0]);if(ie(v))return v;if(v===null)return A;const q=rq(a[1]);if(!q)return V;let t=1;if(a.length===3){t=w2(a[2]);if(ie(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=lk(v,co(...q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rq(x);for(const v of q?co(...q):[ev(x)]){const t=tt(v);if(ie(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{if(!ac(a,1,1))return V;const t=tt(ev(a[0]));return ie(t)?t:t.length},
DATE:a=>{if(!ac(a,3,3))return V;const p=[];for(const x of a){const v=w2(x);if(ie(v))return v;p.push(v)}if(p[0]<1900||p[0]>9999)return U;const ms=Date.UTC(p[0],p[1]-1,p[2]);if(!Number.isFinite(ms))return U;const s=Math.floor(ms/864e5)+25569;return s<61||s>2958465?U:s},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
function ev(n){switch(n[0]){
case'l':return n[1];
case'ref':return cv(n[1],n[2]);
case'rng':return V;
case'nm':return N;
case'u':{const v=ev(n[2]);if(n[1]==='+')return v;const x=tn(v);return ie(x)?x:x===0?0:-x}
case'p':{const x=tn(ev(n[1]));return ie(x)?x:x/100}
case'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):N;
case'b':return bn(n[1],ev(n[2]),ev(n[3]))}
throw 0}
function bn(o,a,b){if(o==='&'){const s=tt(a);if(ie(s))return s;const t=tt(b);return ie(t)?t:s+t}
if(o==='='||o==='<>'||o==='<'||o==='>'||o==='<='||o==='>='){if(ie(a))return a;if(ie(b))return b;const r=or2(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0}
const x=tn(a);if(ie(x))return x;const y=tn(b);if(ie(y))return y;
if(o==='+')return fin(x+y);if(o==='-')return fin(x-y);if(o==='*')return fin(x*y);if(o==='/')return y===0?D:fin(x/y);
if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p)}
const fm=v=>ie(v)?v.e:typeof v==='boolean'?v?'TRUE':'FALSE':typeof v==='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return od.map(x=>String.fromCharCode(64+x[0])+x[1]+'\t'+fm(cv(x[0],x[1]))+'\n').join('')}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
