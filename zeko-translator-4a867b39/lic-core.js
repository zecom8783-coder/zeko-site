/* Zeko license core v1
   Shared by the web app, the owner's code tool and (mirrored line for line) the Android app.
   A code is 20 base32 characters: 8 payload bytes + 4 signature bytes.
   payload = [ver][tier][exp3][holder2][serial]
   signature = first 4 bytes of HMAC-SHA256(key, payload)
*/
(function(root){
var AB="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var KEYSTR="C4YA21VF5WKZ6HMT84KKRFT7PDWQ3AJFVDZT9AK1MVDS4NY3XWQG";
var BASE_DAY=Date.UTC(2026,0,1);
var VER=1;

var TIERS={
 0:{id:0,name_ar:"المجانية",name_en:"Free",daily:40,cam:false,gloss:false,devices:1},
 1:{id:1,name_ar:"خفيف",name_en:"Light",daily:200,cam:false,gloss:false,devices:1},
 2:{id:2,name_ar:"برو",name_en:"Pro",daily:0,cam:true,gloss:true,devices:1},
 3:{id:3,name_ar:"أعمال",name_en:"Business",daily:0,cam:true,gloss:true,devices:3}
};
var PRICES={1:{m:39,y:299},2:{m:79,y:599},3:{m:249,y:1999}};

function b32enc(bytes){
  var bits="";
  for(var i=0;i<bytes.length;i++){var b=bytes[i]&255;var s=b.toString(2);while(s.length<8)s="0"+s;bits+=s;}
  while(bits.length%5)bits+="0";
  var o="";
  for(var j=0;j<bits.length;j+=5)o+=AB[parseInt(bits.substr(j,5),2)];
  return o;
}
function b32dec(s){
  s=String(s||"").toUpperCase().replace(/[^0-9A-Z]/g,"");
  if(s.length===23&&(s.indexOf("ZKO")===0||s.indexOf("ZK0")===0))s=s.slice(3);
  var out=[],acc=0,bits=0;
  for(var i=0;i<s.length;i++){
    var ch=s[i];
    if(ch==="O")ch="0";else if(ch==="I"||ch==="L")ch="1";
    var v=AB.indexOf(ch);
    if(v<0)return null;
    acc=(acc<<5)|v;bits+=5;
    if(bits>=8){bits-=8;out.push((acc>>bits)&255);}
  }
  return out;
}
function sha256(msg){
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var m=msg.slice(0);var l=m.length*8;
  m.push(0x80);while(m.length%64!==56)m.push(0);
  var hi=Math.floor(l/4294967296),lo=l>>>0;
  m.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
  function r(x,n){return (x>>>n)|(x<<(32-n));}
  for(var off=0;off<m.length;off+=64){
    var w=new Array(64);
    for(var i=0;i<16;i++)w[i]=((m[off+i*4]<<24)|(m[off+i*4+1]<<16)|(m[off+i*4+2]<<8)|m[off+i*4+3])|0;
    for(var i2=16;i2<64;i2++){var s0=r(w[i2-15],7)^r(w[i2-15],18)^(w[i2-15]>>>3),s1=r(w[i2-2],17)^r(w[i2-2],19)^(w[i2-2]>>>10);w[i2]=(w[i2-16]+s0+w[i2-7]+s1)|0;}
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(var i3=0;i3<64;i3++){
      var S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^((~e)&g),t1=(h+S1+ch+K[i3]+w[i3])|0;
      var S0=r(a,2)^r(a,13)^r(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
  }
  var out=[];
  for(var i4=0;i4<8;i4++)out.push((H[i4]>>>24)&255,(H[i4]>>>16)&255,(H[i4]>>>8)&255,H[i4]&255);
  return out;
}
function hmac(key,msg){
  var k=key.slice(0);if(k.length>64)k=sha256(k);while(k.length<64)k.push(0);
  var ip=[],op=[];
  for(var i=0;i<64;i++){ip.push(k[i]^0x36);op.push(k[i]^0x5c);}
  var inner=sha256(ip.concat(msg)),outer=sha256(op.concat(inner));
  return outer;
}
function key(){return b32dec(KEYSTR).slice(0,32);}

function payload(tier,expDays,holder,serial){
  var h=("0000"+String(holder|0)).slice(-4);
  return [VER&255,tier&255,(expDays>>16)&255,(expDays>>8)&255,expDays&255,
          ((h.charCodeAt(0)-48)*10+(h.charCodeAt(1)-48))&255,
          ((h.charCodeAt(2)-48)*10+(h.charCodeAt(3)-48))&255,
          serial&255];
}
function dayFromDate(d){return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-BASE_DAY)/86400000);}
function dateFromDay(n){return new Date(BASE_DAY+n*86400000);}
function isoDate(d){var p=function(x){return (x<10?"0":"")+x;};return d.getUTCFullYear()+"-"+p(d.getUTCMonth()+1)+"-"+p(d.getUTCDate());}

function makeCode(tier,expDays,holder,serial){
  var pl=payload(tier,expDays,holder,serial);
  var sig=hmac(key(),pl).slice(0,4);
  var raw=b32enc(pl.concat(sig));
  return "ZKO-"+raw.slice(0,5)+"-"+raw.slice(5,10)+"-"+raw.slice(10,15)+"-"+raw.slice(15,20);
}
function verify(code,holder){
  var raw=b32dec(code);
  if(!raw||raw.length!==12)return {ok:false,err:"format"};
  var pl=raw.slice(0,8),sig=raw.slice(8,12);
  var want=hmac(key(),pl).slice(0,4);
  var diff=0;for(var i=0;i<4;i++)diff|=sig[i]^want[i];
  if(diff!==0)return {ok:false,err:"sig"};
  if(pl[0]!==VER)return {ok:false,err:"ver"};
  var tier=pl[1];if(!TIERS[tier]||tier===0)return {ok:false,err:"tier"};
  var expDays=(pl[2]<<16)|(pl[3]<<8)|pl[4];
  var hd=String(pl[5]).padStart(2,"0")+String(pl[6]).padStart(2,"0");
  if(holder!=null&&String(holder).replace(/\D/g,"").length===4&&String(holder).replace(/\D/g,"")!==hd)return {ok:false,err:"holder"};
  var exp=dateFromDay(expDays);
  return {ok:true,tier:tier,expDays:expDays,exp:isoDate(exp),holder:hd,serial:pl[7]};
}
function fmtCode(code){var raw=b32dec(code);if(!raw||raw.length!==12)return String(code||"").toUpperCase();var s=b32enc(raw);return "ZKO-"+s.slice(0,5)+"-"+s.slice(5,10)+"-"+s.slice(10,15)+"-"+s.slice(15,20);}

var api={AB:AB,b32enc:b32enc,b32dec:b32dec,sha256:sha256,hmac:hmac,key:key,makeCode:makeCode,verify:verify,fmtCode:fmtCode,
         dayFromDate:dayFromDate,dateFromDay:dateFromDay,isoDate:isoDate,TIERS:TIERS,PRICES:PRICES,VER:VER};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ZL=api;
})(typeof globalThis!=="undefined"?globalThis:this);
