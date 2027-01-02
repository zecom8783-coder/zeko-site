(function(G){
"use strict";
const te=new TextEncoder(),td=new TextDecoder();
const subtle=G.crypto&&G.crypto.subtle;
const U8=(x)=>x instanceof Uint8Array?x:(typeof x==="string"?te.encode(x):new Uint8Array(x));
const hex=(b)=>Array.from(U8(b),x=>x.toString(16).padStart(2,"0")).join("");
function unhex(s){s=String(s).replace(/0x/gi,"").replace(/[\s:,-]/g,"");if(s.length%2||/[^0-9a-f]/i.test(s))throw new Error("نص hex غير صالح (أرقام 0-9 وحروف a-f، عدد زوجي)");const o=new Uint8Array(s.length/2);for(let i=0;i<o.length;i++)o[i]=parseInt(s.substr(i*2,2),16);return o}
function b64(b){let s="";b=U8(b);for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
function unb64(s){s=String(s).replace(/\s+/g,"").replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";if(/[^A-Za-z0-9+/=]/.test(s))throw new Error("نص Base64 غير صالح");const r=atob(s),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
const b64u=(b)=>b64(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function utf8(b){try{return new TextDecoder("utf-8",{fatal:true}).decode(b)}catch(e){throw new Error("النتيجة مش نص UTF-8 صالح (بيانات ثنائية)")}}
function md5(data){const b=U8(data),len=b.length;const K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;const n=(((len+8)>>>6)+1)*64,buf=new Uint8Array(n);buf.set(b);buf[len]=0x80;const dv=new DataView(buf.buffer);dv.setUint32(n-8,(len<<3)>>>0,true);dv.setUint32(n-4,Math.floor(len/536870912),true);
for(let o=0;o<n;o+=64){const M=[];for(let i=0;i<16;i++)M[i]=dv.getUint32(o+i*4,true);let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=(7*i)%16}
F=(F+A+K[i]+M[g])>>>0;A=D;D=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0}
a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
const out=new Uint8Array(16),ov=new DataView(out.buffer);ov.setUint32(0,a0,true);ov.setUint32(4,b0,true);ov.setUint32(8,c0,true);ov.setUint32(12,d0,true);return out}
const RC=[0x0000000000000001n,0x0000000000008082n,0x800000000000808An,0x8000000080008000n,0x000000000000808bn,0x0000000080000001n,0x8000000080008081n,0x8000000000008009n,0x000000000000008an,0x0000000000000088n,0x0000000080008009n,0x000000008000000an,0x000000008000808bn,0x800000000000008bn,0x8000000000008089n,0x8000000000008003n,0x8000000000008002n,0x8000000000000080n,0x000000000000800an,0x800000008000000an,0x8000000080008081n,0x8000000000008080n,0x0000000080000001n,0x8000000080008008n];
const PILN=[10,7,11,17,18,3,5,16,8,21,24,4,15,23,19,13,12,2,20,14,22,9,6,1],ROTC=[1,3,6,10,15,21,28,36,45,55,2,14,27,41,56,8,25,43,62,18,39,61,20,44],M64=(1n<<64n)-1n;
const rotl=(x,n)=>((x<<BigInt(n))|(x>>BigInt(64-n)))&M64;
function keccakf(s){for(let r=0;r<24;r++){const bc=[];for(let i=0;i<5;i++)bc[i]=s[i]^s[i+5]^s[i+10]^s[i+15]^s[i+20];for(let i=0;i<5;i++){const t=bc[(i+4)%5]^rotl(bc[(i+1)%5],1);for(let j=0;j<25;j+=5)s[j+i]^=t}
let t=s[1];for(let i=0;i<24;i++){const j=PILN[i],b=s[j];s[j]=rotl(t,ROTC[i]);t=b}
for(let j=0;j<25;j+=5){for(let i=0;i<5;i++)bc[i]=s[j+i];for(let i=0;i<5;i++)s[j+i]^=(bc[(i+1)%5]^M64)&bc[(i+2)%5]}
s[0]^=RC[r]}}
function sha3(data,bits){const rate=200-2*(bits/8),b=U8(data),n=(Math.floor(b.length/rate)+1)*rate,buf=new Uint8Array(n);buf.set(b);buf[b.length]^=0x06;buf[n-1]^=0x80;const s=new Array(25).fill(0n),dv=new DataView(buf.buffer);
for(let o=0;o<n;o+=rate){for(let i=0;i<rate/8;i++)s[i]^=dv.getBigUint64(o+i*8,true);keccakf(s)}
const out=new Uint8Array(200),ov=new DataView(out.buffer);for(let i=0;i<25;i++)ov.setBigUint64(i*8,s[i],true);return out.slice(0,bits/8)}
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(data){const b=U8(data);let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return ((c^0xFFFFFFFF)>>>0).toString(16).padStart(8,"0")}
function adler32(data){const b=U8(data);let a=1,s=0;for(let i=0;i<b.length;i++){a=(a+b[i])%65521;s=(s+a)%65521}return (((s<<16)|a)>>>0).toString(16).padStart(8,"0")}
const SUB={"sha1":"SHA-1","sha256":"SHA-256","sha384":"SHA-384","sha512":"SHA-512"};
async function hashBytes(alg,data){const b=U8(data);if(alg==="md5")return md5(b);if(alg==="sha3-256")return sha3(b,256);if(alg==="sha3-512")return sha3(b,512);if(SUB[alg])return new Uint8Array(await subtle.digest(SUB[alg],b));throw new Error("خوارزمية غير مدعومة: "+alg)}
async function hashHex(alg,data){if(alg==="crc32")return crc32(data);if(alg==="adler32")return adler32(data);return hex(await hashBytes(alg,data))}
const BLK={md5:64,sha1:64,sha256:64,sha384:128,sha512:128};
async function hmac(alg,key,msg){const bs=BLK[alg];let k=U8(key);if(k.length>bs)k=await hashBytes(alg,k);const kp=new Uint8Array(bs);kp.set(k);const ip=kp.map(x=>x^0x36),op=kp.map(x=>x^0x5c),m=U8(msg);const inner=new Uint8Array(bs+m.length);inner.set(ip);inner.set(m,bs);const ih=await hashBytes(alg,inner);const outer=new Uint8Array(bs+ih.length);outer.set(op);outer.set(ih,bs);return hashBytes(alg,outer)}
const B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function b32enc(b,pad){b=U8(b);let bits=0,v=0,o="";for(const x of b){v=(v<<8)|x;bits+=8;while(bits>=5){o+=B32[(v>>>(bits-5))&31];bits-=5}}if(bits)o+=B32[(v<<(5-bits))&31];if(pad!==false)while(o.length%8)o+="=";return o}
function b32dec(s){s=String(s).toUpperCase().replace(/[\s=-]/g,"");let bits=0,v=0;const o=[];for(const ch of s){const i=B32.indexOf(ch);if(i<0)throw new Error("حرف غير صالح في Base32: "+ch);v=(v<<5)|i;bits+=5;if(bits>=8){o.push((v>>>(bits-8))&255);bits-=8}}return new Uint8Array(o)}
function pemWrap(label,buf){const s=b64(buf).match(/.{1,64}/g).join("\n");return "-----BEGIN "+label+"-----\n"+s+"\n-----END "+label+"-----"}
function pemUnwrap(pem){const m=String(pem).match(/-----BEGIN [A-Z ]+-----([\s\S]+?)-----END [A-Z ]+-----/);return unb64(m?m[1]:pem)}
function rnd(n){const a=new Uint8Array(n);G.crypto.getRandomValues(a);return a}
function rint(max){if(max<=0||max>4294967296)throw new Error("نطاق غير صالح");const lim=Math.floor(4294967296/max)*max;const a=new Uint32Array(1);do{G.crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%max}
G.SecCore={U8,hex,unhex,b64,unb64,b64u,utf8,md5,sha3,crc32,adler32,hashBytes,hashHex,hmac,b32enc,b32dec,pemWrap,pemUnwrap,rnd,rint,te,td,subtle};
if(typeof module!=="undefined")module.exports=G.SecCore;
})(typeof globalThis!=="undefined"?globalThis:this);
