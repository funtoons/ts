import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',O=e.MAKEFUN_OUTPUT_DIR||'/output';
const E=c=>({e:c});
const[D,V,R,N,A,U,C]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(E);
const ie=v=>!!v?.e;
const nn=v=>typeof v=='number',ns=v=>typeof v=='string',nb=v=>typeof v=='boolean';
let M;
const TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|([\w][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const Q=['=<><><=>=','&','+-','*/','^'];
function ps(s){const t=[];for(const m of s.matchAll(TK)){if(m[1])t.push(['n',+m[1]]);else if(m[2])t.push(['s',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3])t.push(['r',m[3].replaceAll('$','')]);else if(m[4])t.push(['w',m[4].toUpperCase()]);else t.push(['o',m[5]])}let i=0;
const o=v=>t[i]?.[0]=='o'&&t[i][1]==v;
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const pr=()=>{const x=t[i++];if(!x)throw 0;
if('ns'.includes(x[0]))return['l',x[1]];
if(x[0]=='r'){const p=x[1].split(':'),a=rc(p[0]);if(!p[1])return['ref',a[0],a[1]];const b=rc(p[1]);return['rng',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
if(x[0]=='w'){if(o('(')){i++;const a=[];if(!o(')')){a.push(ex(1));while(o(',')){i++;a.push(ex(1))}}if(!o(')'))throw 0;i++;return['f',x[1],a]}if(x[1]=='TRUE'||x[1]=='FALSE')return['l',x[1]=='TRUE'];return['nm',x[1]]}
if(x[1]=='('){const e=ex(1);if(!o(')'))throw 0;i++;return e}
throw 0};
const ex=m=>{let a;if(o('-')||o('+')){const q=t[i++][1];a=['u',q,ex(6)]}else{a=pr();while(o('%')){i++;a=['p',a]}}for(;;){const x=t[i],p=x?.[0]=='o'?Q.findIndex(s=>s.includes(x[1]))+1:0;if(p<m)break;const q=t[i++][1];a=['b',q,a,ex(p+1)]}return a};
const r=ex(1);if(i<t.length)throw 0;return r}
const wb=s=>{const cl=[],fs=[];
for(const l of s.split('\n')){if(!l)continue;const[rf,ct]=l.split('\t'),c=rf.charCodeAt(0)-64,r=+rf.slice(1),g=ct[0]=='=';const x=[c,r,g,g?ps(ct.slice(1)):null,g?undefined:ct[0]=="'"?ct.slice(1):ct=='TRUE'?true:ct=='FALSE'?false:/^-?\d+\.?\d*$/.test(ct)?+ct:ct,rf];cl[r*32+c]=x;if(g)fs.push(x)}
const cc=(n,a,b)=>{if(n[0]=='ref')a.push(n);else if(n[0]=='rng')b.push(n);else if(n[0]=='b'){cc(n[2],a,b);cc(n[3],a,b)}else if(n[0]=='u'||n[0]=='p')cc(n[n[0]=='u'?2:1],a,b);else if(n[0]=='f')for(const z of n[2])cc(z,a,b)};
for(const f of fs){const a=[],b=[];cc(f[3],a,b);const o=new Set();for(const s of a){const y=cl[s[2]*32+s[1]];if(y?.[2])o.add(y)}for(const q of b)for(const y of fs)if(y[0]>=q[1]&&y[0]<=q[3]&&y[1]>=q[2]&&y[1]<=q[4])o.add(y);f[6]=o}
const cr=new Set();
for(const f of fs){const sn=[f],st=[...f[6]];while(st.length){const w=st.pop();if(w==f){cr.add(f);break}if(!sn.includes(w)){sn.push(w);st.push(...w[6])}}}
const fin=x=>isFinite(x)?x:U;
const cv=(c,r)=>{const x=cl[r*32+c];if(!x||!x[2])return x?x[4]:null;if(cr.has(x))return C;if(x[4]==undefined){const v=ev(x[3]);x[4]=v==null?0:v}return x[4]};
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>nn(v)?v:v==null?0:ie(v)?v:nb(v)?+v:(M=NT.exec(v))?M[1]/(M[2]?100:1):V;
const tt=v=>ns(v)?v:v==null?'':ie(v)?v:nb(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const tb=v=>nb(v)?v:ie(v)?v:v==null?false:nn(v)?v!=0:(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:V;
const or2=(a,b)=>{a??=nn(b)?0:ns(b)?'':false;b??=nn(a)?0:ns(a)?'':false;if(ns(a)&&ns(b))return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;if(typeof a==typeof b)return Math.sign(a-b);return nn(a)||nb(b)&&ns(a)?-1:1};
const rq=n=>n[0]=='rng'?n.slice(1):n[0]=='ref'?[n[1],n[2],n[1],n[2]]:null;
const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let x=q[0];x<=q[2];x++)o.push(cv(x,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rq(x);if(q){for(const v of co(q)){if(ie(v))return v;if(nn(v))o.push(v)}}else{const v=tn(ev(x));if(ie(v))return v;o.push(v)}}return o};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||v==null||ie(x)||ie(v)||typeof x!=typeof v)continue;const o=or2(x,v);if(t==0){if(o==0)return k;continue}if(t==1?o<=0:o>=0)f=k;else break}return f};
const w2=a=>{const v=tn(ev(a));return ie(v)?v:Math.trunc(v)};
const ac=(a,l,h)=>a.length>=l&&a.length<=h;
const sd=(a,l)=>{if(!ac(a,1,2))return V;const t=tt(ev(a[0]));if(ie(t))return t;const n=a.length==2?w2(a[1]):1;if(ie(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n)};
const pt=(a,k)=>{if(!ac(a,1,1))return V;let n=tn(ev(a[0]));if(ie(n))return n;if((n=Math.floor(n))<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const ag=(a,d)=>{const x=nums(a);return ie(x)?x:x.length?fin(x.reduce((s,y)=>s+y)/(d==0?1:x.length)):d};
const mm=(a,h)=>{const x=nums(a);return ie(x)?x:x.length?x.reduce((m,y)=>h?y>m?y:m:y<m?y:m,x[0]):0};
const F={
SUM:a=>ag(a,0),AVERAGE:a=>ag(a,D),MIN:a=>mm(a,0),MAX:a=>mm(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rq(x);if(q){n+=co(q).filter(nn).length;continue}const v=ev(x);n+=nn(v)||nb(v)?1:ns(v)&&!ie(tn(v))?1:0}return n},
IF:a=>{if(!ac(a,2,3))return V;const c=tb(ev(a[0]));return ie(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(!ac(a,3,4))return V;const v=ev(a[0]);if(ie(v))return v;if(v==null)return A;const q=rq(a[1]);if(!q)return V;const c=w2(a[2]);if(ie(c))return c;const p=a.length==4?tb(ev(a[3])):true;if(ie(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=lk(v,co([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:cv(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!ac(a,2,3))return V;const q=rq(a[0]);if(!q)return V;let r=w2(a[1]),c=1;if(ie(r))return r;if(a.length==3){c=w2(a[2]);if(ie(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return cv(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!ac(a,2,3))return V;const v=ev(a[0]);if(ie(v))return v;if(v==null)return A;const q=rq(a[1]);if(!q)return V;let t=1;if(a.length==3){t=w2(a[2]);if(ie(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return A;const k=lk(v,co(q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rq(x);for(const v of q?co(q):[ev(x)]){const t=tt(v);if(ie(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(!ac(a,1,1))return V;const t=tt(ev(a[0]));return ie(t)?t:t.length},
DATE:a=>{if(!ac(a,3,3))return V;const p=a.map(w2);for(const v of p)if(ie(v))return v;if(p[0]<1900||p[0]>9999)return U;const ms=Date.UTC(p[0],p[1]-1,p[2]);if(ms!=ms)return U;return(M=ms/864e5+25569)<61||M>2958465?U:M},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
const ev=n=>{switch(n[0]){
case'l':return n[1];
case'ref':return cv(n[1],n[2]);
case'rng':return V;
case'nm':return N;
case'u':{const v=ev(n[2]);if(n[1]=='+')return v;const x=tn(v);return ie(x)?x:-x||0}
case'p':{const x=tn(ev(n[1]));return ie(x)?x:x/100}
case'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):N;
case'b':return bn(n[1],ev(n[2]),ev(n[3]))}
throw 0};
const bn=(o,a,b)=>{if(o=='&'){const s=tt(a);if(ie(s))return s;const t=tt(b);return ie(t)?t:s+t}
if('=<>'.includes(o[0])){if(ie(a))return a;if(ie(b))return b;const r=or2(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0}
const x=tn(a);if(ie(x))return x;const y=tn(b);if(ie(y))return y;
if(o=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D;return fin(Math.pow(x,y))}
return o=='/'?y==0?D:fin(x/y):fin({'+':x+y,'-':x-y,'*':x*y}[o])};
const fm=v=>ie(v)?v.e:nb(v)?v?'TRUE':'FALSE':ns(v)?JSON.stringify(v):''+(v||0);
return fs.map(x=>x[5]+'\t'+fm(cv(x[0],x[1]))+'\n').join('')};
for(const id of fs.readdirSync(I)){const d=O+'/'+id;fs.mkdirSync(d,{recursive:!0});fs.writeFileSync(d+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt')+''))}
