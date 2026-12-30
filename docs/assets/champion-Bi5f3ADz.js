import{o as e}from"./clave-ZJG5ud-v.js";import{t}from"./tele-YdbergYy.js";import{n}from"./html-DmBJBSBf.js";import{c as r,n as i,t as a}from"./fitlabel-E7w0D5zd.js";import{i as o}from"./icons-Gzrfh5d1.js";import{dr as s}from"./index-C9zqdQ5n.js";import{n as c}from"./guia-DgeQkfAg.js";function l(e,t,n=`button`){let r=null;e.addEventListener(`pointerdown`,e=>{r=e.target.closest(n)}),e.addEventListener(`pointercancel`,()=>{r=null}),e.addEventListener(`pointerup`,i=>{let a=i.target.closest(n),o=a&&a===r&&e.contains(a);r=null,o&&t(a,i)}),e.addEventListener(`click`,r=>{if(r.detail!==0)return;let i=r.target.closest(n);i&&e.contains(i)&&t(i,r)})}var u=(e,t=``)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"${t}>${e}</svg>`,d={seguir:u(`<path d="M5 12h13M13 6l6 6-6 6"/>`),descanso:u(`<path d="M9.6 2.7h4.8M12 2.7v3M18.2 6.4l1.5 1.5" stroke-width="2.4"/><circle cx="12" cy="13.6" r="8" fill="#fff" stroke="none"/><path d="M12 9.3v4.3l2.8 1.7" stroke="#10201a" stroke-width="2.2"/>`),camara:u(`<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3v10H4z"/><circle cx="12" cy="13.3" r="3.2"/>`),ojo:u(`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>`),fichas:u(`<rect x="3.5" y="5" width="10" height="14" rx="1.5"/><path d="M16.5 7.5l3.4 1-3 11.2-4.6-1.2"/>`),tactica:u(`<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M12 4.5v15M8 9.5h.01M8 14.5h.01M16 12h.01"/>`),cambios:u(`<path d="M7 4v14M3.5 14.5 7 18l3.5-3.5M17 20V6M13.5 9.5 17 6l3.5 3.5"/>`),controles:u(`<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01"/>`),salir:u(`<path d="M10 4.5H5.5v15H10M14 8l4 4-4 4M18 12H9"/>`),cerrar:u(`<path d="M6 6l12 12M18 6 6 18"/>`,` stroke-width="2.8"`)},f=(e,t=`Cerrar`)=>`<div class="pz-cab"><h2 class="pz-tit">${e}</h2><button type="button" class="pz-x" aria-label="${t}">${d.cerrar}</button></div>`,p=({cls:e=``,titulo:t,sub:n=``,ico:r=d.seguir,extra:i=``,attrs:a=``})=>`<button type="button" class="pz-fila ${e}" ${a}><span class="pz-tx"><b>${t}</b><small>${n}</small></span>${i}<i class="pz-ico" aria-hidden="true">${r}</i></button>`,m=e=>e==null?``:`<i class="pz-res ${e?`si`:`no`}" aria-hidden="true">${e?u(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`,` stroke-width="3.2"`):u(`<path d="M7 7l10 10M17 7 7 17"/>`,` stroke-width="3"`)}</i>`,h=22050,g=null,_=null,v={a:[730,1250,2500],e:[480,1850,2550],i:[310,2250,2900],o:[500,900,2450],u:[340,760,2400]},y=`aaeeeiooua`,b=Math.random,x=e=>e[b()*e.length|0],S=()=>(b()+b()+b()-1.5)*1.15;function C(){if(_)return _;let e=65536,t=new Float32Array(e),n=625341585;for(let r=0;r<e;r++)n^=n<<13,n^=n>>>17,n^=n<<5,t[r]=(n>>>0)/2147483648-1;return _=t}function w(e,t,n,r){let i=2*Math.PI*Math.min(e,h*.45)/h,a=Math.sin(i)/(2*t),o=1+a;n[r]=a/o,n[r+1]=-2*Math.cos(i)/o,n[r+2]=(1-a)/o}var T=()=>new Promise(e=>setTimeout(e,0)),E=e=>[Math.cos((e+1)*Math.PI/4),Math.sin((e+1)*Math.PI/4)];function D(e,t,n,r){let i=C(),a=e.length,o=new Float64Array(9),[s,c]=E(r.pan),l=b(),u=0,d=b()*65536|0,f=0,p=n[0].v[0]*r.fs,m=n[0].v[1]*r.fs,g=n[0].v[2]*r.fs,_=0,v=0,y=0,x=0,S=0,T=0,D=0,O=0,k=r.gain,A=r.asp;for(let C of n){let n=h*(C.at??.022),E=h*(C.rl??.05),j=Math.max(0,C.a|0),M=Math.min(a,C.b|0),N=Math.max(1,M-j),P=C.c===1?h*(.05+b()*.03):C.c===2?h*.05:C.c===3?h*.03:0,F=C.v[0]*r.fs,I=C.v[1]*r.fs,L=C.v[2]*r.fs,ee=(C.f0b-C.f0a)/N,te=C.f0a,R=0;for(let a=j;a<M;a++){let N=a-j;if(!(N&31)){let e=C.c===2&&N<P,t=e?280*r.fs:F,n=e?1150*r.fs:I;p+=(t-p)*.32,m+=(n-m)*.26,g+=(L-g)*.2,w(p,5.5,o,0),w(m,9,o,3),w(g,12,o,6),R+=(b()-.5)*.012,R*=.96}te+=ee,l+=te*(1+R)/h,l>=1&&--l,u+=.32*(2*l-1-u);let z=i[d++&65535],B=(n>0?Math.min(1,N/n):1)*(E>0?Math.min(1,(M-a)/E):1)*C.amp,V=1,ne=0;N<P&&(C.c===1?(V=.15,ne=.55*Math.min(1,(P-N)/(h*.02))):C.c===3?N<P*.7?B=0:(V=.3,ne=.9):C.c===2&&(B*=.55));let H=u*V+z*A,U=o[0]*(H-v)-o[1]*y-o[2]*x;x=y,y=U;let W=o[3]*(H-v)-o[4]*S-o[5]*T;T=S,S=W;let re=o[6]*(H-v)-o[7]*D-o[8]*O;O=D,D=re,v=_,_=H;let G=((U+W*.75+re*.35)*B+(z-f)*ne*B*r.hiss)*k;f=z,e[a]+=G*s,t[a]+=G*c}}}function O(e,t){let n=[],r=b()*.6;for(;r<e;){let i=3+(b()*9|0),a=1.05+b()*.15,o=.82+b()*.1,s=b()*i|0;for(let c=0;c<i&&r<e;c++){let e=.1+b()*.13,l=c/i,u=t*(a+(o-a)*l)*(c===s?1.14:1)*(1+(b()-.5)*.06),d=b(),f=d<.3?1:d<.48?2:d<.68?3:0;n.push({a:r*h,b:(r+e)*h,f0a:u,f0b:u*(.96+b()*.06),v:v[x(y)],amp:c===s?1:.7+b()*.25,c:f}),r+=e+(b()<.12?.04+b()*.08:0)}r+=.18+b()*1.1}return n}function k(e,t,n){let{v0:r,v1:i,t0:a,att:o,hold:s,up:c,peak:l,end:u}=n,d=a+b()*.14,f=Math.min(e-d-.02,s+b()*.5),p=d+f*l,m=t*(1+(b()-.5)*.08);return[{a:d*h,b:p*h,f0a:m,f0b:m*c,v:v[r],amp:1,c:0,at:o*(.7+b()*.6),rl:0},{a:p*h,b:(d+f)*h,f0a:m*c,f0b:m*u,v:v[i],amp:1,c:0,at:0,rl:Math.min(.45,f*.5)}]}async function A(e,t,n,r=.8){let i=[557,593,641,677],a=[113,277];for(let[o,s]of[[e,0],[t,11]]){let e=o.length,t=new Float32Array(e),c=o.slice();for(let n of i){let i=n+s,a=new Float32Array(i),o=0,l=0;for(let n=0;n<e;n++){let e=a[o];l=e*.62+l*.38,a[o]=c[n]+l*r,t[n]+=e*.25,++o>=i&&(o=0)}await T()}for(let n of a){let r=n+s,i=new Float32Array(r),a=0;for(let n=0;n<e;n++){let e=i[a],o=t[n],s=-.5*o+e;i[a]=o+.5*s,t[n]=s,++a>=r&&(a=0)}}for(let r=0;r<e;r++)o[r]=c[r]*(1-n*.5)+t[r]*n;await T()}}function j(e,t){let n=1-Math.exp(-2*Math.PI*t/h),r=0;for(let t=0;t<e.length;t++)r+=n*(e[t]-r),e[t]=r}function M(e,t,n){let r=0;for(let n=0;n<e.length;n++)r+=e[n]*e[n]+t[n]*t[n];let i=n/Math.max(1e-6,Math.sqrt(r/(2*e.length))),a=0;for(let n=0;n<e.length;n++)e[n]*=i,t[n]*=i,a=Math.max(a,Math.abs(e[n]),Math.abs(t[n]));if(a>.95){let n=.95/a;for(let r=0;r<e.length;r++)e[r]*=n,t[r]*=n}}var N=()=>{let e=b()<.5;return{w:e,f0:e?185+b()*65:98+b()*42,fs:(e?1.15:1)*(.96+b()*.08)}};function P(e,t){let n=Math.round(t*h);try{return new AudioBuffer({numberOfChannels:2,length:n,sampleRate:h})}catch{}try{return e.createBuffer(2,n,h)}catch{return null}}async function F(e,t=7,n=30){let r=.6,i=Math.round(t*h),a=Math.round((t+r)*h),o=new Float32Array(a),s=new Float32Array(a);for(let e=0;e<n;e++){let e=N(),n=b()<.15;D(o,s,O(t+r,e.f0),{fs:e.fs,pan:(b()*2-1)*.9,gain:n?.9:.25+b()*.4,asp:.05+b()*.05,hiss:n?.2:.1}),await T()}for(let e of[o,s])j(e,2600),j(e,3200);await A(o,s,.5),M(o,s,.12);let c=P(e,t);if(!c)return null;let l=Math.round(r*h);for(let[e,t]of[[o,0],[s,1]]){let n=c.getChannelData(t);for(let t=0;t<i;t++)n[t]=e[t];for(let t=0;t<l;t++){let r=t/l;n[t]=e[t]*Math.sqrt(r)+e[i+t]*Math.sqrt(1-r)}}return c}async function I(e,t=5,n=160){let r=P(e,t);if(!r)return null;let i=r.getChannelData(0),a=r.getChannelData(1),o=C(),s=i.length,c=new Float64Array(3);for(let e=0;e<n;e++){let[n,r]=E((b()*2-1)*.95),l=b()<.07?1:.22+b()*.45,u=1/(3.6+b()*2.2),d=.02+Math.abs(S())*.11+(b()<.1?b()*.5:0),f=t*(.48+b()*.44);for(w(b()<.35?650+b()*450:1300+b()*1700,.9+b()*1.5,c,0);d<f;){let e=l*Math.min(1,(f-d)/.8)*(.75+b()*.5),t=Math.round(d*h),p=h*(.0028+b()*.004),m=0,g=0,_=0,v=0,y=b()*65536|0,x=Math.min(s-t,Math.round(p*6));for(let s=0;s<x;s++){let l=o[y++&65535]*Math.exp(-s/p)*Math.min(1,s/6),u=c[0]*(l-g)-c[1]*_-c[2]*v;v=_,_=u,g=m,m=l;let d=(u*1.6+l*.25)*e;i[t+s]+=d*n,a[t+s]+=d*r}d+=u*(1+(b()-.5)*.14),u*=1+(b()-.5)*.03}e%20==19&&await T()}return j(i,6500),j(a,6500),await A(i,a,.32,.72),M(i,a,.16),r}async function L(e,t){let n={oh:{sec:1.7,voices:30,shape:{v0:`o`,v1:`u`,t0:.02,att:.2,hold:1.05,up:1.28,peak:.42,end:.92},asp:.12,rms:.13,shout:1},groan:{sec:1.6,voices:28,shape:{v0:`o`,v1:`o`,t0:.02,att:.16,hold:1,up:1.08,peak:.2,end:.72},asp:.14,rms:.11,shout:1},roar:{sec:3,voices:44,shape:{v0:`e`,v1:`a`,t0:0,att:.1,hold:2,up:1.12,peak:.35,end:.88},asp:.18,rms:.17,shout:1.65}}[t],r=P(e,n.sec);if(!r)return null;let i=r.getChannelData(0),a=r.getChannelData(1);for(let e=0;e<n.voices;e++){let t=N();D(i,a,k(n.sec,t.f0*n.shout,n.shape),{fs:t.fs*(n.shout>1?1.08:1),pan:(b()*2-1)*.9,gain:.3+b()*.5,asp:n.asp,hiss:0}),e%2==1&&await T()}return j(i,3400),j(a,3400),await A(i,a,.42),M(i,a,n.rms),r}function ee(e){return g||(g=(async()=>{let t={};return await T(),t.clap=await I(e),t.murmur=await F(e),t.oh=await L(e,`oh`),t.roar=await L(e,`roar`),t.groan=await L(e,`groan`),t})().catch(e=>(console.warn(`público`,e),g=null,{})))}var te=class{constructor(e,t){this.ctx=e,this.B=null,this.dead=!1,this.level=.3,this.srcs=new Set,this.bus=e.createGain(),this.bus.gain.value=+!document.hidden,this.bus.connect(t||e.destination),this.mur=e.createGain(),this.mur.gain.value=0,this.mur.connect(this.bus),this.onVis=()=>{try{this.bus.gain.setTargetAtTime(+!document.hidden,e.currentTime,.08)}catch{}},document.addEventListener(`visibilitychange`,this.onVis),this.ready=ee(e).then(t=>{if(this.dead||!t.murmur)return!1;this.B=t;for(let[n,r,i]of[[1,0,1],[.93,3.1,.7]]){let a=e.createBufferSource(),o=e.createGain();a.buffer=t.murmur,a.loop=!0,a.playbackRate.value=n,o.gain.value=i,a.connect(o),o.connect(this.mur),a.start(e.currentTime+.02,r),this.srcs.add(a)}return this.setLevel(this.level,.8),!0})}setLevel(e,t=.35){this.level=e,this.B&&!this.dead&&this.mur.gain.setTargetAtTime(e*1.6,this.ctx.currentTime,t)}play(e,t=1,n=1,r=0){let i=this.B?.[e];if(!i||this.dead)return!1;let a=this.ctx,o=a.createBufferSource(),s=a.createGain();return o.buffer=i,o.playbackRate.value=n,s.gain.value=t,o.connect(s),s.connect(this.bus),o.start(a.currentTime+r),this.srcs.add(o),o.onended=()=>{this.srcs.delete(o);try{s.disconnect()}catch{}},!0}applause(e=1,t=0){return this.play(`clap`,e,.93+b()*.14,t)}ooh(e=1){return this.play(`oh`,e,.95+b()*.1)}groan(e=1){return this.play(`groan`,e,.94+b()*.1)}roar(e=1){return this.play(`roar`,e,.96+b()*.08)}ovation(){let e=this.roar(.9);return this.applause(1,.1),this.applause(.95,1.9),this.applause(.75,3.6),e}stop(e=.5){if(!this.dead){this.dead=!0,document.removeEventListener(`visibilitychange`,this.onVis);try{this.bus.gain.setTargetAtTime(0,this.ctx.currentTime,e/3)}catch{}setTimeout(()=>{for(let e of this.srcs)try{e.stop()}catch{}this.srcs.clear();try{this.bus.disconnect()}catch{}},e*1e3+150)}}},R=.5,z=3,B=/^[IVX]+$/,V=e=>String(e??``).replace(/\s*\([^)]*\)/g,``).split(` · `).filter(Boolean);function ne(e,t,n){if(n(e)<=t)return e;let r=e.split(` `),i=r.length>1&&B.test(r.at(-1))?` `+r.pop():``,a=r.join(` `);if(r.length>1&&!i){for(let e of[`${r[0]} ${r[1][0]}.`,r[0]])if(n(e)<=t)return e}let o=i?a:r[0],s=o;for(let e=o.length-1;e>=1&&(s=`${o.slice(0,e).trimEnd()}.${i}`,!(n(s)<=t));e--);return s}function H(e,t){let n=e.split(` `);if(n.length<2)return null;let r=n.slice(1).map((e,t)=>[n.slice(0,t+1).join(` `),n.slice(t+1).join(` `)]),i=e=>Math.max(...e.map(t));return r.sort((e,t)=>i(e)-i(t))[0]}function U(e,t,{letra:n,alto:r,ancho:i,minima:a=11}){let o=e.map(V),s=Math.min(n,Math.floor((r-z)/2)),c=t.map(e=>Math.max(1,e-R)),l=(e,t)=>c[t]/Math.max(...e.map(i)),u=e=>Math.floor(e*10)/10,d=o.every(e=>e.length<2),f=o.map(e=>[e.join(` `)]),p=d?Math.min(n,...f.map(l)):0,m=o.map((e,t)=>{if(e.length>1)return e;let n=H(e[0]||``,i);return n&&l(f[t],t)<s&&l(n,t)>l(f[t],t)?n:f[t]}),h=Math.min(s,...m.map(l));return p>=a&&p>=h?{letra:u(p),lados:f}:h>=a?{letra:u(h),lados:m}:{letra:a,lados:o.map((e,t)=>{let n=c[t]/a,r=e.length>1?e:H(e[0]||``,i);return r&&r.every(e=>i(e)<=n)?r:e.map(e=>ne(e,n,i))})}}var W=`#efe5cd`,re=`#cdbd99`,G=`#b0874f`,ie=`#7f6646`,ae=`#2a2420`,oe=W,K=[`#f6f1e6`,`#d8641c`,`#b8431c`,`#7a3018`],q=e=>[1,3,5].map(t=>{let n=parseInt(e.slice(t,t+2),16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}),se=([e,t,n])=>{let r=Math.cbrt(.4122*e+.5363*t+.0514*n),i=Math.cbrt(.2119*e+.6807*t+.1074*n),a=Math.cbrt(.0883*e+.2817*t+.63*n);return[.2105*r+.7936*i-.0041*a,1.978*r-2.4286*i+.4506*a,.0259*r+.7828*i-.8087*a]};function ce(e,t,n){let r=t.stonePaleta?.length?t.stonePaleta:[t.stone||t.frontis],i=r.map(q).reduce((e,t)=>e.map((e,n)=>e+t[n]/r.length),[0,0,0]),a=se(q(e)),o=9;for(let e of[i,n===`plaza`?null:q(t.wall),q(t.floor)])if(e)for(let t of[.75,1,1.3]){let n=se(e.map(e=>Math.min(1,e*t)));o=Math.min(o,Math.hypot(a[0]-n[0],a[1]-n[1],a[2]-n[2]))}return o}function le(e,t){let n=K.map(n=>ce(n,e,t));return n[0]>=.2?K[0]:K[n.indexOf(Math.max(...n))]}var ue=.27,de=2*Math.sqrt(ue*.73),fe=e=>[.73*Math.cos(e)+ue*Math.cos(3*e),.73*Math.sin(e)-ue*Math.sin(3*e),de*Math.sin(2*e)],pe=null,me=512,he=256;function ge(){if(pe)return pe;let e=me,t=he,n=new Float32Array(e*t*3),r=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),i=r(W);for(let r=0;r<e*t;r++)n[r*3]=i[0],n[r*3+1]=i[1],n[r*3+2]=i[2];let a=(r,i,a,o)=>{if(i=Math.round(i),i<0||i>=t||o<=0)return;r=(Math.round(r)%e+e)%e;let s=(i*e+r)*3;n[s]+=(a[0]-n[s])*o,n[s+1]+=(a[1]-n[s+1])*o,n[s+2]+=(a[2]-n[s+2])*o},o=11,s=()=>(o=o*16807%2147483647)/2147483647;for(let n=0;n<2600;n++){let n=s()<.5,r=s()*e,i=s()*t,o=Math.max(1,Math.round(.6+s()*1.8));for(let e=0;e<o;e++)for(let t=0;t<o;t++)a(r+e,i+t,n?[120,96,60]:[255,252,240],n?.07:.09)}for(let n=0;n<22;n++){let n=s()*e,r=t*.15+s()*t*.7,i=10+s()*34,o=.08+s()*.12;for(let e=-i;e<=i;e++)for(let t=-i;t<=i;t++){let s=Math.hypot(t,e)/i;s<1&&a(n+t,r+e,[150,125,85],o*(1-s))}}for(let n=0;n<26;n++){let n=s()*e,r=t*.2+s()*t*.6,i=s()*Math.PI,o=4+s()*12;for(let e=0;e<=o;e+=.7)a(n+Math.cos(i)*e,r+Math.sin(i)*e,[110,88,58],.16)}let c=r(ae),l=e*.71,u=t*.46;for(let e=-8;e<=8;e++)for(let t=-8;t<=8;t++){let n=Math.min(Math.abs(t)<=6?Math.abs(e):9,Math.abs(e)<=6?Math.abs(t):9);a(l+t,u+e,c,Math.max(0,Math.min(1,1.6-n)))}let d=new Uint8Array(e*t*4);for(let r=0;r<t;r++)for(let t=0;t<e;t++){let i=(r*e+t)*3,a=((255-r)*e+t)*4;d[a]=n[i],d[a+1]=n[i+1],d[a+2]=n[i+2],d[a+3]=255}return pe=d}function _e(e){let t=new e.DataTexture(ge(),me,he,e.RGBAFormat);return t.colorSpace=e.SRGBColorSpace,t.magFilter=e.LinearFilter,t.minFilter=e.LinearMipmapLinearFilter,t.generateMipmaps=!0,t.wrapS=e.RepeatWrapping,t.anisotropy=4,t.needsUpdate=!0,t}function ve(e,t,n=t=>new e.MeshStandardMaterial(t),r=null){let i=e,a=new i.Group,o=_e(i),s=new i.Color(`#ffffff`);if(r){let e=new i.Color(r),t=new i.Color(W);s.setRGB(e.r/t.r,e.g/t.g,e.b/t.b)}let c=n({color:s,map:o,roughness:.62,metalness:0,emissive:`#000000`});a.add(new i.Mesh(new i.SphereGeometry(t,28,18),c));let l=[];for(let e=0;e<160;e++){let[n,r,a]=fe(e/160*Math.PI*2);l.push(new i.Vector3(n,r,a).multiplyScalar(t*1.002))}let u=new i.CatmullRomCurve3(l,!0);a.add(new i.Mesh(new i.TubeGeometry(u,220,t*.026,6,!0),n({color:ie,roughness:.85,metalness:0})));let d=new i.InstancedMesh(new i.CapsuleGeometry(t*.018,t*.15,2,6),n({color:G,roughness:.75,metalness:0}),108),f=new i.Vector3,p=new i.Vector3,m=new i.Vector3,h=new i.Vector3,g=new i.Vector3,_=new i.Matrix4,v=new i.Quaternion,y=new i.Vector3(0,1,0),b=new i.Vector3(1,1,1);for(let e=0;e<108;e++){let n=e/108;u.getPointAt(n,f),u.getTangentAt(n,p),m.copy(f).normalize(),h.crossVectors(p,m).normalize();let r=(e%2?1:-1)*.5;g.copy(h).multiplyScalar(Math.cos(r)).addScaledVector(p,Math.sin(r)).normalize(),v.setFromUnitVectors(y,g),f.addScaledVector(m,t*.012),d.setMatrixAt(e,_.compose(f,v,b))}return d.instanceMatrix.needsUpdate=!0,d.frustumCulled=!1,a.add(d),a.traverse(e=>{e.isMesh&&(e.castShadow=!0)}),{group:a,mat:c}}var ye=0;function be(e=``){let t=`bc`+ ++ye,n=e=>{let t=``,n=``;for(let r=0;r<=14;r++){let i=-1.15+r/14*2.3,a=16+e*(9.6-4.4*Math.cos(i)),o=16+11*Math.sin(i);if(t+=(r?`L`:`M`)+a.toFixed(1)+` `+o.toFixed(1),r%2&&r<14){let t=Math.cos(i)*e,r=.4*Math.sin(i);n+=`M${(a-t*1.6-r).toFixed(1)} ${(o-1.1).toFixed(1)}L${(a+t*1.6+r).toFixed(1)} ${(o+1.1).toFixed(1)}`}}return[t,n]},[r,i]=n(-1),[a,o]=n(1);return`<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="${t}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbf5e6"/><stop offset=".7" stop-color="${W}"/><stop offset="1" stop-color="${re}"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#${t})"${e?` stroke="${e}" stroke-width="2.5"`:``}/><path d="${r}${a}" stroke="${ie}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="${i}${o}" stroke="${G}" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`}var xe={pause:`<path d="M8 5v14M16 5v14"/>`,menu:`<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15" stroke-width="2.8"/>`,descanso:`<path d="M9.6 2.7h4.8M12 2.7v3M18.2 6.4l1.5 1.5" stroke-width="2.4"/><circle cx="12" cy="13.6" r="8" fill="#fff" stroke="none"/><path d="M12 9.3v4.3l2.8 1.7" stroke="#10201a" stroke-width="2.2"/>`,pelota:`<circle cx="12" cy="12" r="9.2" fill="#fff" stroke="none"/><path d="M7 5.3c2.6 4 2.6 9.4 0 13.4M17 5.3c-2.6 4-2.6 9.4 0 13.4" stroke="#10201a" stroke-width="1.7"/>`,close:`<path d="M6 6l12 12M18 6 6 18"/>`,back:`<path d="M15 5l-7 7 7 7"/>`,play:`<path d="M8 5.5v13l10.5-6.5z"/>`,hand:`<path d="M8 12.5V6.2a1.4 1.4 0 0 1 2.8 0V11M10.8 10.5V4.8a1.4 1.4 0 0 1 2.8 0v5.7M13.6 10.8V6.2a1.4 1.4 0 0 1 2.8 0V14c0 3.6-2 6-5 6-2.6 0-3.8-1.2-5-3.4l-1.8-3.2a1.4 1.4 0 0 1 2.3-1.5L8 13.4"/>`,slide:`<path d="M2.5 17.5h11M10.5 14.5l3 3-3 3"/><circle cx="19" cy="17.5" r="2.3"/>`,globo:`<path d="M3.5 18.5C5.5 8 14 4.5 18.8 11"/><circle cx="19.3" cy="14.6" r="2.3"/>`,sprint:`<path d="M6 6.5l5.5 5.5L6 17.5M12.5 6.5l5.5 5.5-5.5 5.5"/>`,shoot:`<circle cx="15" cy="12" r="5"/><path d="M3.5 9.5h5M2.5 12h6M3.5 14.5h5"/>`,pass:`<path d="M5.5 18.5L18.5 5.5"/><path d="M10 5.5h8.5V14"/>`,swap:`<path d="M4.5 9h14l-3.5-3.5M19.5 15h-14l3.5 3.5"/>`,tackle:`<circle cx="16.5" cy="12" r="3.5"/><path d="M11 12H3.5M6.5 9l-3 3 3 3"/>`,dive:`<path d="M4 18c3.5-6.5 8.5-9.5 14-9.5"/><circle cx="19" cy="8.5" r="2"/>`},J=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${xe[e]}</svg>`,Se=e=>[...e].map((e,t)=>`<i style="--i:${t}">${e===` `?`&nbsp;`:n(e)}</i>`).join(``),Y=e=>e===`rojo`?`rojo`:`azul`;function Ce({titulo:e,gana:t,pierde:r,frase:i=``,sobre:a=``,fiesta:o=!1,dicho:s=``}){let c=e.trim().split(` `),l=c.pop(),u=c.join(` `),d=document.createElement(`div`);d.className=`pel-fin ${Y(t?.col)}${o?` fiesta`:``}`,d.setAttribute(`role`,`status`),d.setAttribute(`aria-label`,s||e);let f=+t?.tantos||0,p=Math.max(0,f-6),m=Array.from({length:f-p+1},(e,t)=>`<u>${p+t}</u>`).join(``),h=Math.max(...[t?.nombre,r?.nombre,i].map(e=>(e||``).length)),g=r?`<span class="pf-n ${Y(t.col)}"><b>${n(t.nombre)}</b></span><span class="pf-m"><s style="--k:${f-p}">${m}</s></span><span class="pf-m p">${n(r.tantos)}</span><span class="pf-n p ${Y(r.col)}"><b>${n(r.nombre)}</b></span>`:i?`<span class="pf-n ${Y(t?.col)}"><b>${n(i)}</b></span>`:``,_=o?Array.from({length:22},(e,t)=>`<i style="--x:${(t*37+11)%100};--d:${t*53%90/100}s;--v:${(2.3+t*29%13/10).toFixed(1)}s;--g:${(t%2?1:-1)*(260+t*71%420)}deg;--t:${.7+t*17%7/10}"></i>`).join(``):``;return d.innerHTML=`<div aria-hidden="true"><div class="pf-x"><i></i><i></i><i></i><i></i></div>${_?`<div class="pf-pp">${_}</div>`:``}
    <div class="pf-g"><div class="pf-ba"><i class="s1"></i><i class="s2"></i><div class="pf-eco"><b>${n(`${l} `.repeat(Math.ceil(64/(l.length+1))))}</b></div><i class="s3"></i><i class="s4"></i></div>
    <h3 class="pf-t" style="--n:${l.length}">${u?`<span class="pf-l1"><b>${n(u)}</b></span>`:``}<span class="pf-l2">${Se(l)}</span></h3>
    ${a?`<div class="pf-s">«${n(a)}»</div>`:``}${g?`<div class="pf-r${r?``:` solo`}" style="--n:${h}">${g}</div>`:``}</div></div>`,d}function we(e,t=``){let r=document.createElement(`div`);r.className=`pel-wipe`+(e?` sale`:``),r.setAttribute(`aria-hidden`,`true`);let i=`${t} `.repeat(5);return r.innerHTML=`<div class="pw-f">${[0,1,2,3,4,5].map(e=>`<i class="b${e+1}" style="--i:${e}"></i>`).join(``)}</div>
    <div class="pw-l"><i></i><i></i><i></i><i></i><i></i></div>
    ${e||!t?``:`<div class="pw-e"><b>${n(i)}</b><b>${n(i)}</b><b>${n(i)}</b></div>`}
    <div class="pw-c"><span class="pw-o"></span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#f6f1e7"/><path d="M14 9C26 22 26 42 14 55M50 9C38 22 38 42 50 55" fill="none" stroke="#a8977a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2.4 3.6"/></svg>
    ${e||!t?``:`<div class="pw-t" style="--n:${t.length}">${Se(t)}</div>`}</div>`,r}var X=`var(--pel-display,'MZ Display','MZ Texto',sans-serif)`,Te=`var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif`,Ee=`
/* EL FINAL: --u, la medida de todo (una centésima del alto, sin pasarse del ancho); --c, el color de quien gana */
.pel-fin{--u:min(calc(1vh / var(--z,1)),calc(.6vw / var(--z,1)));--w:calc(1vw / var(--z,1));--c:#3f37e8;--c2:#2219a6;position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;color:#fff}
.pel-fin.rojo{--c:#e0147e;--c2:#97095a}
.pel-root.con-fin :is(.pel-top,.pel-com){visibility:hidden}.pel-root.paneled .pel-fin{visibility:hidden}
.pf-g{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*8);display:flex;flex-direction:column;align-items:center;transform:rotate(-4deg);animation:pf-vive 5.4s linear both;will-change:transform}
.pf-ba{position:absolute;left:-14%;right:-14%;top:calc(var(--u)*8.5);height:calc(var(--u)*24)}
.pf-ba>i{position:absolute;left:0;right:0;will-change:transform}
.pf-ba .s1{top:calc(var(--u)*-2.6);bottom:calc(var(--u)*-2.6);background:#12052a;animation:pf-izq .44s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s2{top:0;bottom:0;background:var(--c);animation:pf-der .46s .07s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s3{top:calc(var(--u)*-1.5);height:calc(var(--u)*1.1);background:#ffd36a;animation:pf-izq .5s .16s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s4{bottom:calc(var(--u)*-1.5);height:calc(var(--u)*.7);background:#ff2bd6;animation:pf-der .5s .2s cubic-bezier(.16,1,.3,1) both}
.pf-eco{position:absolute;inset:0;overflow:hidden;display:flex;align-items:center;animation:pf-ve .3s .34s both}
.pf-eco b{font:italic 400 calc(var(--u)*25)/1 ${X};text-transform:uppercase;white-space:nowrap;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.3);animation:pf-corre 14s linear both;will-change:transform}
.pf-t{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;font:italic 400 calc(var(--u)*10)/1 ${X};text-transform:uppercase;white-space:nowrap}
.pf-l1{position:relative;z-index:1;display:block;margin:0 0 calc(var(--u)*-2.4) calc(var(--u)*-24);background:#ffd36a;color:#1a0b33;font-size:calc(var(--u)*7.6);padding:calc(var(--u)*.9) calc(var(--u)*3.2) calc(var(--u)*.5);transform:skewX(-14deg);animation:pf-l1 .4s .26s cubic-bezier(.16,1,.3,1) both}
.pf-l1 b{display:block;font-weight:400;transform:skewX(14deg)}
.pf-l2{--f:min(calc(var(--u)*33),calc(var(--w)*92 / (var(--n)*.56)));display:flex;height:calc(var(--u)*27.5);align-items:center;font-size:var(--f);line-height:1;text-shadow:0 .035em 0 var(--c2),.02em .07em 0 #12052a,.03em .1em 0 #12052a}
.pf-l2 i{display:block;font-style:inherit;animation:pf-letra .46s calc(.3s + var(--i)*.036s) cubic-bezier(.2,1.5,.4,1) both,pf-ola .7s calc(1.7s + var(--i)*.06s) ease-in-out 2;will-change:transform}
.pf-s{position:relative;margin-top:calc(var(--u)*2.6);font:italic 800 calc(var(--u)*4.4)/1 ${Te};color:#ffd36a;text-shadow:0 2px 0 #12052a;animation:pf-ve .3s .8s both}
.pf-r{--f:min(calc(var(--u)*6.4),calc(var(--w)*37 / (var(--n)*.5)));position:relative;display:flex;align-items:stretch;margin-top:calc(var(--u)*1.6);transform:skewX(-14deg);animation:pf-fila .46s .62s cubic-bezier(.16,1,.3,1) both;filter:drop-shadow(0 calc(var(--u)*1.2) calc(var(--u)*1.6) rgba(4,1,12,.45))}
.pf-s+.pf-r{margin-top:calc(var(--u)*1.4)}
.pf-n{display:flex;align-items:center;padding:0 calc(var(--u)*3);background:#2b21c4;font:800 var(--f)/1 ${Te};letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}
.pf-n.rojo{background:#c40f6d}.pf-n b{transform:skewX(14deg)}.pf-n.p{opacity:1}
.pf-m{overflow:hidden;height:calc(var(--u)*10);min-width:calc(var(--u)*12.5);display:block;text-align:center;background:#fff;color:#12052a;font:400 calc(var(--u)*8.4)/calc(var(--u)*10.6) ${X};font-variant-numeric:tabular-nums}
.pf-m.p{background:#12052a;color:#fff}.pf-m s,.pf-m u{display:block;text-decoration:none;height:calc(var(--u)*10)}
.pf-m s{animation:pf-pasa .95s .72s cubic-bezier(.3,0,.1,1) both;will-change:transform}
/* (las franjas que cruzan la pantalla al entrar, de mayor a menor, y los papelillos) */
.pf-x{position:absolute;inset:-12% -30%;transform:skewX(-14deg)}
.pf-x i{position:absolute;top:0;bottom:0;left:0;background:var(--c);animation:pf-cruza .62s cubic-bezier(.5,.1,.5,.9) both;will-change:transform}
.pf-x i:nth-child(1){width:42%}.pf-x i:nth-child(2){width:16%;background:#8a2be2;animation-delay:.07s}.pf-x i:nth-child(3){width:8%;background:#ff2bd6;animation-delay:.13s}.pf-x i:nth-child(4){width:3%;background:#ffd36a;animation-delay:.18s}
.pf-pp{position:absolute;inset:0}
.pf-pp i{position:absolute;top:-6%;left:calc(var(--x)*1%);width:calc(var(--u)*2*var(--t));height:calc(var(--u)*3.4*var(--t));background:var(--c);opacity:0;animation:pf-cae var(--v) calc(.45s + var(--d)) cubic-bezier(.3,.2,.7,1) 2 both;will-change:transform}
.pf-pp i:nth-child(3n){background:#ffd36a}.pf-pp i:nth-child(3n+1){background:#fff}.pf-pp i:nth-child(5n){background:#ff2bd6}
.pel-fin.fuera .pf-g{animation:pf-sale .38s cubic-bezier(.7,0,.9,.5) both}.pel-fin.fuera .pf-pp{opacity:0;transition:opacity .3s}
@keyframes pf-vive{from{transform:rotate(-4deg) scale(.97)}to{transform:rotate(-4deg) scale(1.03)}}
@keyframes pf-sale{to{transform:rotate(-4deg) translateX(130%)}}
@keyframes pf-izq{from{transform:translateX(-104%)}}@keyframes pf-der{from{transform:translateX(104%)}}
@keyframes pf-ve{from{opacity:0}}@keyframes pf-corre{to{transform:translateX(-42%)}}
@keyframes pf-l1{from{opacity:0;transform:translateX(calc(var(--w)*-40)) skewX(-34deg)}}
@keyframes pf-letra{from{opacity:0;transform:translateY(70%) scale(1.7) rotate(9deg)}40%{opacity:1}}
@keyframes pf-ola{50%{transform:translateY(-7%) scale(1.05)}}
@keyframes pf-fila{from{opacity:0;transform:translateY(calc(var(--u)*9)) skewX(-34deg)}}
@keyframes pf-pasa{to{transform:translateY(calc(var(--k)*var(--u)*-10))}}
@keyframes pf-cruza{from{transform:translateX(calc(var(--w)*-90))}to{transform:translateX(calc(var(--w)*190))}}
@keyframes pf-cae{0%{opacity:0;transform:translateY(0) rotate(0)}8%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--w)*0 + 112vh / var(--z,1))) rotate(var(--g))}}
@media (max-aspect-ratio:1/1){.pel-fin{--u:calc(1.05vw / var(--z,1))}.pf-g{bottom:calc(27vh / var(--z,1))}
  .pf-l1{margin-left:calc(var(--u)*-26)}.pf-l2{height:calc(var(--f)*.9)}.pf-ba{height:calc(var(--u)*21)}
  .pf-r{--f:min(calc(var(--u)*7),calc(var(--w)*66 / (var(--n)*.5)));flex-wrap:wrap;width:calc(var(--w)*86);margin-top:calc(var(--u)*3)}.pf-r.solo{width:auto}
  .pf-n{order:0;flex:1 0 calc(100% - var(--u)*15);height:calc(var(--u)*11);box-sizing:border-box}.pf-m{flex:0 0 calc(var(--u)*15);height:calc(var(--u)*11)}.pf-m.p{order:2}.pf-n.p{order:1}}
/* LA CORTINILLA. Las franjas, de mayor a menor (24 dic 2026; el autor: «que de grande vayan a pequeños, esa animación»): cada una es una pieza y entra un
   poco después que la de delante; la última, una cola de rayas finas. Tapan toda la pantalla y se quedan (la palabra se lee); con .fuera, salen por el otro
   lado en el mismo orden. .sale: al revés, de derecha a izquierda. De pie o casi cuadrada la pantalla, menos inclinada: el pico de la esquina no cabe en la cola */
.pel-wipe{--d:1;--sk:-14deg;--w:calc(1vw / var(--z,1));--u:min(calc(1vh / var(--z,1)),calc(.62vw / var(--z,1)));position:absolute;inset:0;z-index:9;overflow:hidden;pointer-events:none;color:#fff}
.pel-wipe.sale{--d:-1}
@media (max-aspect-ratio:4/3){.pel-wipe{--sk:-8deg}}@media (max-aspect-ratio:1/1){.pel-wipe{--sk:-5deg;--u:calc(1.05vw / var(--z,1))}}
.pw-f{position:absolute;top:-12%;bottom:-12%;left:-30%;width:160%;transform:scaleX(var(--d)) skewX(var(--sk))}
.pw-f i{position:absolute;top:0;bottom:0;animation:pw-e .27s calc(var(--i)*.016s) cubic-bezier(.16,1,.3,1) both;will-change:transform}
.pw-f .b1{right:0;width:53.75%;background:#e0147e;z-index:6}.pw-f .b2{right:52.5%;width:13.125%;background:#8a2be2;z-index:5}.pw-f .b3{right:64.4%;width:8.725%;background:#3f37e8;z-index:4}
.pw-f .b4{right:72%;width:5.812%;background:#ff2bd6;z-index:3}.pw-f .b5{right:76.6%;width:4.338%;background:#ffd36a;z-index:2}
.pw-f .b6{right:80.9%;width:7.6%;background:linear-gradient(270deg,#e0147e 0 25%,#8a2be2 25% 45%,#3f37e8 45% 61.5%,#ff2bd6 61.5% 75%,#ffd36a 75% 86%,#8a2be2 86% 94%,transparent 94%)}
.pw-l i{position:absolute;left:0;height:2px;width:55%;background:rgba(255,255,255,.75);animation:pw-raya .7s cubic-bezier(.3,0,.5,1) infinite both;will-change:transform}
.pw-l i:nth-child(1){top:14%}.pw-l i:nth-child(2){top:27%;width:34%;animation-delay:.12s}.pw-l i:nth-child(3){top:71%;width:42%;animation-delay:.05s}.pw-l i:nth-child(4){top:83%;width:26%;animation-delay:.2s}.pw-l i:nth-child(5){top:92%;width:60%;animation-delay:.15s}
.pw-e{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-around;transform:rotate(-6deg) scale(1.16);animation:pf-ve .2s .16s both}
.pw-e b{font:italic 400 calc(var(--u)*33)/.95 ${X};text-transform:uppercase;white-space:nowrap;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.34);animation:pw-corre 3s linear both;will-change:transform}
.pw-e b:nth-child(2){animation-direction:reverse}
.pw-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*2)}
.pw-c svg{width:calc(var(--u)*30);height:calc(var(--u)*30);flex:none;animation:pw-bola .42s cubic-bezier(.2,.9,.3,1.18) both;will-change:transform}
.pel-wipe.sale .pw-c svg{animation-duration:.32s}
.pw-o{position:absolute;left:50%;top:50%;width:calc(var(--u)*30);height:calc(var(--u)*30);margin:calc(var(--u)*-15) 0 0 calc(var(--u)*-15);box-sizing:border-box;border:calc(var(--u)*1.6) solid #fff;border-radius:50%;animation:pw-onda .5s .24s ease-out both;will-change:transform}
.pel-wipe:not(.sale) .pw-o{top:calc(50% - var(--u)*12)}
.pw-t{--f:min(calc(var(--u)*22),calc(var(--w)*88 / (var(--n)*.56)));display:flex;font:italic 400 var(--f)/1 ${X};text-transform:uppercase;white-space:nowrap;text-shadow:0 .04em 0 #5a0b8f,.02em .08em 0 #12052a,.03em .11em 0 #12052a}
.pw-t i{display:block;font-style:inherit;animation:pw-letra .34s calc(.22s + var(--i)*.022s) cubic-bezier(.2,1.5,.4,1) both;will-change:transform}
.pel-wipe.fuera .pw-f i{animation:pw-s .34s calc(var(--i)*.026s) cubic-bezier(.6,0,.85,.4) both}
.pel-wipe.fuera :is(.pw-e,.pw-l){opacity:0;animation:none;transition:opacity .12s}
.pel-wipe.fuera .pw-c{animation:pw-cs .32s cubic-bezier(.7,0,.85,.4) both}
@keyframes pw-e{from{transform:translateX(calc(var(--w)*-170))}}@keyframes pw-s{to{transform:translateX(calc(var(--w)*170))}}
@keyframes pw-corre{from{transform:translateX(-4%)}to{transform:translateX(-26%)}}
@keyframes pw-raya{from{transform:translateX(calc(var(--d)*var(--w)*-70))}to{transform:translateX(calc(var(--d)*var(--w)*130))}}
@keyframes pw-bola{from{transform:translateX(calc(var(--d)*var(--w)*-90)) rotate(calc(var(--d)*-540deg)) scale(.7)}}
@keyframes pw-onda{from{opacity:.95;transform:scale(.5)}to{opacity:0;transform:scale(3.4)}}
@keyframes pw-letra{from{opacity:0;transform:translateY(60%) scale(1.5) rotate(8deg)}45%{opacity:1}}
@keyframes pw-cs{to{transform:translateX(calc(var(--d)*var(--w)*120))}}
@media (prefers-reduced-motion:reduce){.pel-wipe,.pf-x,.pf-pp,.pf-eco{display:none}.pel-fin *{animation:none!important}.pf-m s{transform:translateY(calc(var(--k)*var(--u)*-10))}}
`,De={"figura-pelotari-chica1-rojo":[.3103,.1762,.301],"figura-pelotari-chica1":[.3103,.1762,.3009],"figura-pelotari-chica10-rojo":[.3075,.1892,.3104],"figura-pelotari-chica10":[.3075,.1892,.3104],"figura-pelotari-chica11-rojo":[.31,.1784,.2905],"figura-pelotari-chica11":[.31,.1786,.2907],"figura-pelotari-chica2-rojo":[.309,.1892,.3026],"figura-pelotari-chica2":[.309,.1892,.3026],"figura-pelotari-chica3-rojo":[.3069,.1908,.3055],"figura-pelotari-chica3":[.307,.1909,.3057],"figura-pelotari-chica4-rojo":[.3121,.1861,.3028],"figura-pelotari-chica4":[.3121,.1862,.3028],"figura-pelotari-chica5-rojo":[.311,.1766,.2836],"figura-pelotari-chica5":[.311,.1766,.2836],"figura-pelotari-chica6-rojo":[.3101,.171,.2938],"figura-pelotari-chica6":[.3101,.171,.2937],"figura-pelotari-chica7-rojo":[.3075,.1903,.2915],"figura-pelotari-chica7":[.3075,.1905,.2917],"figura-pelotari-chica8-rojo":[.312,.1785,.2938],"figura-pelotari-chica8":[.312,.1785,.2938],"figura-pelotari-chica9-rojo":[.3158,.1906,.2997],"figura-pelotari-chica9":[.3158,.1906,.2997],"figura-pelotari-chico1-rojo":[.3106,.1822,.3053],"figura-pelotari-chico1":[.3106,.1822,.3053],"figura-pelotari-chico10-rojo":[.3095,.183,.2987],"figura-pelotari-chico10":[.3095,.183,.2987],"figura-pelotari-chico11-rojo":[.3123,.1859,.2987],"figura-pelotari-chico11":[.3123,.1859,.2987],"figura-pelotari-chico2-rojo":[.3112,.1869,.2966],"figura-pelotari-chico2":[.3112,.1869,.2966],"figura-pelotari-chico3-rojo":[.3096,.1817,.3043],"figura-pelotari-chico3":[.3096,.1816,.3042],"figura-pelotari-chico4-rojo":[.3125,.1823,.2997],"figura-pelotari-chico4":[.3125,.1823,.2998],"figura-pelotari-chico5-rojo":[.3155,.1823,.2908],"figura-pelotari-chico5":[.3154,.1823,.2908],"figura-pelotari-chico6-rojo":[.3127,.1931,.2912],"figura-pelotari-chico6":[.3127,.1931,.2912],"figura-pelotari-chico7-rojo":[.314,.1816,.305],"figura-pelotari-chico7":[.314,.1816,.305],"figura-pelotari-chico8-rojo":[.3114,.1853,.2942],"figura-pelotari-chico8":[.3115,.1852,.2941],"figura-pelotari-chico9-rojo":[.3109,.182,.3062],"figura-pelotari-chico9":[.3109,.182,.3062],"figura-pelotari-nuevo-rojo":[.3111,.1796,.308],"figura-pelotari-nuevo":[.3111,.1796,.308]},Oe=.292,ke=.1,Ae=.76;function je(e,t,n){let r=(n,r)=>e[(r*t+n)*4+3]>128,i=e=>{let n=[],i=-1;for(let a=0;a<=t;a++){let o=a<t&&r(a,e);o&&i<0?i=a:!o&&i>=0&&(n.push([i,a-1]),i=-1)}return n},a=null,o=0,s=0;for(let e=Math.round(n*.3);e<n*.318;e++)for(let[n,r]of i(e))r-n>t*.12&&(o+=(n+r)/2,s++);o=s?o/s:t/2;for(let e=Math.round(n*.235);e<n*.3;e++)for(let[t,r]of i(e)){let i=r-t+1;i>n*.05&&Math.abs((t+r)/2-o)<n*.05&&(!a||i<a.w)&&(a={w:i,y:e,x:(t+r)/2})}if(!a)return null;let c=[];for(let e=a.y-Math.round(n*.045);e<a.y-n*.008;e++){let t=i(e).find(([e,t])=>a.x>=e&&a.x<=t);t&&c.push((t[0]+t[1])/2)}c.sort((e,t)=>e-t);let l=c.length?c[c.length>>1]:a.x,u=e=>{for(let t=0;t<a.y;t++)if(i(t).some(([t,r])=>r-t>n*e&&t<l+n*.05&&r>l-n*.05))return t;return 0},d=u(.02),f=u(.082),p=f-Math.max(0,f-d-n*.015)/3,m=Math.max(n*Oe,(a.y-n*.012-p)/Ae);return{x:l,y:p-m*ke+m/2,d:m}}function Me(e,t,n){let r=(n,r)=>e[(r*t+n)*4+3]>128,i=e=>{let n=-1,i=-1;for(let a=0;a<t;a++)r(a,e)&&(n<0&&(n=a),i=a);return n<0?null:[n,i]},a=-1,o=[];for(let e=0;e<n;e++){let n=i(e);o.push(n),a<0&&n&&n[1]-n[0]>t*.05&&(a=e)}if(a<0)return null;let s=e=>o[e]?o[e][1]-o[e][0]:0,c=a;for(let e=a;e<a+n*.4&&e<n;e++)s(e)>s(c)&&(c=e);let l=c;for(let e=c;e<Math.min(n,a+n*.62);e++)s(e)<s(l)&&(l=e);let u=t,d=0;for(let e=a;e<l;e++)o[e]&&(u=Math.min(u,o[e][0]),d=Math.max(d,o[e][1]));return{x:d>u?(u+d)/2:t/2,alto:a,h:Math.max(n*.2,l-a),w:d>u?d-u:t/2}}var Z=new Map,Ne=e=>De[/figura-pelotari-(?:nuevo|chic[oa]\d+)(?:-rojo)?(?=[-.])/.exec(String(e).split(`/`).pop()||``)?.[0]]||null,Pe=e=>{let t=Ne(e);return t?`position:absolute;max-width:none;width:${(200/3/t[2]).toFixed(1)}%;height:auto;left:${(50-t[0]/t[2]*100).toFixed(1)}%;top:${(50-t[1]/t[2]*100).toFixed(1)}%`:``};function Fe(e){let t=()=>{let t=Z.get(e.src);if(t===void 0)try{let n=e.naturalWidth,r=e.naturalHeight,i=Ne(e.src),a=i&&{x:i[0]*r,y:i[1]*r,d:i[2]*r};if(!a){let t=document.createElement(`canvas`);t.width=n,t.height=Math.round(r*.32);let i=t.getContext(`2d`,{willReadFrequently:!0});i.drawImage(e,0,0),a=je(i.getImageData(0,0,n,t.height).data,n,r)}t=a&&{w:n/a.d,x:a.x/a.d,y:a.y/a.d},Z.set(e.src,t)}catch{t=null}t&&(e.style.cssText=`position:absolute;max-width:none;width:${(t.w*100).toFixed(1)}%;height:auto;left:${((.5-t.x)*100).toFixed(1)}%;top:${((.5-t.y)*100).toFixed(1)}%;transform:none`)};e.complete&&e.naturalWidth?t():e.addEventListener(`load`,t,{once:!0})}function Ie(e,{cabe:t=.66,aire:n=.1,giro:r=0}={}){let i=``,a=()=>{try{let a=`b:`+e.src,o=Z.get(a);if(o===void 0){let t=e.naturalWidth,n=e.naturalHeight,r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0});i.drawImage(e,0,0);let s=Me(i.getImageData(0,0,t,n).data,t,n);o=s&&{x:s.x/t,alto:s.alto/n,h:s.h/n,w:s.w/n},Z.set(a,o)}let s=e.parentElement;if(!o||!s?.clientHeight||!s.clientWidth)return;let c=s.clientWidth/s.clientHeight,l=Math.min(t/o.h,.72*c/o.w),u=Math.max(n-o.alto*l,1.004-l),d=`${l.toFixed(4)} ${u.toFixed(4)}`;if(d===i)return;i=d,e.style.cssText=`position:absolute;left:50%;top:${(u*100).toFixed(1)}%;bottom:auto;height:${(l*100).toFixed(1)}%;width:auto;max-width:none;transform-origin:${(o.x*100).toFixed(1)}% ${((.5-u)/l*100).toFixed(1)}%;transform:translateX(-${(o.x*100).toFixed(1)}%)${r?` skewX(${r}deg)`:``}`}catch{}},o=()=>{a(),typeof ResizeObserver==`function`&&e.parentElement&&new ResizeObserver(a).observe(e.parentElement)};e.complete&&e.naturalWidth?o():e.addEventListener(`load`,o,{once:!0})}var Le=`
.pel-root{position:fixed;inset:0;z-index:900;pointer-events:none;font-family:var(--pel-font,'MZ Texto',sans-serif);color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.pel-root.vuelo>*,.pel-root.vuelo>* *{visibility:hidden!important}
/* (en la salida de los pelotaris a la cancha, solo su rótulo: match.js saleEntrada) */
/* (y también lo de dentro que se enciende con «visibility: visible» —el punto de quién saca, .pel-serve.on—: se veía solo, sin el marcador,
   en la vuelta de la chapa. El autor, 17 dic 2026, con su captura: «Aún vemos el punto en pantalla») */
.pel-root.sale>*:not(.pel-call,.pel-fin),.pel-root.sale>*:not(.pel-call,.pel-fin) *{visibility:hidden!important}
/* (el aviso del tanto sigue a la vista durante la repetición, su tiempo entero: la repetición empieza a los 1,15 s y antes
   lo escondía, por eso desaparecía tan deprisa) */
.pel-root.repe :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-exit){visibility:hidden}
/* el plano de dron de la grada tras un buen tanto (match.js dronGrada): unos segundos sin los mandos, que tapaban al
   público; el marcador y el rótulo del tanto se quedan, como en la tele */
.pel-root.dron :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-golpe,.pel-sobre,.pel-teclas){visibility:hidden}
/* acabado el partido (el apretón de manos, la celebración del que gana, las mejores jugadas): sin los mandos de juego ni los
   botones de descanso y de pelotas, que ya no hacen nada y tapaban al que celebra; se quedan el marcador y la pausa
   (20 dic 2026, auditoría: en el plano cercano del ganador seguían GOLPE, DEJADA, CORTADA y ESPRINT encima) */
.pel-root.final :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-golpe,.pel-sobre,.pel-teclas,.pr-desc,.pr-bola){visibility:hidden}
/* EL REY DE LA PISTA (pelota/reyPista.js): la tarjeta de la rotación, en el centro, entre tanto y tanto: qué ha pasado en grande
   (dorado, como el final del partido), quién entra o quién es el rey, los duelos de los demás mientras esperabas, las coronas de
   todos —los dos de la cancha, marcados; tú, con tu borde azul— y la fila. No se toca: se va sola */
.pel-rey{position:absolute;left:50%;top:54%;z-index:30;transform:translate(-50%,-46%) scale(.97);opacity:0;visibility:hidden;transition:opacity .22s ease,transform .22s ease,visibility 0s .22s;display:flex;flex-direction:column;align-items:center;gap:8px;box-sizing:border-box;width:max-content;max-width:min(calc(94vw / var(--z, 1)),620px);padding:16px 24px;border-radius:8px;background:rgba(10,4,26,.93);box-shadow:0 14px 34px rgba(0,0,0,.45);text-align:center;color:#fff;pointer-events:none}
.pel-root:has(>.pel-rey.on) :is(.pel-btns,.pel-stick,.pel-stickhint){visibility:hidden}   /* (con la tarjeta puesta el partido está parado: detrás asomaban los botones de golpe. 28 dic 2026) */
.pel-rey.on{opacity:1;visibility:visible;transform:translate(-50%,-50%);transition:opacity .22s ease,transform .22s ease}
.pel-rey .rey-k{font:800 12px/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#c9b2ff}
.pel-rey .rey-t{font:italic 400 clamp(24px,8.2vh,32px)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#ffd36a;text-shadow:0 3px 0 rgba(7,2,15,.7)}
.pel-rey .rey-s{font:800 16px/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff}
.pel-rey .rey-du{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 16px;font:600 14px/1.3 var(--f-body,'MZ Texto'),sans-serif;color:#cbbcf0}
.pel-rey .rey-du b{font-weight:800;color:#fff}
.pel-rey .rey-tabla{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:4px}
.pel-rey .rey-j{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.07);font:700 14px/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#cbbcf0}
.pel-rey .rey-j i{font-style:normal}
.pel-rey .rey-j b{display:inline-flex;align-items:center;gap:3px;font:400 16px/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;color:#ffd36a}
.pel-rey .rey-co{width:13px;height:13px;flex:none}
.pel-rey .rey-j.en{background:rgba(255,211,106,.18);color:#fff}
.pel-rey .rey-j.yo{background:#3f37e8;color:#fff}
.pel-rey .rey-fila{margin:0;font:600 12px/1.3 var(--f-body,'MZ Texto'),sans-serif;color:#a99bd0}
.pel-rey .rey-fila small{margin-right:4px;font:800 12px/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#c9b2ff}
@media (prefers-reduced-motion:reduce){.pel-rey,.pel-rey.on{transition:none}}
/* (y en el resumen del final, las coronas de todos, en fila; tú, en azul) */
.rsm-rey p{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0}
.rsm-rey p span{white-space:nowrap}.rsm-rey p b{color:#ffd36a;font-weight:800}.rsm-rey p .yo{color:#8fb0ff;font-weight:800}
/* la repetición: el rótulo arriba a la izquierda, a la misma altura que el marcador (arriba a la derecha) y con su
   misma forma: igual de alto, el mismo fondo y la misma raya de color arriba; con su punto rojo que late y, en cámara
   lenta, su aviso. Debajo, cómo saltarla. Si no caben los dos en la misma fila, baja justo debajo del marcador
   (match.js, colocaRep). Antes iba centrado y, con el marcador largo, se montaba encima del nombre */
.pel-rep{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none;animation:pel-repin .45s cubic-bezier(.2,1.3,.4,1) both}
.pel-rep-b{display:flex;align-items:center;gap:8px;height:30px;padding:0 16px 0 12px;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35);border-radius:6px;}
.pel-rep-b i{flex:none;width:8px;height:8px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 8px #ff3b5c;animation:pel-rec 1s ease-in-out infinite}
.pel-rep-b b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.pel-rep-p{display:flex;align-items:stretch}.pel-rep-p .sl{display:none;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;color:#ffd6f6;padding:4px 8px;border-radius:999px;background:rgba(255,43,214,.35)}
.pel-rep.slow .sl{display:inline-block;animation:pel-repin .3s ease-out both}
.pel-rep-b .pv{font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;color:#fff;padding:4px 8px;border-radius:999px;background:rgba(157,140,255,.38);max-width:24ch;overflow:hidden;text-overflow:ellipsis}
.pel-rep-b{max-width:calc(100vw - var(--edge,16px)*2);box-sizing:border-box}.pel-rep small{font:700 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#e8dcff;text-shadow:0 1px 3px #000;padding:3px 12px;border-radius:999px;background:rgba(7,2,15,.55)}
@keyframes pel-repin{from{opacity:0;transform:translateX(-24px)}}@keyframes pel-rec{50%{opacity:.25}}
.pel-hl-que{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;padding:5px 12px;border-radius:8px;background:rgba(7,2,15,.55);max-width:min(70vw,40ch);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pel-rep.hl .pel-rep-b{border-top-color:#ffd36a}.pel-rep.hl .pel-rep-b i{background:#ffd36a;box-shadow:0 0 8px #ffd36a}
.pel-hlts{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 34px 16px;border-radius:10px;background:linear-gradient(180deg,rgba(28,8,52,.55),rgba(7,2,15,.55));box-shadow:0 18px 50px rgba(4,1,12,.45);pointer-events:none;text-align:center;animation:pel-hltsin 2.2s cubic-bezier(.2,1,.3,1) both}
.pel-hlts small{font:800 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#ffd36a}
.pel-hlts b{font:400 clamp(56px,11vw,120px)/.9 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;color:#fff;text-shadow:0 0 28px rgba(255,43,214,.55),0 4px 0 rgba(109,59,92,.9)}
.pel-hlts span{font:800 var(--fs-md)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f1e8ff;max-width:min(80vw,42ch)}
@keyframes pel-hltsin{0%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}14%{opacity:1;transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.92)}}
/* el sorteo del saque. La chapa, en 3D en la cancha (chapa.js), con el centro despejado para verla: arriba el título
   entre dos rayas de color y por qué viste cada uno de su color; abajo, a cada lado, la tarjeta de cada pelotari con su
   figura, el cristal morado y el filo de su color, como las cartas del juego; en medio, el botón y, al caer, quién saca.
   Sin la cancha, la chapa plana de antes, en medio */
.pel-toss{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 16px) calc(env(safe-area-inset-right,0px) + 20px) calc(env(safe-area-inset-bottom,0px) + 16px) calc(env(safe-area-inset-left,0px) + 20px);pointer-events:auto;
  background:radial-gradient(ellipse at 50% 46%,rgba(7,2,15,0) 30%,rgba(7,2,15,.55) 100%),linear-gradient(180deg,rgba(7,2,15,.8) 0%,rgba(7,2,15,0) 26%,rgba(7,2,15,0) 58%,rgba(7,2,15,.82) 100%);animation:pel-tossbg .3s ease-out both}
.pel-toss:not(.tres){background:radial-gradient(ellipse at 50% 45%,rgba(40,14,92,.78),rgba(7,2,15,.92))}
.pel-toss.directo{animation:none}
.pel-root.con-toss>:not(.pel-toss){visibility:hidden}
.pel-toss.out{animation:pel-tossout .32s ease-in both}
/* (la pelota en casa, antes de empezar: la cámara te detecta el cuerpo. La ventana de la cámara va arriba en el centro,
   camaraCuerpo.js, .pcam.cal; aquí, el fondo, lo que falta y la barra que se llena) */
.pel-cal{position:absolute;inset:0;z-index:6;display:flex;align-items:flex-end;justify-content:center;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:radial-gradient(ellipse at 50% 40%,rgba(40,14,92,.72),rgba(7,2,15,.94));pointer-events:auto;transition:opacity .25s}
.pel-cal.fuera{opacity:0;pointer-events:none}
.pel-cal-in{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(480px,92vw);text-align:center}
.pel-cal-in small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff7ac8}
.pel-cal-msg{margin:0;font:400 var(--fs-xl)/1.1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;color:#fff;text-shadow:0 2px 10px rgba(7,2,15,.8)}
.pel-cal-bar{width:100%;height:8px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
.pel-cal-bar i{display:block;height:100%;width:0;border-radius:6px;background:#ffd166;transition:width .12s linear}
.pel-cal-ya{border:0;border-radius:999px;padding:8px 18px;background:rgba(255,255,255,.12);color:#fff;font:700 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;box-shadow:none}
.pel-toss-top{grid-column:1/-1;grid-row:1;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.pel-toss-k{display:flex;align-items:center;gap:14px;font:400 var(--fs-2xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;text-shadow:0 2px 12px rgba(7,2,15,.8);animation:pel-kin .6s ease-out both}
.pel-toss-k i{display:block;width:clamp(28px,8vw,72px);height:4px;border-radius:2px;background:linear-gradient(90deg,transparent,#3d7dff)}.pel-toss-k i:last-child{background:linear-gradient(90deg,#ff3350,transparent)}
.pel-toss-why{margin:0;font:700 var(--fs-sm)/1.3 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#e8dcff;text-shadow:0 1px 6px rgba(7,2,15,.9)}
/* las cartas de los dos pelotaris (las de la presentación, match.js cartaDe), a cada lado de la chapa, del alto que quepa
   bajo el título, y debajo su color y sus temporadas. La que saca se levanta; la otra se apaga */
.pel-toss{--tw:clamp(104px,min(calc((100dvh - 172px) / 1.48),26vw),210px)}
.pel-toss-p{--pc:#3d7dff;grid-row:2/4;align-self:center;justify-self:center;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;
  transition:transform .35s cubic-bezier(.2,1.4,.4,1),filter .35s,opacity .35s}
.pel-toss-p .gx-card{--w:var(--tw)!important;pointer-events:none}
.pel-toss-p>small{font:700 var(--fs-xs)/1.25 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;color:color-mix(in srgb,var(--pc) 45%,#fff);text-shadow:0 1px 6px rgba(7,2,15,.9)}
.pel-toss-p.azul{grid-column:1;animation:pel-tl .45s ease-out both}
.pel-toss-p.rojo{--pc:#ff3350;grid-column:3;animation:pel-tr .45s ease-out both}
.pel-toss-p.gana{transform:translateY(-6px) scale(1.06)}
.pel-toss-p.pierde{opacity:.55;filter:saturate(.5)}
/* en medio, abajo: el botón y quién saca */
.pel-toss-mid{grid-column:2;grid-row:2/4;align-self:end;display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0;text-align:center}
.pel-toss.aire .pel-toss-go{opacity:0;pointer-events:none;transform:scale(.9);transition:opacity .2s,transform .2s}
.pel-toss-go{animation:pel-kin .5s .35s ease-out both}
.pel-toss-res{margin:0;min-height:1.1em;font:400 var(--fs-3xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap}
.pel-toss-res.azul{color:#bcd4ff;text-shadow:0 0 18px rgba(47,116,255,.95),0 2px 6px rgba(7,2,15,.9);animation:pel-res .4s ease-out both}.pel-toss-res.rojo{color:#ffc2cf;text-shadow:0 0 18px rgba(238,43,72,.95),0 2px 6px rgba(7,2,15,.9);animation:pel-res .4s ease-out both}
/* la chapa plana de antes, solo si no hay cancha */
.pel-toss-coin{position:relative;width:104px;height:150px;perspective:600px;display:flex;align-items:flex-end;justify-content:center}
.pel-toss-coin .coin{position:relative;width:84px;height:84px;margin-bottom:22px;transform-style:preserve-3d;transform:rotateX(70deg)}
.pel-toss-coin .f{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 5px rgba(255,255,255,.4),inset 0 0 0 9px rgba(0,0,0,.15)}
.pel-toss-coin .f.azul{background:radial-gradient(circle at 35% 30%,#9cc0ff,#2f74ff 48%,#0b1f66)}
.pel-toss-coin .f.rojo{transform:rotateX(180deg);background:radial-gradient(circle at 35% 30%,#ff9ca8,#ee2b48 48%,#5c0716)}
.pel-toss-coin .sh{position:absolute;bottom:8px;left:50%;width:70px;height:12px;margin-left:-35px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(3px)}
.pel-toss.aire .coin{animation:pel-flip 1.45s cubic-bezier(.25,.6,.35,1) both}.pel-toss.aire .sh{animation:pel-flipsh 1.45s cubic-bezier(.25,.6,.35,1) both}
.pel-toss.cae .coin{animation:pel-flip 1.45s cubic-bezier(.25,.6,.35,1) both,pel-land .35s 1.45s ease-out}
@keyframes pel-flip{0%{transform:translateY(0) rotateX(70deg)}50%{transform:translateY(-96px) rotateX(990deg)}100%{transform:translateY(0) rotateX(calc(1870deg + var(--fin,0deg)))}}
@keyframes pel-flipsh{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.45);opacity:.4}}
@keyframes pel-land{30%{translate:0 -10px}}
.pel-root.pel-fuera{animation:pel-fuera .3s ease-in both}.pel-panel.pel-fuera{animation:pel-fuera .2s ease-in both;pointer-events:none}.pel-root.pel-fuera *{pointer-events:none!important}@keyframes pel-fuera{to{opacity:0}}
@keyframes pel-tossbg{from{opacity:0}}@keyframes pel-tossout{to{opacity:0;transform:scale(1.04)}}
@keyframes pel-tl{from{opacity:0;transform:translateX(-40px)}}@keyframes pel-tr{from{opacity:0;transform:translateX(40px)}}
@keyframes pel-kin{from{opacity:0}}@keyframes pel-res{from{opacity:0;transform:scale(.92)}}   /* (sin letras que se separan ni rebotes: el autor no quiere animaciones llamativas en el partido, noviembre de 2026) */
/* tumbado y bajo: todo un paso más pequeño; de pie, las cartas abajo, una al lado de otra, y el botón encima */
@media (max-height:500px){.pel-toss-k{font-size:var(--fs-xl)}.pel-toss-res{font-size:var(--fs-2xl)}}
@media (orientation:portrait){.pel-toss{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto}
  .pel-toss{--tw:clamp(104px,40vw,190px)}.pel-toss-mid{grid-column:1/-1;grid-row:3}.pel-toss-p{grid-row:4}.pel-toss-p.azul{grid-column:1}.pel-toss-p.rojo{grid-column:2}
  .pel-toss-res{white-space:normal}}
@media (prefers-reduced-motion:reduce){.pel-toss-p,.pel-toss-k,.pel-toss-go,.pel-toss-res{animation:none!important}}
@media (prefers-reduced-motion:reduce){.pel-toss *,.pel-rep *,.pel-hlts{animation-duration:.01s!important}}
.pel-root *{box-sizing:border-box}
.pel-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));right:calc(env(safe-area-inset-right,0px) + var(--edge,16px));display:flex;justify-content:flex-end}
.pel-exit{padding:0;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.82);background:rgba(14,10,24,.66);box-shadow:0 3px 12px rgba(0,0,0,.35);color:#fff;pointer-events:auto;cursor:pointer;display:grid;place-items:center}.pel-exit svg{width:20px;height:20px;display:block}.pel-exit .pel-xi{width:22px;height:22px;display:block;pointer-events:none}
.pel-score{display:flex;align-items:stretch;gap:8px;opacity:.95;overflow:hidden;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35);max-width:100%;border-radius:6px;}
.pel-side{display:flex;align-items:center;min-width:0}
.ps-cab{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;min-width:0}
.pel-side b{font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-lg);font-weight:400;line-height:1;min-width:1em;text-align:center}
.pel-side span{flex:1;min-width:0;font:800 var(--fs-sm)/1.4 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.04em;text-transform:uppercase;opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-side[data-side=rival] span{text-align:right}
.pel-side.pel-red .ps-cab{background:linear-gradient(180deg,#d81a72,#a8125c)}.pel-side.pel-blue .ps-cab{background:linear-gradient(180deg,#5546f2,#3b2bc4)}
.pel-mid{display:grid;place-items:center;padding:0 12px;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;color:var(--lila,#c9b2ff);text-transform:uppercase;letter-spacing:.1em;text-align:center;max-width:7em}
/* (lo que ocupa: en el móvil y la tableta, sin el «A 5 tantos» y con los lados más estrechos, para que no tape el frontis,
   que va en el centro de la pantalla, entre el 43 % y el 57 % del ancho; en el ordenador ancho, entero) */
.pel-root{--psw:132px}.pel-mid{display:none}
@media (min-width:1240px){.pel-root{--psw:180px}.pel-mid{display:grid}}
.pel-serve{width:7px;height:7px;border-radius:50%;background:#fff6d8;box-shadow:0 0 0 2px rgba(0,0,0,.25);visibility:hidden;flex:none}
.pel-serve.on{visibility:visible}
/* el marcador de retransmisión: al sumar, la cifra salta y se enciende en dorado y su lado se ilumina un momento; con
   tres tantos seguidos o más, la llama de la racha mientras dure (el número va en el aviso del tanto) */
.pel-side b.sube{animation:pelSube .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes pelSube{0%{transform:scale(1.9);color:#ffd166;text-shadow:0 0 14px rgba(255,209,102,.9)}60%{color:#ffd166}100%{transform:none}}
.pel-side.gana .ps-cab{animation:pelGana .9s ease-out}
@keyframes pelGana{0%{filter:brightness(1.9) saturate(1.2)}100%{filter:none}}
@keyframes pelRachaM{from{transform:scale(.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.pel-side b.sube,.pel-side.gana .ps-cab,.ps-racha.on,.pel-racha{animation:none}}
.pel-call{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 72px);transform:translateX(-50%) scale(.9);opacity:0;transition:opacity .18s,transform .18s;text-align:center;max-width:min(calc(92vw / var(--z, 1)),520px);padding:16px 24px;border-radius:18px;background:linear-gradient(180deg,rgba(50,19,111,.94),rgba(28,11,58,.94));border:1px solid rgba(255,255,255,.08);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.pel-call.on{opacity:1;transform:translateX(-50%) scale(1)}
/* (entra y sale con un fundido corto y sin más: las letras que caían, botaban o volaban, la pelota que cruzaba el rótulo
   de los dos botes, el temblor de la chapa y los saltos de los botones al empezar cada saque no le gustaron nada al
   autor, noviembre de 2026. Algo más lento que antes, 0,18 s, porque iba muy deprisa) */
.pel-call{transition:opacity .3s ease,transform .3s ease}
/* (el aviso del tanto, con una raya arriba del color de quien lo gana y, si toca, la racha: tantos seguidos, iguala,
   remontada) */
.pel-call.c-azul{box-shadow:inset 0 3px 0 #6b5bff,0 14px 40px rgba(0,0,0,.4)}.pel-call.c-rojo{box-shadow:inset 0 3px 0 #ff2e88,0 14px 40px rgba(0,0,0,.4)}
.pel-racha{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;margin-top:var(--r-pp,12px);padding:4px 14px;border-radius:999px;background:var(--rc,linear-gradient(100deg,#d0189f,#6a2ff0));font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;box-shadow:0 0 14px rgba(255,122,200,.45);animation:pelRacha .5s .15s cubic-bezier(.2,1.6,.4,1) both}
.pel-racha svg{width:16px;height:16px;flex:none;color:#ffd166}
/* (sin racha, nada: con hidden se quedaba una rayita morada vacía debajo del texto de cada aviso, porque el display de
   arriba le ganaba al hidden; 20 de noviembre de 2026) */
.pel-racha[hidden]{display:none}
.pel-call.c-azul .pel-racha{--rc:linear-gradient(100deg,#6b5bff,#3b2bc4)}.pel-call.c-rojo .pel-racha{--rc:linear-gradient(100deg,#ff2e88,#c01a6c)}
@keyframes pelRacha{from{opacity:0;transform:translateY(8px) scale(.8)}}
@keyframes pelFinal{0%{transform:translateX(-50%) scale(.5)}100%{transform:translateX(-50%) scale(1)}}
.pel-call h3{margin:0;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-hero);line-height:1;letter-spacing:0}
/* (el título y debajo, separado y en segundo plano, quién: más pequeño, más fino y en lila; antes iba pegado al título,
   blanco y casi del mismo peso, y la «p» del título rozaba la línea de debajo) */
.pel-call p{margin:var(--r-pp,12px) 0 0;font-size:var(--fs-sm);font-weight:600;line-height:1.3;color:#d9ccff}.pel-call :is(h3,p,.pel-kantari){text-box:trim-both cap alphabetic}
.pel-call .pel-kantari{margin-top:var(--r-pp,12px);font-size:var(--fs-md);font-weight:800;color:#ff7ac8}
/* (EL NOMBRE DEL GOLPE Y LA VELOCIDAD DEL SAQUE, COMO EL MARCADOR —28 dic 2026; el autor: «El recuadro de la velocidad del saque sigue también con reglas antiguas»—: era
   una franja inclinada en cursiva, de otro diseño que el marcador del que cuelga. Ahora, sus mismas casillas: la del color de quien pega, con la letra de los
   nombres, y el dato —«108 km/h»— en la casilla oscura con la cifra de los tantos) */
.pel-golpe{--gc:#e0147e;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px) + var(--pg-y,50px));right:calc(env(safe-area-inset-right,0px) + var(--edge,16px) + var(--pg-x,52px));display:flex;height:calc(var(--mh,26px) + 2px);border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.3);color:#fff;opacity:0;transform:translateX(18px);transition:opacity .14s,transform .3s cubic-bezier(.16,1,.3,1);pointer-events:none;white-space:nowrap}
.pel-golpe>*{display:grid;place-items:center;padding:0 12px}.pel-golpe>:first-child{border-radius:6px 0 0 6px}.pel-golpe>:last-child{border-radius:0 6px 6px 0}.pel-golpe>:only-child{border-radius:6px}
.pel-golpe b{background:var(--gc);font:800 var(--fs-sm)/1 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.04em;text-transform:uppercase}
.pel-golpe i{background:#0c051e;font:italic 400 19px/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif)}
.pel-golpe.azul{--gc:#3f37e8}.pel-golpe.on{opacity:1;transform:none}
/* (el súper golpe, con la letra dorada) */
.pel-golpe.oro{color:#ffe7a3}
/* la tarjeta del rival: bajo el marcador, del color que viste; la barra de energía grande y, encima de ella, la fuerza de
   su último golpe, que se llena y se apaga */
.pel-root.repe .pel-golpe,.pel-root.paneled .pel-golpe{visibility:hidden}
/* («PELOTA EN CASA», LO QUE TOCA AHORA —23 dic 2026; el autor: «es muy difícil… es muy complicado jugar»—: abajo y en el centro, en grande, «SACA»,
   «PREPÁRATE», «¡PEGA!» —latiendo, en el color de GOLPE— y «¡BIEN!» en verde cuando la cámara ha visto tu golpe. Y, mientras te ve, sin los botones de
   la pantalla, que ahí no se usan: .cam-ok lo pone match.js, avisoCasa) */
.pel-camya{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:4;transform:translateX(-50%) scale(.92);padding:9px 24px 8px;border-radius:8px;background:rgba(10,4,26,.9);color:#fff;font:italic 400 min(clamp(22px,7.4vh,40px),calc(7.6vw / var(--z,1)))/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;opacity:0;transition:opacity .12s,transform .12s,background-color .12s;pointer-events:none}
.pel-camya.on{opacity:1;transform:translateX(-50%) scale(1)}
.pel-camya.viene{font-size:clamp(16px,5vh,26px);color:#d9cdef}
.pel-camya.pega{background:#e0147e;animation:pel-camya .4s ease-in-out infinite alternate}
.pel-camya.bien{background:#1b9a61}
@keyframes pel-camya{to{transform:translateX(-50%) scale(1.09)}}
@media (prefers-reduced-motion:reduce){.pel-camya.pega{animation:none}}
.pel-root.repe .pel-camya,.pel-root.paneled .pel-camya,.pel-root.final .pel-camya{visibility:hidden}
.pel-root.con-camara.cam-ok .pel-btns{display:none}
.pel-q{position:absolute;left:50%;top:calc(40% + var(--q-baja,0px));display:flex;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;transform:translate(-50%,-50%);font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-2xl);text-shadow:0 3px 10px rgba(0,0,0,.45);opacity:0;transition:opacity .15s;pointer-events:none}
.pel-q.on{opacity:1}
/* el aviso de cada golpe, como en los juegos de deportes: grande, en medio, en cursiva y con entrada de barrido,
   y su color según cómo le has dado: sin placa detrás */
.pel-q b{font:italic 400 var(--fs-4xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:0;color:#fff;filter:drop-shadow(0 4px 0 rgba(7,2,15,.6))}
.pel-q.on b{animation:pel-qbarre .38s cubic-bezier(.16,1,.3,1) both}
@keyframes pel-qbarre{from{transform:translateX(-36px) skewX(-10deg);opacity:0}to{transform:none;opacity:1}}
.pel-q small{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff;padding:2px 8px;background:rgba(7,2,15,.72)}
.pel-q small:empty{display:none}
.pel-q.k-perfect b{color:#ffd36a}   /* (liso y en oro, que se lee sobre cualquier pared: iba en degradado con un halo rosa y costaba. 28 dic 2026) */
.pel-q.k-good b{color:#c9b2ff}.pel-q.k-early b,.pel-q.k-late b,.pel-q.k-whiff b{color:#ff6fb5;animation:pel-qfuera .3s ease both}
@keyframes pel-qfuera{from{transform:scale(1.25);opacity:0}to{transform:none;opacity:1}}
.pel-tip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px + var(--pel-tip-sube,0px));width:max-content;max-width:min(560px,calc(calc(100vw / var(--z, 1)) - 330px));padding:8px 16px;border-radius:14px;background:rgba(28,11,58,.86);border:1px solid rgba(255,255,255,.08);font-size:var(--fs-md);font-weight:700;line-height:1.3;text-align:center;opacity:0;transition:opacity .2s}
/* (con tu energía abajo en el centro, el consejo, encima de ella) */
.pel-tip.on{opacity:1}
/* (en el reto de la diana, el consejo abajo: arriba tapaba el aro del frontis, que es a lo que hay que dar. 28 dic 2026) */
.pel-root.con-diana .pel-tip{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 14px + var(--pel-tip-sube,0px))!important}
/* (en el ordenador, al empezar el partido, las teclas a la vista, como teclas: lo pidió el autor el 14 de noviembre de 2026,
   «en el ordenador no sé qué controles son para dejada, cortada y golpeo». Solo en los primeros saques; luego, en Controles) */
.pel-teclas{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;width:max-content;max-width:min(720px,calc(calc(100vw / var(--z, 1)) - 360px));padding:8px 16px;border-radius:10px;background:rgba(28,11,58,.55);border:1px solid rgba(255,255,255,.1);font:700 var(--fs-sm)/1.2 'MZ Texto',sans-serif;color:#efe8ff;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s;pointer-events:none}
.pel-teclas.on{opacity:1;visibility:visible}
/* (con las teclas a la vista, el consejo sube encima de ellas: se leían uno sobre otro) */
.pel-root:has(.pel-teclas.on){--pel-tip-sube:104px}
html.tactil .pel-root,.con-mando .pel-root,.pel-root.con-mando{--pel-tip-sube:0px}
.pel-teclas span{display:flex;align-items:center;gap:8px;white-space:nowrap}
.pel-teclas kbd{display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:6px;background:linear-gradient(#fff,#e9e3f6);color:#2a1650;font:900 var(--fs-sm)/1 'MZ Texto',sans-serif;box-shadow:0 2px 0 #9a86c8}
html.tactil .pel-teclas,.con-mando .pel-teclas{display:none}
.pel-stick{position:absolute;left:0;bottom:0;width:calc(46vw / var(--z, 1));height:calc(62dvh / var(--z, 1));pointer-events:auto;touch-action:none}
.pel-knob{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:1.5px solid rgba(255,255,255,.34);background:rgba(8,4,18,.2);display:none}
.pel-knob i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(255,255,255,.5)}
.pel-stickhint{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--thumb,16px));bottom:calc(env(safe-area-inset-bottom,0px) + var(--thumb,16px));width:120px;height:120px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.4);display:grid;place-items:center;font-size:var(--fs-xs);font-weight:700;text-align:center;opacity:.55;padding:8px}
.pel-btns{position:absolute;right:calc(env(safe-area-inset-right,0px) + var(--thumb,16px));bottom:calc(env(safe-area-inset-bottom,0px) + var(--thumb,16px));display:flex;align-items:flex-end;gap:12px;pointer-events:auto}
/* (botones lisos, sin canto ni sombra: la cara con un degradado suave y, al pulsar, se encogen un poco. Antes llevaban un
   canto semitransparente debajo que parecía una sombra mal puesta) */
.pel-btn{padding:0;border:0;border-radius:50%;color:#2a0638;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:800;line-height:1.15;display:grid;place-items:center;cursor:pointer;touch-action:none;box-shadow:none;transition:transform .08s,filter .08s}
.pel-btn:active,.pel-btn.down{transform:scale(.94);filter:brightness(.92)}
.pel-hit{width:112px;height:112px;font-size:var(--fs-xl);color:#fff;text-shadow:0 1px 0 rgba(74,10,94,.45);background:linear-gradient(180deg,#ff7fdc 0%,#f43ad6 100%)}
/* (cortada y dejada, con la misma letra: antes la cortada iba un tamaño más pequeña) */
.pel-drop{width:80px;height:80px;font-size:var(--fs-sm);line-height:1;padding:0 4px;text-align:center;color:#fff;text-shadow:0 1px 0 rgba(15,5,30,.45);border:0;background:linear-gradient(180deg,#6440b8 0%,#432189 100%)}
.pel-bcol{display:flex;flex-direction:column;align-items:center;gap:10px}
/* el esprint: encima de GOLPE, a un pulgar de él. Oscuro con el aro del color de la energía (es lo que gasta); mientras
   corres a tope, lleno de ese color; sin energía para esprintar, apagado. El rótulo de la fuerza de GOLPE sale por
   encima de él, no sobre él */
.pel-gcol{display:flex;flex-direction:column;align-items:center;gap:10px;--esp:68px}
.pel-sprint{width:var(--esp);height:var(--esp);font-size:var(--fs-xs);line-height:1;padding:0 4px;text-align:center;color:#fff;text-shadow:0 1px 0 rgba(15,5,30,.45);transition:transform .08s,filter .08s,background-color .12s,color .12s,opacity .2s}
.pel-gcol .pel-hit .pel-pw{bottom:calc(100% + var(--esp) + 22px)}
.pel-cut{background:linear-gradient(180deg,#ff5fae 0%,#d93088 100%)}
.pel-hit,.pel-cut,.pel-drop{position:relative;--filo:radial-gradient(farthest-side,transparent calc(100% - 7px),rgba(6,3,14,.7) calc(100% - 7px) calc(100% - 5.5px),transparent calc(100% - 5.5px) calc(100% - 1.5px),rgba(6,3,14,.7) calc(100% - 1.5px))}
/* el aro de carga, por fuera y separado del botón, del color de cada botón (GOLPE rosa, CORTADA verde, DEJADA azul) y con un
   filo oscuro a cada lado; lo que falta por cargar, oscuro. Mientras carga, el aro de dentro del botón se pone blanco: así
   los dos aros no se confunden (el autor, 26 nov 2026: «en cortada, que sea también verde, no que sea rosa, cada cual que
   tenga su propio color»; «que haya un contraste real entre la circunferencia excéntrica y la concéntrica») */
.pel-hit.charging::after,.pel-cut.charging::after,.pel-drop.charging::after{content:'';position:absolute;inset:-13px;border-radius:50%;background:var(--filo),conic-gradient(var(--anillo,#ff2bd6) var(--cp),rgba(10,6,22,.6) 0 var(--tope,100%),rgba(255,70,70,.55) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6.5px));pointer-events:none}
.pel-hit.full::after,.pel-cut.full::after,.pel-drop.full::after{background:var(--filo),var(--anillo,#ff2e88);animation:pel-full .25s infinite alternate}
.pel-hit.tope::after,.pel-cut.tope::after,.pel-drop.tope::after{background:var(--filo),conic-gradient(var(--anillo,#ff9d3b) var(--cp),rgba(255,70,70,.55) 0)}
.pel-pw{position:absolute;left:50%;bottom:calc(100% + 12px);z-index:2;min-width:44px;padding:4px 8px;border-radius:6px;transform:translate(-50%,4px) scale(.9);opacity:0;pointer-events:none;white-space:nowrap;
  background:rgba(28,10,52,.86);color:#fff;font:800 var(--fs-xs)/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:.04em;text-align:center;font-variant-numeric:tabular-nums;transition:opacity .12s,transform .12s}
.pel-btn.charging .pel-pw{opacity:1;transform:translate(-50%,0) scale(1)}
.pel-btn.full .pel-pw{background:var(--anillo,#ff2e88);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.65);font-size:var(--fs-sm);letter-spacing:.08em;box-shadow:0 0 0 2px #fff,0 0 16px var(--anillo,#ff2e88)}
.pel-btn.tope .pel-pw{background:linear-gradient(180deg,#ffb765,#ff8a1f);color:#2a1300}
.pel-pw.pop{animation:pel-max .42s cubic-bezier(.2,1.6,.4,1)}
@keyframes pel-max{0%{transform:translate(-50%,6px) scale(.6)}60%{transform:translate(-50%,-3px) scale(1.18)}100%{transform:translate(-50%,0) scale(1)}}
.pel-drop .pel-pw{left:auto;bottom:auto;right:calc(100% + 18px);top:50%;transform:translate(4px,-50%) scale(.9)}
.pel-drop.charging .pel-pw{transform:translate(0,-50%) scale(1)}
.pel-drop .pel-pw.pop{animation-name:pel-max-l}
@keyframes pel-max-l{0%{transform:translate(6px,-50%) scale(.6)}60%{transform:translate(-3px,-50%) scale(1.18)}100%{transform:translate(0,-50%) scale(1)}}
@media (prefers-reduced-motion:reduce){.pel-pw.pop,.pel-drop .pel-pw.pop{animation:none}}
/* (sin el número de la carga: la fuerza se ve en el color que va cogiendo el botón y en su aro; a tope, «MÁX» en todos, del
   color de cada botón. El autor, 26 nov 2026: «que el botón vaya cogiendo color y cuando está al 100 % sea color
   completo»; «y en todos los botones, cuando se alcanza el 100 %, que ponga max») */
.pel-root .pel-btn:not(.full) .pel-pw{display:none}
.pel-root .pel-btn.full{transform:scale(1.06)}
.pel-root .pel-btn.charging::before{border-color:#fff;box-shadow:0 0 0 1px rgba(6,3,14,.55),inset 0 0 0 1px rgba(6,3,14,.35)}
@keyframes pel-full{to{filter:brightness(1.6)}}
/* (las ventanas del partido, por encima de todo: la etiqueta de GOLPE asomaba encima de «Seguir jugando» y se llevaba el toque) */
.pel-panel{position:absolute;inset:0;z-index:10;display:grid;place-items:center;background:rgba(14,4,34,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);pointer-events:auto;padding:calc(env(safe-area-inset-top,0px) + 16px) max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 16px) max(16px,env(safe-area-inset-left,0px))}
.pel-card{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;background:radial-gradient(80% 60% at 100% 0%,rgba(255,43,214,.2),transparent 60%),linear-gradient(170deg,#31106b 0%,#12052a 78%);color:#f6f3fc;border:1px solid rgba(255,255,255,.08);padding:24px 24px 16px;box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);border-radius:10px;animation:gx-rise .3s cubic-bezier(.2,.9,.3,1) both}
.pel-card::before{content:'';position:absolute;left:16px;right:0;top:0;height:3px;background:var(--cta,#ff2bd6);box-shadow:0 0 18px rgba(255,43,214,.5)}
.pel-card h2{margin:0 0 var(--t-mb);font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:400;font-size:var(--fs-2xl);line-height:1;color:#fff;text-transform:uppercase;text-shadow:0 3px 0 rgba(7,2,15,.5)}
.pel-card .pel-sub{margin:0 0 12px;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;color:#ff7ac8;letter-spacing:.04em;text-transform:uppercase}
.pel-card ol{margin:0 0 12px;padding-left:24px;color:#e6def7}.pel-card li{margin:0 0 8px;line-height:1.3}.pel-card li::marker{color:#ff7ac8;font-weight:900}
.pel-card .pel-ctrl{font-size:var(--fs-sm);line-height:1.45;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#cbc2e0;border-radius:12px;padding:8px 12px;margin:0 0 16px}
.pel-card .pel-big{font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:400;font-size:var(--fs-4xl);text-align:center;margin:8px 0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35)}
.pel-card .pel-big small{font-size:.45em;color:#cbbcf0;margin-left:2px}
.pel-estrellas{display:flex;justify-content:center;gap:12px;margin:0 0 12px}
.pel-estrellas i{display:grid;place-items:center;width:44px;height:44px;font-style:normal;animation:pel-est .5s cubic-bezier(.2,1.6,.4,1) var(--d,0s) both}
.pel-estrellas i:nth-child(2){width:56px;height:56px;margin-top:-8px}
.pel-estrellas svg{width:100%;height:100%;fill:none;stroke:#b79cff;stroke-width:1.6}
.pel-estrellas i.on svg{fill:#ffd166;stroke:#ffe39a;filter:drop-shadow(0 0 10px rgba(255,209,102,.6))}
@keyframes pel-est{from{opacity:0;transform:scale(.3) rotate(-30deg)}}
.pel-card .pel-metas{font-size:var(--fs-sm);color:#cbbcf0}.pel-card .pel-metas b{color:#fff;font-weight:800;margin-right:4px}
@media (prefers-reduced-motion:reduce){.pel-estrellas i{animation:none}}
.pel-card .pel-fact{background:rgba(255,122,200,.1);border:1px solid rgba(255,255,255,.08);color:#fff3c4;border-radius:12px;padding:8px 12px;margin:8px 0 16px;font-size:var(--fs-sm);line-height:1.3}.pel-card .pel-fact b{color:#ff7ac8}
.pel-lbl{display:block;font-size:var(--fs-xs);font-weight:900;color:#cbbcf0;text-transform:uppercase;letter-spacing:.04em;margin:0 0 8px}
.pel-levels{display:flex;gap:8px;margin:0 0 16px;flex-wrap:wrap}
.pel-levels button{flex:1;min-width:90px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;padding:8px 8px;font:inherit;font-weight:900;cursor:pointer}
.pel-dur button small{font:inherit;font-weight:700;opacity:.7;margin-left:4px}
.pel-levels button[aria-pressed=true]{background:linear-gradient(180deg,#8338ec,#5e22c4);border-color:#c9a6ff;color:#fff;box-shadow:none}
.pel-go{border:0;border-radius:999px;padding:12px 24px;font:400 var(--fs-xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.04em;min-height:48px;cursor:pointer;color:#fff;background:var(--cta,linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0));box-shadow:0 0 18px rgba(255,43,214,.45);text-shadow:0 2px 0 rgba(74,10,94,.5)}.pel-go:active{transform:translateY(2px);box-shadow:0 2px 0 #8a1c8f}
.pel-go.alt{font:800 var(--fs-md)/1.15 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.04em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.08);color:#fff;box-shadow:none;text-shadow:none}
.pel-root.calling .pel-tip,.pel-root.calling .pel-q,.pel-root.avisa .pel-tip{opacity:0}   /* (avisa: mientras se lee el aviso del descanso, sin el consejo del saque, que en el móvil quedaba a medias debajo) */
.pel-root.paneled .pel-exit,.pel-root.paneled .pel-q,.pel-root.paneled .pel-call,.pel-root.paneled .pel-tip,.pel-root:has(.pel-menu.on) :is(.pel-tip,.pel-q,.pel-golpe,.pel-com,.pel-call){visibility:hidden}
/* la ficha del rival: cómo corre, cuánto pega, sus manos, sus golpes preferidos y de qué tener cuidado */
.pf{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;min-width:0}.pf>b{flex:1 1 100%}.pf .pf-k{color:#fff}
.pf .pf-sh{flex:1 1 100%;font-size:var(--fs-sm)}.pf .pf-sh em{font-style:normal;margin-right:12px;white-space:nowrap}.pf .pf-sh em i{font-style:normal;color:#ff7ac8;letter-spacing:1px}
.pf p strong{color:#ffb9a8}
.pel-pairs{margin:0 0 8px;font-size:var(--fs-sm);line-height:1.45;color:#d8cff0}
/* las partes del frontón: el botón junto al título y la ficha de cada parte, abajo */
.pel-chip{position:relative;min-height:40px;margin-left:8px;border:1px solid rgba(255,255,255,.08);background:rgba(255,122,200,.12);color:#ff7ac8;border-radius:999px;padding:4px 12px;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;cursor:pointer;vertical-align:middle}
/* (el nivel que se propone tras un partido muy fácil o muy duro: match.js, nivelDicho) */
.pel-lv5 button[data-prueba]{position:relative;border-color:#ffc94d!important}
.pel-lv5 button[data-prueba]::after{content:attr(data-prueba);position:absolute;right:8px;top:0;transform:translateY(-55%);padding:3px 7px;border-radius:6px;background:#ffc94d;color:#2a1650;font:800 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.pel-tour{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(560px,calc(calc(100vw / var(--z, 1)) - 32px));padding:8px 16px;border-radius:16px;background:linear-gradient(180deg,rgba(50,19,111,.95),rgba(28,11,58,.95));border:1px solid rgba(255,255,255,.08);pointer-events:auto;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.pel-tour b{display:block;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-lg);font-weight:400;color:#ff7ac8}
.pel-tour p{margin:4px 0 8px;font-size:var(--fs-sm);line-height:1.3}.pel-tour div{display:flex;gap:8px;justify-content:flex-end}
.pel-tour button{border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-weight:900;padding:8px 16px;min-height:44px;cursor:pointer}
.pel-tour button.go{background:linear-gradient(180deg,#ffc2ec,#ff7ac8 50%,#ff3dbd);color:#2a0638;border:0}
@media (max-width:560px){
  .pel-tip{max-width:calc(calc(100vw / var(--z, 1)) - 32px);bottom:auto;top:calc(env(safe-area-inset-top,0px) + 64px)}}
/* (y en un iPad de pie, también arriba: abajo pisaba el botón «Dejada». 28 dic 2026) */
@media (orientation:portrait) and (min-width:561px){html.tactil .pel-tip{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 72px)}}
@media (max-height:520px){.pel-hit{width:94px;height:94px;font-size:var(--fs-lg)}.pel-drop{width:68px;height:68px;font-size:var(--fs-xs)}.pel-gcol{--esp:58px;gap:8px}
  .pel-tip{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 48px);max-width:calc(calc(100vw / var(--z, 1)) - 240px);font-size:var(--fs-sm);padding:8px 12px}
  .pel-call{top:calc(env(safe-area-inset-top,0px) + 56px);padding:12px 20px}
  .pel-card{width:min(780px,100%);padding:16px 16px 12px}.pel-card h2{font-size:var(--fs-xl)}.pel-card .pel-sub{margin-bottom:8px}
  .pel-card ol{columns:2;column-gap:24px;font-size:var(--fs-sm);margin-bottom:8px}.pel-card li{break-inside:avoid;margin-bottom:4px}
  .pel-card .pel-ctrl{font-size:var(--fs-sm);padding:8px 8px;margin-bottom:8px}.pel-levels{margin-bottom:8px}.pel-levels button{padding:8px 8px}
  .pel-go{padding:8px 16px;font-size:var(--fs-md)}.pel-card .pel-big{font-size:var(--fs-3xl);margin:2px 0}.pel-card .pel-fact{margin:8px 0 8px;font-size:var(--fs-sm)}}
/* móvil en horizontal con poca altura: título y marcador en una línea, sin la etiqueta «Nivel» (el grupo la lleva como
   aria-label) y los niveles junto a los botones de jugar, para que todo quepa sin desplazar */
@media (orientation:landscape) and (max-height:440px){
  .pel-panel{padding-top:calc(env(safe-area-inset-top,0px) + 8px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}
  .pel-card{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:12px;padding:8px 16px 12px;border-radius:18px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>*{flex:1 1 100%}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>h2{flex:0 0 auto;margin-bottom:8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-sub{flex:1 1 0;min-width:0;margin-bottom:8px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-lbl{display:none}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels{flex:3 1 0;min-width:0;margin:0;align-self:center;flex-wrap:nowrap}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels button{min-width:0;min-height:44px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels+.pel-row{flex:2 1 0;min-width:0;align-self:center}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels+.pel-row .pel-go{min-height:44px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-court{margin-bottom:8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-lv5 button{flex:1 1 auto;min-width:max-content;padding:4px 6px;font-size:var(--fs-xs);text-transform:none;letter-spacing:0}   /* (cada nivel entero: «Iniciación» no se parte; cada botón del ancho de su nombre) */
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-mod{flex:1 1 100%;margin:0 0 8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-mod button{min-height:44px;padding:4px 8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-pairs{margin-bottom:8px;font-size:var(--fs-xs)}
  .pel-card.mas>.pel-sub,.pel-card.mas>.pel-lado>.pel-sub{display:none}.pel-opts{display:contents}.pel-card.mas>h2,.pel-card.mas>.pel-lado>h2{align-self:center;margin-bottom:8px}
  .pel-otabs{flex:1 1 0;min-width:0;margin-bottom:8px}.pel-opane{flex:1 1 100%}.pel-opane .pel-mod{margin-bottom:8px}.pel-opane .pel-mod button{min-height:44px;padding:4px 8px}.pel-opane .pel-pairs{margin:0 0 8px;font-size:var(--fs-xs)}
  .pel-balls{margin-bottom:8px}
  .pel-orow{margin-bottom:8px}.pel-orow .pel-switch{min-height:44px;padding:4px 12px}
  /* (la pestaña «Partido», entera sin desplazar: cada rótulo a la izquierda de su grupo en vez de encima, los dos
     interruptores en una fila y sin el párrafo de la elección de material, que se explica al elegirlo) */
  .pel-opane[data-pane="0"]{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;align-items:center}
  .pel-opane[data-pane="0"]>*{margin:0}.pel-opane[data-pane="0"]>:is(.pel-mod,.pel-pairs,.pel-orow){grid-column:1/-1}
  .pel-opane[data-pane="0"] .pel-ballwhat{display:none}.pel-opane[data-pane="0"]{margin-bottom:8px}
  @media (max-height:380px){.pel-opane[data-pane="0"]{row-gap:4px;margin-bottom:4px}}
  .pel-opane[data-pane="1"],.pel-opane[data-pane="2"]{max-height:calc(calc(100dvh / var(--z, 1)) - 156px);overflow:auto;overscroll-behavior:contain}
  .pel-opane ol{columns:2;column-gap:24px;margin-bottom:8px}.pel-opane .pel-ctrl{margin-bottom:8px}}
@media (hover:hover) and (pointer:fine){.pel-stick,.pel-stickhint{display:none}}
/* zona táctil de 44 px en las píldoras pequeñas (el dibujo no cambia) */
.pel-chip::before{content:'';position:absolute;inset:-8px -4px}
/* quién juega contra quién: las cartas de los pelotaris (ui/sportCard.js, las del cuadro del torneo y la Gran final), las
   tuyas de tu color a la izquierda, el «VS» y las del rival; al tocar una, su ficha. En una pantalla tumbada las cartas
   van a la izquierda, con todo el alto de la ventana, y lo demás (.pel-lado: el título, el frontón, «Más opciones», el
   nivel y los botones) en una columna a su derecha, que no baja de 280 px; de pie, las cartas arriba y lo demás debajo.
   El ancho de la carta, --cw, lo mide match.js (intro, encaja) con el sitio que queda: mano a mano salen de 136 px o
   más, con sus seis cifras en dos columnas; por parejas, dos por lado, el delantero encima del zaguero. Con «Más
   opciones» abierto las cartas se apartan y la columna se deshace (display:contents): la ventana de siempre */
.pel-rv{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px}
.pel-team{flex:none;display:flex;flex-direction:column;gap:8px}
.pel-vs .gx-card{--w:var(--cw,140px)!important}
.pel-vs-x{flex:none;min-width:32px;text-align:center;font:400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.02em;background:linear-gradient(180deg,#fff,#ff7ac8);-webkit-background-clip:text;background-clip:text;color:transparent}   /* (el mismo «VS» que el del cuadro del torneo) */
.pel-lado{display:contents}.pel-pres .pel-row{margin-left:0;margin-right:0;padding-left:0;padding-right:0}
/* (con «Más opciones» abierto sobra la línea del campeonato: así la vista cabe sin desplazar) */
.pel-card.pel-pres.mas>.pel-lado>.pel-sub{display:none}
.pel-sub .pel-durc{margin-left:0;background:rgba(90,209,255,.14);color:#5ad1ff;border-color:rgba(90,209,255,.5)}.pel-sub .pel-durc::after{content:'';display:inline-block;width:5px;height:5px;margin:0 0 2px 6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.pel-mas{display:flex;align-items:center;gap:8px;margin:0 0 8px}.pel-mas .pel-more{flex:1 1 0;width:auto;min-width:0;margin:0}.pel-mas .pel-chip{flex:none;margin:0;min-height:44px}
@media (max-width:520px){.pel-pres .pel-sum{display:none}}
@media (max-width:440px){.pel-card.pel-pres{padding-left:16px;padding-right:16px}}
@media (orientation:landscape){
  .pel-card.pel-pres{width:min(960px,100%)}
  .pel-card.pel-pres:not(.mas){display:flex;flex-wrap:nowrap;align-items:center;gap:16px}
  .pel-card.pel-pres:not(.mas)>.pel-rv{flex:none;margin:0}
  .pel-card.pel-pres:not(.mas)>.pel-lado{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:12px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>*{flex:none;margin:0}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lbl{margin-bottom:-4px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-row{position:static;padding:0;background:none}
  .pel-card.pel-pres:not(.mas) .pel-sum{display:none}   /* (el resumen de lo elegido no cabe entero en la columna) */
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button{grid-column:span 2;min-width:0}.pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button:nth-child(n+4){grid-column:span 3}
}
/* (en el móvil tumbado: el mismo relleno arriba que abajo, todo más junto y sin el rótulo «Nivel», que el grupo lo lleva
   como aria-label) */
@media (orientation:landscape) and (max-height:500px){
  .pel-card.pel-pres:not(.mas){padding:12px 16px}
  .pel-card.pel-pres:not(.mas)>.pel-lado{gap:8px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lbl{display:none}
  .pel-vs-x{font-size:var(--fs-xl)}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button{min-height:44px;padding:4px 8px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-row .pel-go{min-height:44px}
}
.pel-wide{display:block;width:100%;margin:0 0 12px}
/* el frontón: su dibujo, su nombre y lo que se nota al jugar en él (al tocarlo, qué pasa con cada cosa) */
.pel-court{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:0 0 12px;padding:4px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,122,200,.08);color:#fff;font:inherit;text-align:left;cursor:pointer}
.pel-court svg{flex:none;width:48px;height:36px}.pel-court-t{display:flex;flex-direction:column;gap:2px;min-width:0}
.pel-court-t b{font-size:var(--fs-sm);font-weight:900;line-height:1.3}.pel-court-t span{display:flex;flex-wrap:wrap;gap:4px}
.pel-court-t i{font-style:normal;font-size:var(--fs-xs);font-weight:800;line-height:1.3;padding:0 8px;border-radius:999px;background:rgba(255,255,255,.1);color:#ff7ac8}
.pel-court-what{margin:-4px 0 12px;font-size:var(--fs-sm);line-height:1.45;color:#e6def7}.pel-court-what b{color:#ff7ac8}
/* «Más opciones»: plegado, con lo elegido a la vista */
/* «Más opciones»: un botón con lo elegido a la vista. Al tocarlo, el mismo panel pasa a la vista de opciones, en
   pestañas (Partido, Reglas, Controles), en vez de alargarse: quién juega y el frontón se apartan, y el nivel y los
   botones de jugar siguen abajo */
.pel-more{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:0 0 8px;padding:0;border:0;background:none;color:#cbbcf0;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;text-transform:uppercase;letter-spacing:.1em;text-align:left;white-space:nowrap;cursor:pointer}
.pel-more::before{content:'';flex:none;width:8px;height:8px;border:solid #ff7ac8;border-width:0 2px 2px 0;transform:rotate(-45deg);margin:0 4px 0 2px}
.pel-more .pel-sum{margin-left:auto;padding-left:12px;min-width:0;font-size:var(--fs-xs);font-weight:800;letter-spacing:0;text-transform:none;color:#ff7ac8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-card.mas :is(.pel-rv,.pel-court,.pel-court-what,.pel-mas){display:none}
/* (en el móvil tumbado, también la cabecera: las opciones, las reglas y los dibujos de los golpes se quedan con el sitio) */
@media (max-height:460px){.pel-card.mas :is(.pv-cab,.pv-datos){display:none!important}}
.pel-opts[hidden],.pel-opane[hidden]{display:none}
.pel-otabs{display:flex;align-items:stretch;gap:4px;margin:0 0 12px}
.pel-otabs button{flex:1 1 0;min-width:0;min-height:44px;padding:0 8px;border:0;border-radius:999px;background:none;color:#cbbcf0;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
.pel-otabs button[aria-selected=true]{color:#fff;background:var(--btn-on,#7a42ea)}
.pel-otabs .pel-back{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:0 12px 0 4px;color:#ff7ac8;letter-spacing:.04em}
.pel-otabs .pel-back::before{content:'';width:8px;height:8px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}
.pel-opane{animation:pel-pane .18s ease both}@keyframes pel-pane{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.pel-opane ol{margin:0 0 12px}.pel-opane .pel-ctrl{margin:0 0 12px}
.pel-orow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center;margin:0 0 12px}
.pel-orow .pel-ballwhat,.pel-orow .pel-switch{margin:0}.pel-orow .pel-ballwhat{grid-row:span 2}
/* (de pie, en el móvil: los dos interruptores uno debajo del otro, a lo ancho, y sin el párrafo de la elección de material,
   como en el móvil tumbado: se explica al elegirlo. Antes, el párrafo en una columna estrecha y la pestaña se pasaba 226 px) */
@media (orientation:portrait) and (max-width:600px){.pel-orow{grid-template-columns:minmax(0,1fr);gap:8px}.pel-orow .pel-ballwhat{display:none}}
.pel-lv5 button{min-width:0;font-size:var(--fs-sm)}
/* móvil muy estrecho de pie: los niveles bajan a otra fila en vez de pisarse y «Volver al pueblo» parte en dos líneas */
@media (orientation:portrait) and (max-width:400px){.pel-lv5 button{flex:1 1 auto;min-width:max-content}}
@media (orientation:portrait) and (max-width:360px){.pel-row .pel-go{white-space:normal;font-size:var(--fs-lg);line-height:1.1}}
/* tu energía: grande, abajo en el centro (entre el joystick y los botones); verde, amarilla y roja al cansarte */
@keyframes pel-low{to{box-shadow:none}}
/* el descanso: a la derecha de tu energía (de pie, encima), con los que te quedan; pedido, en rosa; descansando, «Seguir»;
   cansado y con descansos, brilla */
/* interruptores de «Más opciones» (la cámara dinámica) */
.pel-switch{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:0 0 12px;padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:inherit;text-align:left;cursor:pointer}
.pel-switch span{flex:1;display:flex;flex-direction:column;gap:2px}.pel-switch b{font-size:var(--fs-sm);font-weight:900;line-height:1.3}.pel-switch small{font-size:var(--fs-xs);font-weight:600;line-height:1.3;color:#d8cff0}
.pel-switch i{flex:none;position:relative;width:48px;height:28px;border-radius:999px;background:rgba(255,255,255,.18);transition:background .15s}
.pel-switch i::after{content:'';position:absolute;top:4px;left:4px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}
.pel-switch[aria-checked=true] i{background:#ff2bd6}.pel-switch[aria-checked=true] i::after{transform:translateX(20px)}
/* la pelota: cinco botones con su bote dibujado y, debajo, lo que hace la elegida */
.pel-balls{display:grid;grid-template-columns:auto repeat(5,minmax(0,1fr));align-items:center;gap:4px}
.pel-balls>small{padding-right:8px;font-size:var(--fs-xs);font-weight:900;color:#cbbcf0;text-transform:uppercase;letter-spacing:.04em}
.pel-balls button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:58px;padding:4px 4px 8px;line-height:1.15;white-space:normal;text-align:center}
.pel-balls button span{font-size:var(--fs-xs);font-weight:800}
.pel-balls button[aria-pressed=true] svg{color:#fff}.pel-balls button svg{color:#c9b2ff}
.pel-ballwhat{margin:8px 0 12px;font-size:var(--fs-sm);line-height:1.45;color:#e7defa}
/* el momento justo: un aro que se cierra sobre el botón de golpe; cuando lo toca, suelta. Fucsia y brillante en el momento */
.pel-tring{position:absolute;inset:-4px;border-radius:50%;border:3px solid #fff;pointer-events:none;opacity:0;transform:scale(1.9);will-change:transform,opacity}
.pel-tring.on{opacity:.9}.pel-tring.now{border-color:#fff;box-shadow:0 0 22px #ff2bd6;opacity:1}
.pel-hit .pel-hl{position:relative;z-index:1}

/* ordenador (pantalla grande): las ventanas del partido más anchas y con la letra a su tamaño */
@media (min-width:1200px) and (min-height:560px){
  .pel-card{width:min(1000px,100%);padding:32px 40px 24px}.pel-card ol{columns:2;column-gap:40px}.pel-card li{break-inside:avoid}.pel-card h2{font-size:var(--fs-3xl)}.pel-card .pel-sub{font-size:var(--fs-md)}
  .pel-card li,.pel-card .pel-ctrl,.pel-pairs{font-size:var(--fs-md)}.pel-go{min-height:56px}.pel-levels button{min-height:48px}
  .pel-card.pel-pres.mas{padding-top:24px}
}
/* la elección de material (material.js): un desplegable con cómo quieres tus pelotas y, debajo, cuáles son, cada una con
   su número, lo viva que es y su peso */
.pel-card.pel-matcard{width:min(560px,100%)}
.pel-msel{display:grid;gap:6px;margin:0 0 12px}.pel-msel>span{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff9ad8}
.pel-mseg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pel-mseg button{min-height:44px;padding:4px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.08);background:rgba(20,8,40,.55);color:#fff;font:700 var(--fs-md)/1.1 'MZ Texto',sans-serif;cursor:pointer;touch-action:manipulation}
.pel-mseg button[aria-checked=true]{background:rgba(131,56,236,.6);border-color:#c9a6ff;box-shadow:none}
.pel-matcard .pel-mgo{position:sticky;bottom:-16px;margin:0 -24px -16px;padding:8px 24px 16px;background:linear-gradient(180deg,rgba(18,5,42,0),#12052a 14px)}
.pel-matcard .pel-mgo .pel-go{touch-action:manipulation}
.pel-mchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
.pel-mchip{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08)}
.pel-mchip svg{width:30px;height:30px}.pel-mchip b{font:900 var(--fs-sm)/1.1 var(--f-cond,'MZ Texto'),sans-serif}.pel-mchip small{font-size:var(--fs-xs);color:#cbc2e0;white-space:nowrap}
.pel-mat-what{margin:0 0 12px;font-size:var(--fs-sm);color:#d8cff0;line-height:1.35}
.pel-mrv{margin:-4px 0 12px;font-size:var(--fs-xs);color:#b9addb}.pel-mrv:empty{display:none}
/* la fila de los botones del panel (Ahora no y ¡A jugar!): con su hueco entre ellos y pegada abajo si el panel se
   desplaza. En «Partido de pelota: menos cosas en pantalla» se borró sin querer junto a otra regla y los dos botones
   quedaban pegados el uno al otro. Sin fondo propio: solo cuando el panel no cabe y se desplaza (clase .desliza, hud.js,
   panel) lleva un fundido al color del pie del panel, para que lo de debajo no asome entre los botones. Hasta el 12 de
   noviembre de 2026 llevaba siempre un fondo liso, y en un panel corto, como el de «Sí, salir», se veía un recuadro
   oscuro detrás de los botones */
.pel-row{display:flex;gap:12px;position:sticky;bottom:-16px;z-index:1;margin:8px -4px -8px;padding:8px 4px;background:none}
.pel-card.desliza .pel-row{background:linear-gradient(rgba(18,5,42,0),#12052a 10px)}
.pel-row .pel-go{flex:1 1 0;min-width:0;white-space:nowrap}
@media (max-width:440px){.pel-row{flex-direction:column-reverse}.pel-row .pel-go{flex:none;width:100%}}
.pel-row .pel-go:disabled{opacity:.45;cursor:default;box-shadow:none}
@media (max-height:500px){.pel-msel{margin-bottom:8px}.pel-mseg button{min-height:40px}.pel-matcard .pel-mgo{bottom:-12px;margin:0 -16px -12px;padding:6px 16px 12px}.pel-mchip svg{width:24px;height:24px}.pel-mat-what{margin-bottom:8px}}
/* la experiencia en el panel del final: el nivel con su barra y lo que ha subido cada cualidad, en cuatro casillas */
/* el resumen del partido (match.js, estBloque): cada cifra, la tuya y la del rival, con el color de cada uno */
/* el final: a la izquierda el resultado, el momento clave y la experiencia; a la derecha las estadísticas y el mapa de
   golpes. En dos columnas cuando hay sitio (móvil tumbado y ordenador): en una sola, el nivel quedaba debajo de los
   botones */
.pel-fin{display:block}
.pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin:0 0 16px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}.pel-fin-a:not(:empty)+.pel-fin-b{margin-top:16px}
@media (min-width:600px){.pel-fin .pel-fin-a+.pel-fin-b{margin-top:0}}
/* el resultado en la cabecera del final: el tanteo entre los dos nombres, cada uno con su color, y las fichas a la derecha */
.pel-card .pel-sub:has(.pel-marca){display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px}.pel-sub:has(.pel-marca) .pel-chip{margin-left:auto;min-height:32px}@media (max-width:440px){.pel-sub:has(.pel-marca) .pel-chip{margin-left:0}}
.pel-marca{display:inline-flex;align-items:baseline;gap:12px;min-width:0}.pel-marca i{font-style:normal;white-space:nowrap}.pel-marca i.azul{color:#b9b1ff}.pel-marca i.rojo{color:#ff9cc8}
.pel-marca b{font:400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);color:#fff;letter-spacing:.02em;white-space:nowrap;text-shadow:0 3px 0 rgba(7,2,15,.5)}
@media (min-width:600px){.pel-fin{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:0 16px;align-items:start}}
.pel-clave{margin:4px 0 12px;padding:10px 14px;border-radius:8px;background:linear-gradient(100deg,rgba(255,43,214,.16),rgba(123,47,247,.12));border:1px solid rgba(255,255,255,.08)}
.pel-clave b{display:block;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff7ac8}
.pel-clave p{margin:4px 0 0;font-size:var(--fs-sm);font-weight:700;line-height:1.35;color:#fff}
.pel-mapa{margin:0 0 12px;padding:10px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-mapa svg{display:block;width:100%;height:auto;margin-top:8px}
.pel-mapa text{font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;fill:#cbbcf0}
/* los comentarios (comenta.js): un rótulo de retransmisión abajo en el centro, entre el joystick y los botones, con la
   inicial y el nombre de quien habla (rosa cuando narra; lila cuando explica la jugada); en vertical, a lo ancho
   y por encima de los botones. También en la repetición: es cuando más se comenta */
.pel-com{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translate(-50%,8px);width:max-content;max-width:min(calc(100vw / var(--z, 1) - 420px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px)),520px);display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:center;padding:8px 14px 8px 10px;background:rgba(7,2,15,.88);border-left:3px solid var(--cc,#ff2bd6);border-radius:3px;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;--cc:#ff2bd6}
.pel-com.on{opacity:1;transform:translate(-50%,0)}.pel-com.e{--cc:#9d8cff}
.pel-com .pc-q{grid-row:1/3;width:30px;height:30px;border-radius:50%;background:var(--cc);display:grid;place-items:center;font:400 var(--fs-md)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);color:#fff;font-style:normal}
.pel-com b{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--cc)}.pel-com b small{font:inherit;color:#cbbcf0;letter-spacing:.04em}
.pel-com p{margin:2px 0 0;font-size:var(--fs-sm);font-weight:600;line-height:1.3;color:#fff}
/* LOS RÓTULOS DEL PARTIDO, CON ESTILO DE RETRANSMISIÓN (el autor, 17 de noviembre de 2026: «todos los rótulos que salen
   durante el partido tienen que tener un estilo mucho más FIFA, más dinámico, mucho más moderno»). Un mismo lenguaje en
   todos: franjas inclinadas (sesgadas 14°) en vez de burbujas redondeadas, un bloque del color de quien gana el tanto o de
   quien golpea, letra condensada en cursiva y en mayúsculas, y un barrido rápido al entrar (la franja se abre de izquierda
   a derecha y el texto llega detrás, por capas) y al salir (se cierra hacia la derecha), con un destello que cruza una vez.
   Solo se animan transform y opacity. Lo que no volvió: letras que caen o botan, pelotas que cruzan y temblores */
.pel-call{background:none!important;border:0!important;border-radius:0;box-shadow:none!important;padding:13px 40px 13px 46px;text-align:left;opacity:1;transform:translateX(-50%);visibility:hidden;isolation:isolate;transition:visibility 0s .26s;--pc:#ff2bd6;--sk:-14deg}
.pel-call.on{visibility:visible;transition:none}
.pel-call::before{content:'';position:absolute;inset:0;z-index:-2;background:linear-gradient(100deg,rgba(12,5,30,.95),rgba(36,13,78,.93));box-shadow:0 14px 34px rgba(0,0,0,.42),inset 0 -2px 0 rgba(255,255,255,.14);transform:skewX(var(--sk)) scaleX(0);transform-origin:right;transition:transform .22s cubic-bezier(.7,0,.84,0)}
.pel-call.on::before{transform:skewX(var(--sk)) scaleX(1);transform-origin:left;transition:transform .34s cubic-bezier(.16,1,.3,1)}
.pel-call::after{content:'';position:absolute;top:0;bottom:0;left:-4px;width:24px;z-index:-1;background:var(--pc);box-shadow:0 0 18px color-mix(in srgb,var(--pc) 60%,transparent);transform:skewX(var(--sk)) scaleY(0);transform-origin:bottom;transition:transform .16s}
.pel-call.on::after{transform:skewX(var(--sk)) scaleY(1);transform-origin:top;transition:transform .28s .1s cubic-bezier(.16,1,.3,1)}
.pel-call>*{opacity:0;transform:translateX(-22px);transition:opacity .12s,transform .12s}
.pel-call.on>*{opacity:1;transform:none;transition:opacity .22s .14s,transform .4s .14s cubic-bezier(.16,1,.3,1)}
.pel-call.on>p{transition-delay:.2s}.pel-call.on>.pel-kantari{transition-delay:.26s}.pel-call.on>.pel-racha{transition-delay:.32s}
.pel-call h3{position:relative;overflow:hidden;font-style:italic;text-transform:uppercase;letter-spacing:.02em;text-shadow:0 3px 0 rgba(7,2,15,.55)}
.pel-call h3::after{content:'';position:absolute;inset:-20% auto -20% 0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-140%) skewX(-18deg);opacity:0}
.pel-call.on h3::after{animation:pel-destello .7s .3s cubic-bezier(.4,0,.2,1) both}
@keyframes pel-destello{0%{transform:translateX(-140%) skewX(-18deg);opacity:1}100%{transform:translateX(380%) skewX(-18deg);opacity:1}}
.pel-call p{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d9ccff}
.pel-call .pel-kantari{font-style:italic}
.pel-call.c-azul{--pc:#4b5bff}.pel-call.c-rojo{--pc:#ff2e88}
.pel-call .pel-racha{border-radius:2px;animation:none}
.pel-call.on>.pel-racha{transform:skewX(-12deg)}.pel-call>.pel-racha{transform:skewX(-12deg) translateX(-22px)}
/* EL MARCADOR PLANO QUE SE CONVIERTE EN «¡TANTO!» (18 de noviembre de 2026; el autor quiere la interfaz del partido con el
   lenguaje de los juegos de fútbol de ahora, sin copiar su marca ni sus colores). El marcador: bloques planos de color,
   sin degradados ni marco redondeado, el nombre sobre el color de cada uno y las dos cifras juntas en medio sobre morado
   noche; «a cuántos tantos» va aparte, en su ficha de oro a la izquierda. Al hacerse un tanto, una franja del color de
   quien lo gana barre el marcador entero desde su lado con lo que canta el juez, se queda un segundo y sale por el otro
   lado dejando ver el tanteo nuevo. Debajo entra, desde la derecha, quién lo ha hecho, con su carta. Solo transform y
   opacity; nada bota ni tiembla. Antes: un rótulo grande en medio de la pantalla, encima del frontis */
/* (.pel-root delante: más abajo, el bloque de la barra de arriba le vuelve a poner fondo, raya y recorte al marcador) */
.pel-root .pel-top{background:none!important;border-top:0;box-shadow:none!important;overflow:visible;border-radius:0!important}
.pel-root .pel-top .pel-score{position:relative;gap:0;overflow:visible}
.pel-side{background:rgba(10,4,26,.92)}
.pel-side.pel-red .ps-cab{background:#e0147e}.pel-side.pel-blue .ps-cab{background:#3f37e8}
.ps-cab{height:32px;padding:0;gap:0}
.ps-cab>b{align-self:stretch;display:grid;place-items:center;min-width:38px;padding:0 4px;background:#0c051e;color:#fff;font-size:var(--fs-xl);font-style:italic}
.pel-side[data-side=rival] .ps-cab>b{box-shadow:inset 1px 0 0 rgba(255,255,255,.2)}
.pel-root .pel-mid{display:grid;position:absolute;right:calc(100% + 6px);top:0;height:32px;max-width:none;padding:0 10px;background:rgba(10,4,26,.92);box-shadow:inset 3px 0 0 #ffd36a;color:#ffd36a;white-space:nowrap}
.pel-root .pel-mid:empty{display:none}
@media (max-width:560px){.pel-root .pel-mid{display:none}}
.pel-side.gana .ps-cab{animation:none}
.pel-side b.sube{animation:pel-cifra .36s cubic-bezier(.16,1,.3,1) both}
.pel-top.tantea .pel-side b.sube{animation-delay:1.42s}
@keyframes pel-cifra{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
.pel-tanto{position:absolute;inset:0;z-index:3;pointer-events:none;--s:1;--tc:#3f37e8}
.pel-tanto.der{--s:-1}.pel-tanto.rojo{--tc:#e0147e}
/* (la franja crece desde el lado de quien gana y se encoge hacia el otro, con scaleX y translateX: sin recortar nada con
   overflow, que con capas animadas dentro dejaba un bloque oscuro suelto abajo en la pantalla) */
.pel-tanto>u,.pel-tanto>i{position:absolute;inset:0;transform-origin:left;transform:scaleX(0)}
.pel-tanto.der>u,.pel-tanto.der>i{transform-origin:right}
.pel-tanto>u{background:#ffd36a}.pel-tanto>i{background:var(--tc)}
.pel-tanto>b{position:absolute;inset:0;display:grid;place-items:center;padding:0 8px;font:italic 400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;color:#fff;text-shadow:0 2px 0 rgba(7,2,15,.35);opacity:0}
.pel-tanto.on>u{animation:pel-banda 1.78s both}.pel-tanto.on>i{animation:pel-banda 1.7s .07s both}.pel-tanto.on>b{animation:pel-banda-tx 1.7s .07s both}
@keyframes pel-banda{0%{transform:translateX(0) scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}17%,84%{transform:translateX(0) scaleX(1);animation-timing-function:cubic-bezier(.7,0,.84,0)}100%{transform:translateX(calc(var(--s) * 100%)) scaleX(0)}}
@keyframes pel-banda-tx{0%,5%{opacity:0;transform:translateX(calc(var(--s) * -44px));animation-timing-function:cubic-bezier(.16,1,.3,1)}22%,80%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.7,0,.84,0)}90%,100%{opacity:0;transform:translateX(calc(var(--s) * 44px))}}
/* (quién hace el tanto, con su carta: debajo del marcador y de su ancho, como la lista de goleadores) */
.pel-autor{position:absolute;top:calc(100% + 8px);right:0;width:100%;pointer-events:none;visibility:hidden;transition:visibility 0s .22s;--tc:#3f37e8}
.pel-autor.rojo{--tc:#e0147e}.pel-autor.on{visibility:visible;transition:none}
.pa-in{display:flex;align-items:stretch;background:rgba(10,4,26,.94);box-shadow:inset 0 -3px 0 var(--tc);opacity:0;transform:translateX(48px);transition:transform .2s cubic-bezier(.7,0,.84,0),opacity .2s}
.pel-autor.on .pa-in{opacity:1;transform:none;transition:transform .36s .2s cubic-bezier(.16,1,.3,1),opacity .2s .2s}
.pa-carta{position:relative;flex:none;width:58px;height:68px;overflow:hidden;background:var(--tc)}.pa-carta:empty{display:none}
/* (13 dic 2026: con las figuras encuadradas —tools/encuadra-figuras.py: los ojos de todas en el mismo punto y sitio arriba para el moño
   más alto—, la cara algo más grande: el moño de Amaia llega justo al borde y nadie se corta) */
.pa-carta img{position:absolute;left:50%;top:2px;height:250%;width:auto;max-width:none;transform:translateX(-50%)}
.pa-tx{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:9px 12px;min-height:50px}
.pa-tx small{font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffd36a}
.pa-tx b{font:italic 400 var(--fs-xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:3px}
.pa-tx em{display:flex;align-items:center;gap:4px;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff}.pa-tx em:empty,.pa-tx small:empty{display:none}
.pa-tx em svg{width:12px;height:12px;color:#ffd36a;flex:none}
.pel-root.calling .pel-golpe{opacity:0}
@media (prefers-reduced-motion:reduce){.pel-tanto.on>u{animation:none}.pel-tanto.on>i,.pel-tanto.on>b{animation:pel-banda-q 1.7s both}.pa-in,.pel-autor.on .pa-in{transition:none}}
@keyframes pel-banda-q{0%,84%{transform:none;opacity:1}100%{transform:none;opacity:0}}
body.alto-contraste .ps-cab,body.alto-contraste .pa-in,body.alto-contraste .pel-root .pel-mid{background:#160736}
/* (la repetición y lo mejor del partido, con la misma franja) */
.pel-rep small,.pel-hl-que{border-radius:2px}
/* EL RESTO DE LA INTERFAZ DEL PARTIDO, CON EL MISMO LENGUAJE DEL MARCADOR (18 de noviembre de 2026): bloques planos, sin
   degradados, sin franjas torcidas y con los colores del juego (morado noche, magenta, azul y oro).
   · Botones de acción: redondos, de cara lisa y con un anillo dentro. El golpe, magenta con anillo blanco; cortada y dejada,
     morado noche con el anillo de su color (magenta y azul). Antes, discos con degradado y sin anillo.
   · El nombre del golpe y el aviso grande: la misma ficha plana del marcador, sin sesgar.
   · La repetición: fichas pegadas («Repetición» en magenta, desde quién en noche, cámara lenta en oro).
   · Menús (presentación, opciones y pausa): cabecera gruesa en cursiva con su raya magenta, volver y cerrar en un botón
     redondo blanco, y lo elegido con borde blanco y una marca de oro en la esquina, en vez de un relleno lila. */
.pel-root .pel-btn{position:relative}
/* Botones minimalistas y transparentes (19 de noviembre de 2026; el autor, primero: «los botones son muy llamativos y
   quitan mucha atención visual»; y después: «quiero el botón de sprint, pero quiero que los botones tengan un diseño más
   minimalista, y que sean transparentes pero mantengas los bordes de colores y las animaciones»). Sin relleno (solo un
   velo oscuro muy leve para que la letra se lea sobre la pared clara), la letra blanca con sombra y un único aro fino
   en el borde, del color de cada botón: GOLPE magenta, CORTADA turquesa, DEJADA azul y ESPRINT oro. Las
   animaciones, las de siempre: GOLPE late cuando la pelota está a tiro (pel-pulse); ESPRINT, mientras corres a tope,
   se ilumina y late en oro; y el aro de la carga, al pulsar, como estaba. Sin energía, el esprint se apaga.
   Ya publicados, el autor (19 nov, noche): «dale un poco más de color a los botones, que no sean transparentes del todo,
   porque si no, no se ven». El relleno es ahora su mismo color, oscurecido y a algo más de media opacidad (color-mix con
   un oscuro neutro): se ve el partido a través, pero el botón se distingue en la pared clara y en la oscura. Y después
   («diferentes colores para cortada y para dejada, que ahora mismo tienen el mismo color»): CORTADA turquesa y DEJADA
   azul, lejos del magenta de GOLPE y del oro de ESPRINT (antes, rosa y lila, que con el relleno se veían iguales). */
.pel-root .pel-btn{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);background:color-mix(in srgb,var(--anillo) 36%,rgba(8,8,16,.42));--anillo:rgba(255,255,255,.7);transition:transform .08s,filter .08s,background-color .2s,opacity .2s}
.pel-root .pel-btn::before{content:'';position:absolute;inset:0;border-radius:50%;border:2.5px solid var(--anillo);box-shadow:0 0 6px -1px var(--anillo),inset 0 0 6px -2px var(--anillo);pointer-events:none;transition:border-color .2s}
.pel-root .pel-hit{--anillo:#ff3fb4}
.pel-root .pel-hit::before{border-width:3px}
.pel-root .pel-dejada{--anillo:#4b8bff}
.pel-root .pel-btn.pel-cut{--anillo:#25dcc0}   /* (CORTADA lleva también la clase pel-drop, por su tamaño: sin .pel-btn delante cogía el color de DEJADA, y por eso se veían iguales) */
.pel-root .pel-sprint{--anillo:#ffc63d}
/* LOS CUATRO BOTONES, EN ARCO (19 de noviembre de 2026; el autor: «necesito que haya la misma distancia entre los tres
   botones. El botón de golpe, que no sea tan grande, redúcelo un poquito, y que los botones de dejada, cortada y sprint
   estén a la misma distancia»). GOLPE, algo más pequeño, en la esquina; DEJADA, CORTADA y ESPRINT, del mismo tamaño, en un
   arco alrededor de él: los tres a la misma distancia de su centro (--R) y separados entre sí lo mismo, a 45° uno del otro
   (a la izquierda, en diagonal y encima), como los mandos de los juegos de deportes del móvil. La caja de .pel-btns mide
   lo que ocupa el arco; las columnas de dentro dejan de contar (display: contents) */
/* (LOS TRES GOLPES, IGUALES, Y EL ESPRINT, UN POCO MENOR —22 dic 2026, noche; el autor: «No sé por qué la diferencia de tamaños» y «Quiero que el botón
   de golpe tenga el mismo tamaño que el resto, pero que dejada, cortada y golpe, aparte de que tengan el mismo tamaño, sean un poquito más grandes
   que el de sprint»—: había uno grande y tres pequeños. Ahora GOLPE, CORTADA y DEJADA miden lo mismo —--G y --S valen igual— y el ESPRINT, --E, algo
   menos; lo que distingue a cada golpe es su sitio, su color y su palabra) */
/* (COMO EN EL FIFA DEL MÓVIL: UNO GRANDE EN LA ESQUINA Y TRES IGUALES, MÁS PEQUEÑOS, EN ABANICO A SU ALREDEDOR —23 dic 2026—. El autor, con capturas de su
   iPhone: «Los botones son muy pequeños»; «No, más grande el de sprint. Aplica una lógica como el FIFA»; «Quiero que todos los botones sean iguales» —iguales
   que los de ese juego—; con la 205 en la mano —los cuatro de 88 px, en un arco abierto—, «son muy grandes y la separación entre los 4 es demasiada, mira la
   referencia de FIFA»; y, al ver un bloque de 2×2, «No, pero mira la foto del mando», con una foto de cerca de esos botones. Medido en ella: el de la
   esquina —SPRINT— es el grande; los otros tres miden lo mismo, 0,73 veces su diámetro, y van a 1,22 diámetros de su centro, en abanico: el de arriba, un
   poco hacia el borde de la pantalla —4°—; el del medio, en diagonal; el de la izquierda, un poco hacia abajo —4°—.
   Aquí: --C, el de la esquina; --S, los otros tres; --R, del centro de la esquina al centro de cada uno. En el móvil tumbado, 98 y 72 px —un 25 % y un
   18 % del alto: lo que miden en ese juego—; en las pantallas altas, 108 y 80.
   Y MÁS JUNTOS QUE EN LA FOTO —el autor, al ver la captura con sus mismas distancias (31 px de la esquina a los otros y 17 entre ellos): «Mucho espacio
   entre botones, reduce»—: --R baja de 116 a 96 px (106 en las altas) y el abanico se abre un poco más —el de arriba y el de la izquierda, 6° en vez de
   4°— para que los tres de fuera no se toquen: quedan todos a unos 11 px de sus vecinos.
   En la esquina va el ESPRINT, que se lleva apretado, y encima GOLPE; con «Botón de la esquina: Golpe» en Ajustes, al revés —sin la clase esq-esp—: el
   de la esquina es siempre el grande. CORTADA, en diagonal, y DEJADA, a la izquierda. Con los botones a la izquierda —zurda—, lo mismo en espejo.
   Las versiones de antes: un GOLPE grande y tres pequeños en arco (19 nov); los tres golpes iguales y el esprint algo menor (22 dic); los cuatro
   iguales, de 88, en arco (publicación 205). tools/prueba-botones.mjs, 1b) */
.pel-root .pel-btns{--C:108px;--S:80px;--R:106px;--Rk:calc(var(--R) * .9945);--Rj:calc(var(--R) * .1045);--Rd:calc(var(--R) * .7071);--G:var(--C);--E:var(--S);
  display:block;width:calc(var(--C) / 2 + var(--Rk) + var(--S) / 2);height:calc(var(--C) / 2 + var(--Rk) + var(--S) / 2)}
@media (max-height:520px){.pel-root .pel-btns{--C:98px;--S:72px;--R:96px}}
.pel-root.esq-esp .pel-btns{--G:var(--S);--E:var(--C)}
.pel-root .pel-btns :is(.pel-bcol,.pel-gcol){display:contents}
.pel-root .pel-btns .pel-btn{position:absolute;margin:0}
.pel-root .pel-btns .pel-hit{width:var(--G);height:var(--G)}
.pel-root .pel-btns .pel-sprint{width:var(--E);height:var(--E)}
.pel-root .pel-btns :is(.pel-cut,.pel-dejada){width:var(--S);height:var(--S)}
/* (los sitios. La esquina: GOLPE, o el ESPRINT con esq-esp) */
.pel-root .pel-btns .pel-hit,.pel-root.esq-esp .pel-btns .pel-sprint{right:0;bottom:0}
/* (encima, un poco hacia el borde: el ESPRINT, o GOLPE con esq-esp) */
.pel-root .pel-btns .pel-sprint,.pel-root.esq-esp .pel-btns .pel-hit{right:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2);bottom:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2)}
/* (en diagonal, CORTADA; a la izquierda, un poco hacia abajo, DEJADA) */
.pel-root .pel-btns .pel-btn.pel-cut{right:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2);bottom:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2)}
.pel-root .pel-btns .pel-dejada{right:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2);bottom:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2)}
/* (la barra de fuerza de GOLPE, por encima de lo que tenga arriba) */
.pel-root .pel-btns .pel-hit .pel-pw{bottom:calc(100% + var(--Rk) + var(--S) / 2 - var(--C) / 2 + 12px)}
.pel-root.esq-esp .pel-btns .pel-hit .pel-pw{bottom:calc(100% + 12px)}
/* (LOS BOTONES A LA IZQUIERDA, para quien juega con la mano izquierda —21 dic 2026, noche; Ajustes, «Botones de golpe»—: el mismo abanico, en espejo, y el
   joystick a la derecha) */
.pel-root.zurda .pel-stick{left:auto;right:0}
.pel-root.zurda .pel-stickhint{left:auto;right:calc(env(safe-area-inset-right,0px) + var(--thumb,16px))}
.pel-root.zurda .pel-btns{right:auto;left:calc(env(safe-area-inset-left,0px) + var(--thumb,16px))}
.pel-root.zurda .pel-btns .pel-hit,.pel-root.zurda.esq-esp .pel-btns .pel-sprint{right:auto;left:0}
.pel-root.zurda .pel-btns .pel-sprint,.pel-root.zurda.esq-esp .pel-btns .pel-hit{right:auto;left:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2)}
.pel-root.zurda .pel-btns .pel-btn.pel-cut{right:auto;left:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2)}
.pel-root.zurda .pel-btns .pel-dejada{right:auto;left:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2)}
/* (LA PALABRA DE LOS CUATRO BOTONES, IGUAL —22 dic 2026, noche; el autor: «Que la palabra del botón sea como las demás»—: GOLPE la llevaba a 20-24 px,
   CORTADA y DEJADA a 12-14 y ESPRINT a 12. Ahora las cuatro con la misma letra y el mismo tamaño, el que cabe en el botón pequeño; el botón de la
   esquina se distingue por su tamaño y su color, no por gritar más) */
.pel-root .pel-btns .pel-btn{font-size:var(--fs-sm)}
.pel-root .pel-sprint.on{background:color-mix(in srgb,var(--anillo) 62%,rgba(8,8,16,.42))}
/* (EL PULSO, SIN REPINTAR. 17 dic 2026, el autor: «justo antes de los golpeos se nota un poco de latencia y lentitud, no va fluido del todo».
   El pulso de GOLPE cuando llega la pelota —y el del ESPRINT al correr— era una sombra que crecía: el iPhone repintaba el botón en cada imagen
   justo en ese momento. Ahora es un aro aparte, pintado una vez, que crece y se apaga —transform y opacidad—: lo mueve la tarjeta gráfica sola.
   Se ve igual: el aro sale del borde del botón hacia fuera y se desvanece) */
.pel-root .pel-btn>.pel-pulso{position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:0;box-shadow:0 0 0 7px rgba(255,220,80,.7);will-change:transform,opacity}
.pel-root .pel-sprint>.pel-pulso{box-shadow:0 0 0 5px rgba(255,198,61,.75)}
.pel-root .pel-hit.ready>.pel-pulso{animation:pel-pulso .5s infinite alternate}
.pel-root .pel-sprint.on>.pel-pulso{animation:pel-pulso .45s infinite alternate}
@keyframes pel-pulso{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.2)}}
.pel-root .pel-sprint.no{opacity:.4}
@keyframes pel-pulse{from{box-shadow:0 0 0 0 rgba(255,220,80,.7)}to{box-shadow:0 0 0 14px rgba(255,220,80,0)}}
@keyframes pel-pulse-oro{from{box-shadow:0 0 0 0 rgba(255,198,61,.75)}to{box-shadow:0 0 0 10px rgba(255,198,61,0)}}
@media (prefers-reduced-motion:reduce){.pel-root .pel-hit.ready>.pel-pulso,.pel-root .pel-sprint.on>.pel-pulso{animation:none}}
/* LA CARGA, EN EL PROPIO BOTÓN (30 nov 2026; el autor: «no me refería a que hicieras un aro fuera del botón que se
   rellenara, sino que el propio botón fuera el que cogiera color y que cambiara el nombre del golpe por Max y ya está»).
   Sin aro por fuera y sin rótulo flotante: el botón se llena de su color de abajo arriba según la fuerza (--cp); a tope,
   entero de su color, con su resplandor, y su nombre pasa a «MAX» (charge()). Cansado, con el tope más bajo, en naranja */
.pel-root .pel-btn.charging::after,.pel-root .pel-btn.full::after,.pel-root .pel-btn.tope::after{display:none}
.pel-root .pel-btn .pel-pw{display:none!important}
/* (y sin repintar el botón en cada imagen —17 dic 2026, la misma queja—: el relleno es una pieza de su color que sube desde abajo —transform,
   la mueve la tarjeta gráfica—; antes era el fondo del botón con --cp, que el iPhone recalculaba y repintaba entero en cada imagen mientras
   se mantenía pulsado, justo antes de golpear. El mismo aspecto: abajo su color, arriba el fondo, con el borde suave) */
.pel-root .pel-btn{isolation:isolate}
.pel-root .pel-btn>.pel-llena{position:absolute;inset:0;z-index:-1;border-radius:50%;overflow:hidden;pointer-events:none;opacity:0}
.pel-root .pel-btn>.pel-llena>i{position:absolute;left:0;right:0;bottom:0;height:104%;background:linear-gradient(to top,var(--anillo) 96%,transparent);transform:translateY(96%);will-change:transform}
.pel-root .pel-btn.charging>.pel-llena{opacity:1}
.pel-root .pel-btn.charging.tope>.pel-llena>i{background:linear-gradient(to top,#ff9d3b 96%,transparent)}
.pel-root .pel-btn.charging{background:color-mix(in srgb,var(--anillo) 30%,rgba(8,8,16,.5))}
.pel-root .pel-btn.charging.tope{background:color-mix(in srgb,#ff9d3b 30%,rgba(8,8,16,.5))}
.pel-root .pel-btn.charging.full{background:var(--anillo);box-shadow:0 0 0 2px #fff,0 0 20px var(--anillo);animation:pel-full .25s infinite alternate}
.pel-root .pel-btn.full>span{letter-spacing:.06em}
@media (prefers-reduced-motion:reduce){.pel-root .pel-btn.charging.full{animation:none}}
/* EL MARCADOR, LARGO Y FINO, CON UN ARO POR PELOTARI (22 dic 2026; el autor: «estirar más el marcador y a cada jugador hacerle una
   circunferencia de llenado de energía y del golpeo. Hay que intentar que no sea muy grande, hacerlo quizá un poquito más pequeño todo para que
   estorbe lo menos posible en pantalla»). Antes, 264 px de ancho y 77 de alto: el nombre y, debajo, la barra de la energía y la de la ★. Ahora,
   una sola fila de 26 px y, en cada punta, la cara de cada uno en su aro, el del cansancio. La emoción del súper golpe (game.js SUPER), en una
   barrita fina justo debajo de tu nombre, con su ★ (el autor: «no sé si se podrá distinguir entre el cansancio y el golpe… uno puede ser la
   circunferencia, el cansancio, y luego justo abajo poner la barrita del golpeo. Todo muy minimalista, muy fino, bien cuadrado, centrado, con
   márgenes»). Llena, la barrita late y GOLPE pasa a «SÚPER»: de oro a su magenta, distinto de todos los botones (el ESPRINT
   es oro liso) y con el pulso en oro */
.pel-root{--psw:140px;--mh:26px;--aro:38px;--cw:32px;--kw:1;--pisa:10px;--mk:26px;--ll:18px}
.pel-side{background:none}.ps-cab{width:calc(var(--psw)*var(--kw));height:var(--mh);background:rgba(10,4,26,.92)}
.ps-cab>b{min-width:0;width:var(--cw);font-size:20px}
.ps-aros{position:relative;z-index:4;flex:none;display:flex;margin:calc((var(--mh) - var(--aro))/2) 0}.ps-aros[hidden]{display:none}
.pel-side[data-side=you] .ps-aros{margin-right:calc(var(--pisa)*-1)}.pel-side[data-side=rival] .ps-aros{margin-left:calc(var(--pisa)*-1);flex-direction:row-reverse}
.pel-side[data-side=you] .ps-aros:not([hidden])+.ps-cab{padding-left:var(--pisa)}.pel-side[data-side=rival] .ps-cab:has(+.ps-aros:not([hidden])){padding-right:var(--pisa)}
/* (EL SITIO DE LA MARCA, ENTRE LA CARA Y EL NOMBRE —29 dic 2026; el autor: «que el icono del fueguito, cuando se hacen varios tantos seguidos, y los nombres también estén
   bien encajados, que sea 100% responsive, que el icono tenga su espacio, su margen»—: la llama salía entre el nombre y los tantos, metida dos píxeles debajo de la cifra, y le
   quitaba el sitio al nombre, que encogía o se cortaba al llegar la racha; de pie y por parejas no salía. Ahora el punto de quien saca y la llama comparten una casilla propia, con el
   mismo aire a los dos lados y siempre reservada: nada se mueve cuando aparece. Quien lleva la racha es quien saca, así que su llama hace también de punto. Los nombres: nombres(),
   más abajo. Lo vigila tools/prueba-marcador.mjs) */
.ps-marca{flex:none;display:grid;place-items:center;width:var(--mk);height:100%}.ps-marca>i{grid-area:1/1}
.ps-racha{display:none;place-items:center;width:var(--ll);height:var(--ll);border-radius:50%;background:rgba(7,2,15,.62);color:#ffd166}.ps-racha svg{width:72%;height:72%;display:block}
.ps-racha.on{display:grid;animation:pelRachaM .45s cubic-bezier(.2,1.6,.4,1)}.ps-racha.on+.pel-serve{display:none}
.ps-cab{font-size:var(--fs-sm)}.ps-cab>span{padding:0;font-size:inherit;letter-spacing:.03em;text-overflow:clip}.pel-side[data-side=you] .ps-cab>span{padding-right:6px}.pel-side[data-side=rival] .ps-cab>span{padding-left:6px}
.ps-aros.dos .ps-aro+.ps-aro{margin-left:calc(var(--dos)*-1)}.pel-side[data-side=rival] .ps-aros.dos .ps-aro+.ps-aro{margin:0 calc(var(--dos)*-1) 0 0}
.ps-aro{position:relative;display:block;width:var(--aro);height:var(--aro);border-radius:50%;background:#0c051e;--ac:#3f37e8;box-shadow:0 2px 8px rgba(0,0,0,.35)}.pel-red .ps-aro{--ac:#e0147e}
.ps-aro>svg:first-child{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.pel-side[data-side=rival] .ps-aro>svg:first-child{transform:rotate(-90deg) scaleY(-1)}
.ps-aro circle{fill:none;stroke-width:3.4}.ps-aro .a-pi{stroke:rgba(255,255,255,.16)}
.ps-aro .a-en{stroke:#ffc94a;stroke-dasharray:101;stroke-dashoffset:0;transition:stroke-dashoffset .3s cubic-bezier(.22,1,.36,1),stroke .3s}
.ps-aro.mid .a-en{stroke:#ff8a3d}.ps-aro.low .a-en{stroke:#ff4d6d;animation:pel-sen .5s ease-in-out infinite alternate}@keyframes pel-sen{to{opacity:.3}}
.ps-cara{position:absolute;inset:14%;border-radius:50%;overflow:hidden;background:var(--ac)}
.pel-side .ps-cara img,.pel-side .ps-cara svg{position:absolute;left:50%;top:0;height:262%;width:auto;max-width:none;transform:translateX(-50%)}
/* (LA BARRA DEL SÚPER GOLPE, PEGADA A LA DEL NOMBRE —24 dic 2026; el autor: «La barra que se llena para generar el superpelotazo puede estar
   adherida a la barra del nombre. Así queda todo muchísimo más integrado y en bloque»—: flotaba 5 px por debajo, con su ★ delante y un margen a
   cada lado. Ahora es el borde de abajo de tu nombre: sin hueco, del principio de la barra a la casilla de los tantos, con su mismo fondo, y se
   llena en rosa de izquierda a derecha (en oro si tu nombre es el rosa). Sin ★: llena, late y GOLPE pasa a «SÚPER». Con ella, tu lado del marcador mide lo mismo que los
   botones de arriba. Lo vigila prueba-botones) */
.pel-side{position:relative}.pel-root{--emo:6px}
.ps-emo{position:absolute;left:calc(100% - var(--psw)*var(--kw));right:var(--cw);top:100%;height:var(--emo);overflow:hidden;background:rgba(10,4,26,.92);transition:opacity .2s}.ps-emo[hidden]{display:none}
.pel-root.calling .ps-emo{opacity:0}
.ps-emo>i{position:absolute;inset:0 0 1px}
.ps-emo{--ef:#ff3fb4;--el:#ffd25a}.pel-red .ps-emo{--ef:#ffd25a;--el:#fff}   /* (rosa bajo el nombre azul; bajo el nombre rosa, en oro: que no se funda con él) */
.ps-emo u{position:absolute;inset:0;background:var(--ef);transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.22,1,.36,1)}
.ps-emo.sube>i::after{content:'';position:absolute;inset:0;background:#fff;opacity:0;animation:ps-brilla .5s ease-out}@keyframes ps-brilla{0%{opacity:.75}100%{opacity:0}}
.ps-emo.llena u{animation:ps-llena .6s ease-in-out infinite alternate}@keyframes ps-llena{from{background:var(--ef)}to{background:var(--el)}}
body.alto-contraste .ps-emo{background:#160736}
.pel-tanto>b{font-size:20px}.pel-tanto{inset:0 calc(var(--aro)/2)}   /* (la franja del tanto, de aro a aro: sus esquinas asomaban por detrás) */
/* (a cuántos tantos: una pestañita colgada del centro, solo entre tanto y tanto —en el peloteo se quita—) */
.pel-root .pel-mid{right:auto;left:50%;top:100%;height:17px;min-width:calc(var(--cw)*2);padding:0 6px;border-radius:0 0 6px 6px;background:#0c051e;box-shadow:none;font-size:11px;letter-spacing:.03em;transform:translateX(-50%);transition:opacity .2s}
.pel-root:is(.peloteo,.calling,.repe) .pel-mid{opacity:0}
.pel-autor{top:calc(100% + 12px)}
/* (de pie, el botón de pedir descanso alargado con su mensaje pisaba el rótulo de quien ha hecho el tanto: mientras dura, el rótulo, debajo) */
@media (orientation:portrait){.pel-autor{transition:margin-top .25s,visibility 0s .22s}.pel-autor.on{transition:margin-top .25s}.pel-root.avisa .pel-autor{margin-top:32px}}
/* (EL MARCADOR DE LOS EJERCICIOS —28 dic 2026; el autor, entrenando: «no sale la imagen del pelotari en la circunferencia, el texto se sobresale»—. Era el de un partido con otros
   textos: en el lado del rival, su cara, su rosa y su punto de saque alrededor de «PELOTA» y de un «3/10» que no cabía en la casilla de una cifra; y debajo, «Dejadas · pelota 3 de 10»,
   lo mismo otra vez. Ahora, a la izquierda, tú y lo que llevas, con el nombre del ejercicio colgado de esa cifra; a la derecha, en morado liso, «PELOTA» y «3/10» —o «VIDAS» y
   «3»—, en una casilla que crece con lo que lleva) */
.pel-root.reto .ps-marca,.pel-root.reto .pel-side[data-side=rival] .ps-aros{display:none}
.pel-root.reto .pel-side[data-side=rival] .ps-cab{width:auto;padding:0;background:#2a1262}
.pel-root.reto .pel-side[data-side=rival] .ps-cab>span{order:-1;flex:none;padding:0 11px}
.pel-root.reto .pel-side[data-side=rival] .ps-cab>b{width:auto;min-width:var(--cw);padding:0 11px;box-shadow:none;white-space:nowrap}
.pel-root.reto .pel-mid{left:calc(var(--aro) - var(--pisa) + var(--psw)*var(--kw) - var(--cw)/2);min-width:calc(var(--cw) + 26px)}
.pel-score:has(.ps-aros.dos){--psw:136px;--aro:34px;--dos:12px}   /* (por parejas, dos aros por lado, un poco más pequeños y más juntos: el sitio, para los nombres) */
/* (POR PAREJAS, UN NOMBRE ENCIMA DEL OTRO —28 dic 2026—: seguidos, «Maialen · Jokin» no cabía entre las dos caras y los tantos y acababa en puntos suspensivos; en dos líneas,
   como en los marcadores de dobles, caben los dos enteros y con la letra más grande) */
.ps-cab>span.dos{display:grid;align-content:center;gap:1px;line-height:1}.ps-cab>span>em{font-style:normal;line-height:1.02;white-space:nowrap}
@media (min-width:1240px){.pel-root{--psw:182px;--mh:30px;--aro:44px;--cw:38px;--mk:28px;--ll:20px}.pel-score:has(.ps-aros.dos){--psw:164px;--aro:40px}.ps-cab{font-size:16px}.ps-cab>b,.pel-tanto>b{font-size:23px}}
/* (de pie, cada lado mide la mitad de lo que deja libre el botón del menú; --lado, lo que asoman sus caras. Las piezas, a la medida del móvil, del más estrecho al más ancho) */
@media (max-width:560px){.pel-root{--w1:calc(1vw/var(--z,1));--aro:clamp(30px,calc(var(--w1)*9.3),36px);--cw:clamp(25px,calc(var(--w1)*7.2),28px);--mk:clamp(18px,calc(var(--w1)*5.6),22px);--ll:clamp(14px,calc(var(--w1)*4.2),16px);--lado:calc(var(--aro) - var(--pisa));--psw:clamp(84px,calc((var(--w1)*100 - 84px)/2 - var(--lado)),140px)}
.pel-score:has(.ps-aros.dos){--aro:clamp(24px,calc(var(--w1)*7.2),28px);--dos:10px;--lado:calc(var(--aro)*2 - var(--dos) - var(--pisa));--psw:clamp(84px,calc((var(--w1)*100 - 84px)/2 - var(--lado)),140px)}
.pel-root .pel-mid{display:grid}.pel-side[data-side=you] .ps-cab>span{padding-right:4px}.pel-side[data-side=rival] .ps-cab>span{padding-left:4px}
  .pel-golpe>*{padding:0 9px}.pel-golpe i{font-size:17px}
  html:root body .pel-root:not(.final,.sale) .pel-call.d{top:calc(env(safe-area-inset-top,0px) + 132px)}   /* (el aviso grande, debajo de los tres botones: los tapaba. 28 dic 2026) */
  .pel-root .pel-tip{left:calc(50% + 32px);max-width:calc(calc(100vw / var(--z, 1)) - 100px);font-size:var(--fs-sm)}}   /* (el consejo, al lado de la columna de botones y no debajo) */
.pel-root .pel-btn.pel-hit.super{background:linear-gradient(135deg,#ffd25a 0%,#ff9a3c 42%,#ff3fb4 100%)}
.pel-root .pel-hit.super .pel-hl{text-shadow:0 1px 3px rgba(60,10,40,.85)}
.pel-root .pel-hit.super>.pel-pulso{box-shadow:0 0 0 7px rgba(255,210,90,.8);animation:pel-pulso .6s infinite alternate}
@media (prefers-reduced-motion:reduce){.ps-emo.llena u,.ps-emo.sube>i::after,.ps-aro.low .a-en{animation:none}.pel-root .pel-hit.super>.pel-pulso{animation:none;opacity:1;transform:none}}
.pel-root .pel-call{--sk:0deg;padding-left:34px}
.pel-root .pel-call::before{background:rgba(10,4,26,.94);box-shadow:none}
.pel-root .pel-call::after{left:0;width:10px;box-shadow:none}
.pel-root .pel-rep-b{height:32px;gap:8px;padding:0 0 0 10px;border:0;border-radius:0;background:#e0147e;box-shadow:none}
.pel-root .pel-rep-b i{background:#fff;box-shadow:none}
.pel-root .pel-rep-b b{padding-right:12px;font-style:italic}
.pel-root .pel-rep-b .pv{align-self:stretch;align-items:center;margin-left:-8px;padding:0 10px;border-radius:0;background:#0c051e;color:#fff}
.pel-root .pel-rep-b .pv{display:flex}.pel-root .pel-rep.slow .sl{display:flex;align-items:center}
.pel-root .pel-rep-p .sl{padding:0 10px;border-radius:0;background:#ffd36a;color:#1a0b33}
.pel-root .pel-rep.hl .pel-rep-b{background:#ffd36a;color:#1a0b33}.pel-root .pel-rep.hl .pel-rep-b i{background:#1a0b33;box-shadow:none}
.pel-root .pel-rep small,.pel-root .pel-hl-que{border-radius:0;background:rgba(10,4,26,.86)}
/* (tu pelotari, señalado: una ficha pequeña con tu nombre y una punta hacia abajo, encima de su cabeza) */
.pel-sobre{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;pointer-events:none;visibility:hidden;will-change:transform;--tc:#3f37e8}
.pel-sobre.rojo{--tc:#e0147e}.pel-sobre.on{visibility:visible}
.pel-sobre b{padding:3px 7px 2px;background:var(--tc);color:#fff;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.pel-sobre i{width:0;height:0;border:6px solid transparent;border-top:7px solid var(--tc);border-bottom:0}
.pel-sobre.solo b{display:none}.pel-sobre.solo i{border-width:8px;border-top-width:10px;border-bottom:0;filter:drop-shadow(0 1px 1px rgba(8,2,24,.6))}   /* (por parejas, jugando: solo la punta) */
.pel-root:is(.repe,.paneled,.final) .pel-sobre{visibility:hidden}
/* LOS RÓTULOS DEL PARTIDO, COMO EL MENÚ NUEVO (29 de noviembre de 2026; el autor, con la captura de «¡Salen los
   pelotaris!»: «estos rótulos y todos los demás de este estilo hay que hacerlos mejor con la misma identidad visual del
   FIFA»). El título, en una franja inclinada de color (rosa; del color de quien gana el tanto; oro el final), en una sola
   línea y con un brillo que la cruza al entrar; debajo, una placa oscura de borde fino con la luz que lo recorre, y dentro
   lo que acompaña: los dos pelotaris en sus bloques de color con el VS en medio (la salida a la cancha), la línea pequeña,
   lo que cantó el juez o la racha. En la salida, abajo a la izquierda, como los rótulos de la tele; los demás, arriba en
   el centro. Antes: una placa oscura grande con el título en dos líneas y mucho hueco. Solo transform y opacity, salvo el
   brillo y la luz del borde, que duran lo que el rótulo */
@property --pc-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes pc-gira{to{--pc-a:360deg}}
@keyframes pc-brillo{from{background-position:160% 0}to{background-position:-60% 0}}
html:root body .pel-root .pel-call.d{padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;clip-path:none!important;width:max-content;max-width:min(calc(94vw / var(--z, 1)),640px);display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left}
.pel-root .pel-call.d{--pc:#ff2bd6;--pct:#fff}
.pel-root .pel-call.d::before,.pel-root .pel-call.d::after,.pel-root .pel-call.d h3::after{display:none!important}
.pel-root .pel-call.d>*{opacity:1;transform:none;transition:none}
html:root body:not(#sc#sc) .pel-root .pel-call.d h3{position:relative;margin:0 0 0 8px!important;padding:9px 24px 7px 18px!important;font:italic 400 clamp(22px,5.8vh,36px)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.01em;text-transform:uppercase;white-space:nowrap;color:var(--pct);text-shadow:0 2px 0 rgba(7,2,15,.3);overflow:visible;isolation:isolate;opacity:0;transform:translateX(-18px);transition:opacity .12s,transform .12s}
.pel-root .pel-call.d.on h3{opacity:1!important;transform:none!important;transition:opacity .2s .08s,transform .4s .08s cubic-bezier(.16,1,.3,1)!important}
.pel-root .pel-call.d h3::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.5) 48%,transparent 62%) no-repeat,var(--pc);background-size:260% 100%,auto;background-position:160% 0,0 0;box-shadow:0 10px 26px rgba(0,0,0,.4);transform:skewX(-14deg) scaleX(0);transform-origin:left;transition:transform .2s cubic-bezier(.7,0,.84,0)}
.pel-root .pel-call.d.on h3::before{transform:skewX(-14deg) scaleX(1);transition:transform .34s cubic-bezier(.16,1,.3,1);animation:pc-brillo .8s .32s cubic-bezier(.4,0,.2,1) both}
.pel-root .pel-call:not(.d) .pc-placa{display:contents}
.pel-root .pel-call:not(.d) .pc-vs{display:none}
.pel-root .pel-call.d .pc-placa{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:100%;padding:10px 16px 11px;background:rgba(10,4,26,.93);border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,.38);opacity:0;transform:translateY(-8px);transition:opacity .14s,transform .14s}
.pel-root .pel-call.d.on .pc-placa{opacity:1;transform:none;transition:opacity .24s .2s,transform .42s .2s cubic-bezier(.16,1,.3,1)}
.pel-root .pel-call.d.solo .pc-placa{display:none}
html:root body .pel-root .pel-call.d p{margin:0!important;font:800 clamp(13px,3.6vh,16px)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#efe8ff;white-space:normal;text-box:none}
html:root body .pel-root .pel-call.d.largo p{font:600 clamp(13px,3.6vh,15px)/1.35 var(--f-body,'MZ Texto'),sans-serif;letter-spacing:0;text-transform:none;max-width:52ch}
html:root body .pel-root .pel-call.d .pel-kantari{margin:0!important;font:italic 800 clamp(14px,3.8vh,17px)/1.15 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;color:#ffd36a;text-box:none}
.pel-root .pc-vs{display:flex;align-items:stretch;max-width:100%}
.pel-root .pc-vs[hidden]{display:none}
.pel-root .pc-eq{display:flex;align-items:baseline;gap:8px;min-width:0;padding:7px 12px 6px;color:#fff}
.pel-root .pc-eq.azul{background:#3f37e8}.pel-root .pc-eq.rojo{background:#e0147e}
.pel-root .pc-eq b{font:800 clamp(15px,4.2vh,19px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-root .pc-eq small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.82);white-space:nowrap}
.pel-root .pc-vs>i{display:grid;place-items:center;padding:0 10px;background:#0c051e;color:#ffd36a;font:italic 400 clamp(15px,4.2vh,19px)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif)}
.pel-root .pel-call.d.c-azul{--pc:#3f37e8}.pel-root .pel-call.d.c-rojo{--pc:#e0147e}
.pel-root .pel-call.d .pel-racha{align-self:flex-start;transform:skewX(-12deg)!important}
/* (la salida a la cancha: abajo a la izquierda, como el rótulo de la tele cuando salen los jugadores; los mandos aún no
   están) */
html:root body .pel-root.sale .pel-call.d{top:auto!important;left:calc(env(safe-area-inset-left,0px) + 32px);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);transform:none!important}
/* (los comentarios: la placa oscura de borde fino y, en vez del círculo, la etiqueta inclinada de quien habla) */
html:root body .pel-root .pel-com{border:0;border-radius:6px;background:rgba(10,4,26,.92);padding:8px 14px 8px 12px}
.pel-root .pel-com .pc-q{width:auto;min-width:28px;height:24px;padding:0 8px;border-radius:0;transform:skewX(-14deg);font-style:italic}
@media (prefers-reduced-motion:reduce){.pel-root .pel-call h3::before,.pel-root .pc-placa::before{animation:none}.pel-root .pel-call h3,.pel-root .pc-placa{transition:opacity .2s!important;transform:none!important}}
/* (menús) */
.pel-root .pel-card h2{font-style:italic;font-size:clamp(22px,5.4vh,40px);padding-left:12px;box-shadow:inset 5px 0 0 #e0147e;text-shadow:none}
.pel-root .pel-card :is(.pel-levels,.pel-mseg,.pel-mod,.pel-dur,.pel-balls) button{position:relative}
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pel-switch,.pr-op){background:#3f37e8!important;border-color:transparent!important;box-shadow:inset 0 0 0 2px #fff!important;color:#fff}
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pel-switch,.pr-op)::after{content:'';position:absolute;top:0;right:0;width:16px;height:16px;border-radius:0 inherit 0 6px;
  background:#ffd36a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231a0b33' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/11px no-repeat}
:root .pel-root .pel-otabs button[aria-selected=true]{background:none!important;border-color:transparent!important;outline:0!important;color:#fff;border-radius:0!important;box-shadow:inset 0 -4px 0 #e0147e!important}
.pel-root .pel-otabs .pel-back{flex:0 0 44px;width:44px;height:44px;min-height:44px;padding:0;justify-content:center;border-radius:50%!important;background:#fff!important;color:#12052a;font-size:0;letter-spacing:0;gap:0;box-shadow:none!important}
.pel-root .pel-otabs .pel-back::before{width:10px;height:10px;border-width:0 0 3px 3px;margin-left:4px}
.pel-root .pz-cab{background:#0c051e;border-bottom:0;box-shadow:inset 0 -4px 0 #e0147e}
.pel-root .pz-tit{font-style:italic;font-size:clamp(22px,5vh,34px)}
/* (cerrar: redondo, con su anillo blanco, como los botones de acción; el fondo se lo pone ui/neon.css) */
:root body .pel-root .pz-x{color:#fff!important;box-shadow:inset 0 0 0 2px #fff!important}
:root .pel-root .pel-rep-b{border-radius:0!important;box-shadow:none!important}
.pel-root.repe :is(.pel-autor,.pel-tanto){visibility:hidden}
.pel-hlts{border-radius:0;background:none;box-shadow:none;isolation:isolate}
.pel-hlts::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,rgba(12,5,30,.9),rgba(36,13,78,.88));border-left:8px solid #ffd36a;box-shadow:0 18px 44px rgba(4,1,12,.45);transform:skewX(-12deg)}
.pel-com{border-radius:0}
@media (prefers-reduced-motion:reduce){.pel-call::before,.pel-call::after,.pel-call>*{transition:none!important}.pel-call.on h3::after{animation:none}}
@media (orientation:portrait){.pel-com{left:16px;right:16px;width:auto;max-width:none;transform:translateY(8px);bottom:calc(env(safe-area-inset-bottom,0px) + 230px)}.pel-com.on{transform:none}.pel-com.d{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 134px)}}
.pel-root.paneled .pel-com{visibility:hidden}
/* ACCESIBILIDAD (util/accesible.js). Textos grandes: un 20 % más. Y ALTO CONTRASTE, EL MISMO DISEÑO —28 dic 2026; el autor, que juega con él puesto, con dos
   capturas del entrenamiento: «los rótulos se sobresalen… se mezclan viejos diseños y nuevos diseños. Está fatal»—: aquí seguía, de cuando todos los avisos eran
   cajas, un marco lila de 2 px en cada uno; al pasar a franjas inclinadas y letras sueltas, el marco se quedó recto detrás, con el texto saliéndose, y los
   botones, con un aro blanco. Ahora las formas, los colores y las medidas son los de siempre, y lo único que cambia es que los fondos dejan de transparentarse, un
   tono más hondos, y que la letra que iba en lila o en rosa va en blanco. Ni un marco ni un aro: lo vigila tools/prueba-rotulos.mjs, con y sin él */
body.textos-grandes .pel-root{--fs-xs:15px;--fs-sm:17px;--fs-md:19px;--fs-lg:24px;--fs-xl:28px;--fs-2xl:36px;--fs-3xl:44px;--fs-4xl:52px;--fs-hero:clamp(36px,7vw,56px)}
body.textos-grandes .pel-root :is(.pel-est,.pel-xp) li b{font-size:13px}@media (min-width:561px){body.textos-grandes .pel-root{--kw:1.12}}
body.alto-contraste .pel-side :is(span,b){color:#fff;text-shadow:0 1px 0 #000}
body.alto-contraste .pel-root .pel-tip{background:#1d0a45;border-color:transparent;color:#fff}
body.alto-contraste .pel-root .pel-q b{filter:drop-shadow(0 3px 0 #07020f) drop-shadow(0 0 7px rgba(7,2,15,.95))}body.alto-contraste .pel-root .pel-q small{background:#07020f}
body.alto-contraste .pel-root .pel-call :is(p,.pel-kantari){color:#fff!important}
body.alto-contraste .pel-card{background:linear-gradient(170deg,#2b0c60 0%,#0f0326 80%)}body.alto-contraste .pel-card :is(p,li,small,.pel-sub,dt,dd){color:#fff!important}
body.alto-contraste .pel-card :is(.pel-est,.pel-xp,.pel-clave,.pel-mapa,.pel-fact,.pel-ctrl){background:#24104f}
body.alto-contraste .pel-go.alt,body.alto-contraste .pel-levels button,body.alto-contraste .pel-chip{background:#2a1262;color:#fff}
body.alto-contraste .pel-root .pel-btn:where(:not(.on)){background:color-mix(in srgb,var(--anillo) 44%,rgba(8,8,16,.88))}
.pel-mapa span{display:flex;gap:10px}.pel-mapa i{font-style:normal}.pel-mapa i.rojo{color:#ff9cc8}.pel-mapa i.azul{color:#b9b1ff}
.pel-est{margin:4px 0 12px;padding:12px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-est-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.pel-est-top b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.pel-est span{display:flex;gap:10px;min-width:0}.pel-est i{font-style:normal}.pel-est i.rojo{color:#ff9cc8}.pel-est i.azul{color:#b9b1ff}
.pel-est-top i{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;max-width:11ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pel-est ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 8px;columns:auto}
.pel-est li{display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:end;gap:4px;margin:0;padding:0}
.pel-est li b{font:800 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#cbbcf0;text-align:center}
.pel-est li span{font:400 var(--fs-md)/1 var(--f-display,'MZ Display'),sans-serif;gap:12px}
.pel-est p{margin:8px 0 0;font:700 var(--fs-xs)/1.3 var(--f-cond,'MZ Cond'),sans-serif;color:#e7defa;text-align:center}
@media (max-width:440px){.pel-est ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pel-xp{margin:4px 0 12px;padding:12px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-xp.sube{border-color:#ffd36a;box-shadow:0 0 18px rgba(255,211,106,.25)}
.pel-xp-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.pel-xp-top b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.pel-xp.sube .pel-xp-top b{color:#ffd36a}.pel-xp-top span{font:800 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#ffb1e3;white-space:nowrap}
.pel-xp-bar{display:block;height:8px;margin:10px 0 0;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}.pel-xp-bar u{display:block;height:100%;border-radius:inherit;background:var(--cta,#c21cff);animation:pel-xpin 1s cubic-bezier(.2,.9,.3,1) both}
@keyframes pel-xpin{from{width:0}}
.pel-xp ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,max-content);justify-content:space-between;gap:8px 12px}
.pel-xp li{display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:end;gap:4px;padding:0}
.pel-xp li b{font:800 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#cbbcf0}
.pel-xp li span{font:400 var(--fs-md)/1 var(--f-display,'MZ Display'),sans-serif;color:#7dffa8}.pel-xp li small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#e7defa}
/* (en el móvil tumbado, todo a la vista y con aire: 12 px entre bloques y 10-14 px dentro de cada uno, sin casillas dentro
   de las casillas; el mapa de golpes con su título a la izquierda, para que la cancha use el ancho y no quede diminuta, y
   los botones a 44 px de alto, con 12 px por encima. Antes iba todo a 6-8 px, el resultado ocupaba una fila para él solo
   y el panel se desplazaba 11 px, lo justo para que el mapa pareciera cortado) */
@media (orientation:landscape) and (max-height:520px){
.pel-marca b{font-size:var(--fs-xl)}
  .pel-fin{column-gap:16px;align-items:stretch}.pel-fin>div{display:flex;flex-direction:column}.pel-fin>div>:last-child{flex:1 1 auto}.pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin:0 0 12px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}
  .pel-fin .pel-big{font-size:var(--fs-2xl)}.pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:10px 14px}
  .pel-fin :is(.pel-est-top,.pel-xp-top) b{font-size:var(--fs-md);line-height:1.05}.pel-xp-bar{margin-top:8px}.pel-est ul{margin-top:12px}
  .pel-mapa{display:grid;grid-template-columns:minmax(0,7.5em) minmax(0,1fr);align-items:center;column-gap:12px}
  .pel-mapa .pel-est-top{flex-direction:column;align-items:flex-start;gap:6px}.pel-mapa svg{margin:0;max-height:80px}
}
/* (y en los más bajos, como el iPhone SE tumbado, sin el pie de las estadísticas, que el tanto más largo ya lo cuenta el
   momento clave, ni el total de cada cualidad bajo lo que ha subido) */
@media (orientation:landscape) and (max-height:400px){.pel-fin :is(.pel-est p,.pel-xp li small){display:none}}
/* (y en los de 375 px, el SE y el mini, 10 px entre bloques y un poco menos de relleno, para que siga cabiendo entero) */
@media (orientation:landscape) and (max-height:380px){
  .pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:8px 12px}.pel-est ul{margin-top:12px;row-gap:8px}.pel-mapa svg{max-height:60px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}}
/* (y con la barra de Safari, el móvil tumbado se queda en 320-360 px de alto: todo más junto, para que el mapa de golpes
   no quede debajo de los botones. Antes, ahí había que desplazar el panel para verlo entero y parecía cortado) */
@media (orientation:landscape) and (max-height:360px){
  .pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin-bottom:8px}.pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:6px 12px}
  .pel-clave p{line-height:1.25}.pel-est ul{margin-top:6px;row-gap:4px}.pel-est li{gap:2px}.pel-xp-bar{margin-top:6px}.pel-xp ul{margin-top:6px}
  .pel-mapa svg{max-height:46px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}
}
/* el marcador, solo, arriba a la derecha: su fondo, el filete fucsia de arriba, las esquinas de 8 px y la sombra son de
   .pel-top (ui/neon.css le pone las esquinas al marcador con !important; aquí no lleva fondo ni borde propios) */
.pel-top{gap:0;align-items:stretch;border-radius:8px;overflow:hidden;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35)}
.pel-top .pel-score{background:transparent;border:0;border-radius:0;box-shadow:none;opacity:1}
/* los botones del partido, sueltos arriba a la izquierda (12 de noviembre de 2026, lo pidió el autor: «mucho más rápido»):
   la pausa, el descanso, con los que te quedan en su badge, y la pelota, con su desplegable del cestaño. Redondos, de 48 px,
   con el aro y el velo de los de golpe. Del 11 al 12 de noviembre la pausa fue el último tramo del marcador, con el
   descanso y la pelota dentro de la ventana de pausa: había que parar el partido para pedir un descanso. En la repetición y
   con un panel delante no se ven (la repetición pone su rótulo en esa esquina); con la cámara de la pelota en casa, van a la
   derecha de su imagen */
.pel-rapidos{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));z-index:4;display:flex;align-items:flex-start;gap:10px;pointer-events:none}
@media (min-aspect-ratio:1/1){.pel-root.con-camara:has(>.pcam:not(.mini,.oculta,.cal,.sin)) .pel-rapidos{left:calc(env(safe-area-inset-left,0px) + 14px + clamp(150px,22vw,300px) + 12px)}}   /* (solo mientras tu imagen está ahí: en cuanto te mide baja a la esquina, y los botones se quedaban corridos; de pie, encima del marcador. 28 dic 2026) */
.pel-rapidos>*{pointer-events:auto}
.pel-root:is(.paneled,.repe) .pel-rapidos{visibility:hidden}
.pel-menu,.pr-bola{position:relative;flex:none}
/* (CON LA MISMA CARA QUE LOS DE GOLPE —22 dic 2026; el autor: «el botón de pausa, el de descanso y el de elección de pelota, siento que no está
   acorde con la identidad visual»—: eran discos casi negros con un borde gris. Ahora, el velo de su color y el aro fino, en lila porque no son del
   juego; el descanso, en oro al pedirlo) */
.pr-b{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:calc(var(--mh,26px) + 8px);height:var(--mh,26px);padding:0 9px;border:0;border-radius:0;background:#0c051e;color:#fff;font:700 13px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;cursor:pointer;transition:background .18s,color .18s}
.pr-b[hidden]{display:none}   /* (sin esto, el «display» de arriba le gana al atributo y el reloj no se iba nunca) */
/* (EN LA LÍNEA DEL MARCADOR —24 dic 2026; el autor: «no me gusta nada, es extremadamente grande, no sigue nada la línea ni la identidad visual de
   los marcadores, del marcador contador»—: eran tres fichas sueltas de 46 px, redondeadas y con aro, al lado de un marcador que es una barra lisa de
   26. Ahora son una sola barra, de la altura del marcador y a su misma altura en la pantalla, hecha de casillas como las de los tantos: el mismo
   fondo, la misma raya fina entre casilla y casilla, las esquinas de 6 px solo en los extremos, la letra de los nombres y el número en la cursiva
   de los tantos. El dedo sigue teniendo 46 px de alto: el sitio que se toca es más grande que el dibujo) */
/* (LA SOMBRA DE LA BARRA, SIN «filter». 24 dic 2026: con filter:drop-shadow en .pel-rapidos, la hoja de la pausa —que es position:fixed y cuelga de aquí
   dentro— dejaba de medirse con la pantalla y se medía con la barra: 196×30 px, invisible, y la pausa no se podía ni ver ni cerrar. Un filtro, una
   transformación o un «contain» en un antepasado encierran lo fijo que lleva dentro. La sombra va en un ::before, detrás de las casillas.
   Lo vigilan prueba-botones y prueba-verde: con la pausa abierta, su hoja ocupa la pantalla) */
.pel-rapidos{gap:0}.pel-rapidos::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.3);pointer-events:none}
@media (max-aspect-ratio:1/1){.pel-rapidos::before{display:none}}
.pel-menu .pm-btn{border-radius:6px 0 0 6px}
.pel-menu:not(:has(~ .pr-desc:not([hidden]),~ .pr-bola:not([hidden]))) .pm-btn{border-radius:6px}
.pr-desc:not(:has(~ .pr-bola:not([hidden]))),.pr-bbtn{border-radius:0 6px 6px 0}
/* (EL RELOJ Y LA PELOTA ENTRAN CUANDO HACEN FALTA —23 dic 2026; el autor: «Menú, pelota y reloj… la pelota solo quiero que salga cuando vamos a
   sacar, que podamos elegir, que aparezca y ya está»—: el menú está siempre; el reloj, entre tanto y tanto si te queda algún descanso; la pelota,
   solo antes de sacar tú, con el nombre de la que llevas. Entran desde la izquierda en un tercio de segundo) */
.pr-desc,.pr-bola{animation:pr-entra .28s cubic-bezier(.22,1,.36,1) backwards}@keyframes pr-entra{from{opacity:0;transform:translateX(-8px)}}
@media (prefers-reduced-motion:reduce){.pr-desc,.pr-bola{animation:none}}
.pr-b svg.pr-fl{width:9px;height:9px;opacity:.8}
.pr-b::after{content:'';position:absolute;inset:-10px 0}.pel-menu .pm-btn::after{left:-10px}   /* (el dedo tiene más sitio que el dibujo: 46 px de alto) */
.pr-b:hover,.pr-b:focus-visible{background:#22114f}.pr-b:focus-visible{outline:2px solid #fff;outline-offset:2px;z-index:1}.pr-b:active{background:#2f1a68}
.pr-b img,.pr-b svg{flex:none;width:15px;height:15px;display:block;pointer-events:none}
.pr-b:disabled{opacity:.45;cursor:default}
.pr-n{font:400 17px/1 var(--pel-display,var(--f-display,'MZ Display')),sans-serif;font-style:italic;letter-spacing:0;color:#ffd36a;pointer-events:none}.pr-n:empty{display:none}
@media (min-width:1240px){.pr-b{font-size:15px;padding:0 11px;gap:7px}.pr-b img,.pr-b svg{width:17px;height:17px}.pr-b svg.pr-fl{width:10px;height:10px}.pr-n{font-size:20px}}
/* (LO QUE HA HECHO EL BOTÓN DEL DESCANSO, EN EL MISMO BOTÓN —29 dic 2026; el autor: «No me gusta el bloque de pedir descanso»—: era un rectángulo oscuro con el título
   en amarillo, suelto debajo de los botones, y en el azul solo quedaba una marca, ✓. Ahora el propio botón dice «Pedido» y, unos segundos, se alarga con cuándo llega
   —«con tu próximo tanto»— y se vuelve a recoger; si lo quitas, «Quitado». Una sola cosa, de un solo color. El autor, 19 dic 2026: «el botón de los descansos no
   funcionaba»: el pedido esperaba en silencio —artículo 36 del reglamento— y parecía que no hacía nada) */
.pr-ped,.pr-aviso{pointer-events:none}.pr-ped:empty{display:none}.pr-ped{margin-left:5px}
.pr-aviso{display:block;max-width:0;overflow:hidden;opacity:0;transition:max-width .34s cubic-bezier(.22,1,.36,1),opacity .2s}
.pr-aviso.on{max-width:min(300px,46vw);opacity:1}
.pr-aviso small{display:block;padding-left:7px;font:600 13px/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:0;text-transform:none;white-space:nowrap}
@media (min-width:1240px){.pr-aviso small{font-size:15px}}
@media (prefers-reduced-motion:reduce){.pr-aviso{transition:none}}
/* (en el móvil, y con los textos grandes, mientras el botón dice cuándo llega el descanso la pelota se queda en su dibujo: con el nombre —«Pesada»— llegaba a pisar
   el marcador, que con la racha del rival es más ancho; y en los móviles pequeños, «Pedido» vuelve cuando se ha leído el aviso) */
body.textos-grandes .pel-root.avisa .pr-bnom{display:none}@media (max-width:1000px){.pel-root.avisa .pr-bnom{display:none}}@media (max-width:740px) and (orientation:landscape){.pel-root.avisa .pr-ped{display:none}}
/* (con el móvil de pie los botones van en columna, debajo del marcador: mientras se lee el aviso, sin el «a 7 tantos» que le quedaba debajo; y con el rótulo del tanto puesto, el botón se recoge a su dibujo) */
@media (orientation:portrait){.pel-root.avisa .pel-mid{opacity:0}.pel-root.calling :is(.pr-ped,.pr-aviso){display:none}}
.pr-bola.on .pr-bbtn .pr-fl{transform:rotate(180deg)}
/* (UN POCO MÁS GRANDES Y CON COLOR —24 dic 2026, tarde; el autor: «El menú y el descanso y la adición de pelotas puede ser un poquito más grande y
   darle color. Todo en negro no queda muy bien»—: 6 px más altas que el marcador, lo que mide tu nombre con la barra del súper golpe debajo.
   Y CADA UNO DEL SUYO —28 dic 2026; el autor, con su captura: «el menú no sigue mucho la identidad visual del otro marcador. Tiene líneas muy gruesas y debería
   diferenciarse de color tanto el menú como la pelota como los descansos»—. El menú y el descanso iban los dos en violeta, con degradado, y una raya blanca entre
   casilla y casilla —con Alto contraste, un marco entero—. Ahora son del mismo dibujo que el marcador: casillas lisas, sin una sola raya, cada una de su color —el menú,
   violeta; los descansos, azul claro; la pelota, rosa—. Al señalarlo o abrirlo, su mismo color, más claro; pedido, el azul encendido con la letra oscura. Con Alto contraste, iguales. La letra blanca pasa de 4,5:1 en los tres. Lo vigila prueba-botones.
   Y EL RELOJ CON SU NÚMERO, UNA SOLA COSA —28 dic 2026; el autor: «el icono del reloj y la numeración de tiempos debería ir juntos. Es un mismo bloque, pertenece a lo
   mismo»—: el número iba en una casilla negra aparte, como la de los tantos, y parecían dos botones. Ahora, los dos sobre el mismo azul y pegados, y al pedirlo los dos
   cambian a la vez) */
.pr-b{--bc:#6d2be0;--bl:#8145ea;height:calc(var(--mh,26px) + var(--emo,6px));min-width:calc(var(--mh,26px) + 16px);padding:0 11px;gap:7px;font-size:14px;background:var(--bc)}.pr-desc{--bc:#0b73b4;--bl:#1d7fbd}.pr-bbtn{--bc:#d4147a;--bl:#df1c82}
.pr-b img,.pr-b svg{width:18px;height:18px}.pr-b svg.pr-fl{width:10px;height:10px;opacity:.9}
.pr-b:hover,.pr-b:focus-visible,.pr-b:active,.pel-menu.on .pm-btn,.pr-bola.on .pr-bbtn{background:var(--bl)}   /* (el color, escrito: con color-mix, en un iPhone de antes de 2023 el botón abierto se quedaba sin fondo) */
.pr-desc{gap:2px}.pr-n{color:inherit;font-size:20px}
.pr-desc.pedido{--bc:#58c4ff;--bl:#83d3ff;color:#0c051e}.pr-desc.pedido svg{stroke:#0c051e}.pr-desc.pedido svg circle{fill:#0c051e}.pr-desc.pedido svg path:last-child{stroke:#58c4ff}
@media (min-width:1240px){.pr-b{font-size:16px;padding:0 13px;gap:8px}.pr-desc{gap:3px}.pr-b img,.pr-b svg{width:20px;height:20px}.pr-b svg.pr-fl{width:11px;height:11px}.pr-n{font-size:23px}}
/* (el desplegable de la pelota: debajo de su botón, con la pista de qué se puede hacer y una fila por pelota) */
.pr-bhoja{display:none;position:absolute;left:0;top:calc(100% + 8px);z-index:5;width:max-content;min-width:200px;max-width:min(300px,calc(100vw - 32px));padding:10px;border-radius:8px;background:rgba(12,5,30,.96);box-shadow:0 12px 30px rgba(0,0,0,.45);flex-direction:column;gap:6px;color:#fff}
.pr-bola.on .pr-bhoja{display:flex}
/* (de pie no caben en fila al lado del marcador: van en columna por el borde izquierdo y la pelota abre su lista a la derecha) */
@media (max-aspect-ratio:1/1){.pel-rapidos{flex-direction:column;gap:5px}.pel-root .pel-rapidos .pr-b.pr-b{border-radius:6px}.pr-bhoja{left:calc(100% + 8px);top:0}.pr-bnom{display:none}}   /* (de pie, cada casilla suelta, con sus cuatro esquinas; la pelota, sin el nombre: al lado va el consejo y lo pisaba) */
.pr-btit{font:400 20px/1.05 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase}
.pr-bhoja .pb-pista{font:600 var(--fs-xs)/1.3 var(--f-ui,'MZ Texto'),sans-serif;color:#cbbff0}.pr-bhoja .pb-pista:empty{display:none}
.pr-bhoja .pb-lista{display:flex;flex-direction:column;gap:6px;margin-top:2px}
.pr-op{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:10px;min-height:44px;padding:6px 12px 6px 10px;border:0;border-radius:6px;background:rgba(255,255,255,.07);color:#fff;text-align:left;cursor:pointer}
.pr-op svg{width:24px;height:24px}.pr-op b{font:800 var(--fs-sm)/1.1 var(--f-cond,'MZ Texto'),sans-serif}.pr-op small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Texto'),sans-serif;color:#cbbff0}
.pr-op[aria-checked="true"]{background:#d4147a}.pr-op[aria-checked="true"] small{color:#fff}
.pr-op:disabled{cursor:default}.pr-op:disabled:not([aria-checked="true"]){opacity:.5}
/* (con Alto contraste, los tres del mismo color que sin él: aquí hubo dos veces una regla aparte —negros con un filo blanco, y luego los dos violetas con sus rayas—. 28 dic 2026) */
body.alto-contraste .pr-bhoja{background:#1d0a45}
/* (el menú del partido es la ventana de pausa de src/ui/pausa.js: centrada sobre el partido, con sus filas) */
.pm-hoja{display:none}.pel-menu.on .pm-hoja{display:grid}
.pz-k{flex:none;display:grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:6px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);font:800 var(--fs-xs)/1 var(--f-cond,'MZ Texto'),sans-serif;color:#e6def7}
.pr-desc.llama{animation:pr-entra .28s cubic-bezier(.22,1,.36,1) backwards,pel-llama 1s ease-in-out .28s infinite alternate}@keyframes pel-llama{to{background:#248cd0}}
@media (prefers-reduced-motion:reduce){.pr-desc.llama{animation:none}}
`,Re=be(),ze=`<svg viewBox="4.75 2 14.5 14.5" aria-hidden="true"><path d="M12 2c1 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3.5 2-4.5.2 1.6 1 2.6 2 3 0-3 .5-5.5.5-8.5z" fill="currentColor"/></svg>`;function Be(){if(!document.getElementById(`pel-style`)){let e=document.createElement(`style`);e.id=`pel-style`,e.textContent=Le+c+Ee,document.head.appendChild(e)}}var Ve=J(`close`),He=J(`menu`),Ue=e=>{globalThis.__mideYa?e.offsetWidth:getComputedStyle(e).opacity},Q=(e,t=`on`)=>{let n=e._lg||(e._lg={});if(e.classList.remove(t),n[t]&&cancelAnimationFrame(n[t]),globalThis.__mideYa){n[t]=0,e.offsetWidth,e.classList.add(t);return}n[t]=requestAnimationFrame(()=>{n[t]=requestAnimationFrame(()=>{n[t]=0,e.classList.add(t)})})},$=(e,t=`on`)=>{if(!e)return;let n=e._lg;n?.[t]&&(cancelAnimationFrame(n[t]),n[t]=0),e.classList.remove(t)},We=class o{constructor(t,r,a,o,s={you:`azul`,rival:`rojo`}){this.txt=r,this.touch=o;let c=r.pausa||{},u=e=>o?``:`<kbd class="pz-k">${e}</kbd>`;Be();let m=this.root=document.createElement(`div`);m.className=`pel-root`;try{localStorage.getItem(e(`pelota-zurda`))===`1`&&m.classList.add(`zurda`)}catch{}{let t=!1;try{t=localStorage.getItem(e(`pelota-esquina`))===`golpe`}catch{}t||m.classList.add(`esq-esp`)}m.innerHTML=`
      <div class="pel-top"><div class="pel-score">
        <div class="pel-side ${s.you===`rojo`?`pel-red`:`pel-blue`}" data-side="you"><div class="ps-aros"></div><div class="ps-cab"><i class="ps-marca"><i class="ps-racha" data-pel-r="you"></i><i class="pel-serve" data-pel-s="you"></i></i><span data-sin-encaje></span><b data-pel-n="you">0</b></div><div class="ps-emo" role="img" aria-label="${n(r.superTxt?.boton||`Súper golpe`)}" title="${n(r.superTxt?.boton||`Súper golpe`)}" hidden><i><u></u></i></div></div>
        <div class="pel-mid" data-pel-mid></div>
        <div class="pel-side ${s.rival===`azul`?`pel-blue`:`pel-red`}" data-side="rival"><div class="ps-cab"><b data-pel-n="rival">0</b><span data-sin-encaje></span><i class="ps-marca"><i class="ps-racha" data-pel-r="rival"></i><i class="pel-serve" data-pel-s="rival"></i></i></div><div class="ps-aros"></div></div>
        <div class="pel-tanto" aria-hidden="true"><u></u><i></i><b></b></div>
      </div><div class="pel-autor" aria-hidden="true"><div class="pa-in"><span class="pa-carta"></span><div class="pa-tx"><small></small><b></b><em></em></div></div></div></div>
      <div class="pel-rapidos"><div class="pel-menu"><button type="button" class="pm-btn pr-b" aria-haspopup="true" aria-expanded="false" aria-label="${r.menu||`Menú`}">${He}</button><div class="pm-hoja pz-fondo" role="dialog" aria-modal="true" aria-label="${n(c.titulo||`Pausa`)}"><div class="pz-panel">${f(n(c.titulo||`Pausa`),n(c.cerrar||`Cerrar`))}<div class="pz-lista">
        ${p({cls:`pm-seguir`,titulo:n(c.seguir?.[0]||`Continuar`),sub:n(c.seguir?.[1]||``),ico:d.seguir})}
        ${p({cls:`pm-vista`,titulo:n(r.vistaFP||`Primera persona`),sub:n(c.vista||``),ico:d.ojo,extra:u(`V`),attrs:`hidden aria-pressed="false"`})}
        ${p({cls:`pm-plano`,titulo:``,sub:n(c.camara||``),ico:d.camara,extra:u(`C`)})}
        ${p({cls:`pm-fichas`,titulo:n(r.fichas||`Fichas`),sub:n(c.fichas||``),ico:d.fichas,attrs:`hidden`})}
        ${p({cls:`pm-guia`,titulo:n(c.guia?.[0]||`Cómo se golpea`),sub:n(c.guia?.[1]||``),ico:d.controles})}
        ${p({cls:`pm-salir`,titulo:n(r.salirPartido||r.exit),sub:n(c.salir||``),ico:d.salir})}
      </div></div></div></div>
        <button type="button" class="pr-b pr-desc" hidden aria-label="${n(r.desc?.btn||`Descanso`)}">${J(`descanso`)}<i class="pr-n"></i><span class="pr-ped"></span><span class="pr-aviso" role="status" aria-live="polite"><small></small></span></button>
        <div class="pr-bola" hidden><button type="button" class="pr-b pr-bbtn" aria-haspopup="true" aria-expanded="false" aria-label="${n(r.pelotaT||`Pelota`)}">${J(`pelota`)}<span class="pr-bnom"></span><svg class="pr-fl" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="pr-bhoja" role="menu" aria-label="${n(r.pelotaT||`Pelota`)}"><b class="pr-btit">${n(r.pelotaT||`Pelota`)}</b><small class="pb-pista"></small><div class="pb-lista"></div></div></div>
      </div>
      <div class="pel-sobre" aria-hidden="true"><b>${n(Ge(a.you))}</b><i></i></div>
      <div class="pel-call"><h3></h3><div class="pc-placa"><div class="pc-vs" hidden></div><p></p><div class="pel-kantari"></div><div class="pel-racha" hidden></div></div></div>
      <div class="pel-golpe" aria-live="off"></div>
      <div class="pel-camya" aria-live="polite"></div>
      <div class="pel-com" role="status" aria-live="polite"></div>
      <div class="pel-q"></div>
      <div class="pel-tip"></div>
      ${o?``:`<div class="pel-teclas" aria-hidden="true">${(r.teclas||[]).map(([e,t])=>`<span>${e?`<kbd>${e}</kbd>`:``}${t}</span>`).join(``)}</div>`}
      <div class="pel-stick"><div class="pel-knob"><i></i></div></div>
      ${o?`<div class="pel-stickhint"><svg viewBox="0 0 48 48" width="46" height="46"><path d="M24 6l6 7h-4v8h8v-4l7 7-7 7v-4h-8v8h4l-6 7-6-7h4v-8h-8v4l-7-7 7-7v4h8v-8h-4z" fill="#fff" opacity=".9"/></svg></div>`:``}
      <div class="pel-btns${o?``:` con-teclas`}"><div class="pel-bcol"><button class="pel-btn pel-drop pel-cut" data-k="cut" aria-label="${r.cut}"><span>${r.cut}</span><b class="pel-pw" aria-hidden="true"></b>${o?``:`<small class="pel-hk">${r.cutKey||``}</small>`}</button><button class="pel-btn pel-drop pel-dejada" data-k="drop" aria-label="${r.drop}"><span>${r.drop}</span><b class="pel-pw" aria-hidden="true"></b>${o?``:`<small class="pel-hk">${r.dropKey||``}</small>`}</button></div><div class="pel-gcol"><button class="pel-btn pel-sprint" data-k="sprint" aria-label="${r.sprint||`ESPRINT`}"><span>${r.sprint||`ESPRINT`}</span>${o?``:`<small class="pel-hk">${r.sprintKey||``}</small>`}</button><button class="pel-btn pel-hit" aria-label="${r.hit}"><span class="pel-hl">${r.hit}</span><b class="pel-pw" aria-hidden="true"></b>${o?``:`<small class="pel-hk">${r.hitKey||``}</small>`}<i class="pel-tring" aria-hidden="true"></i></button></div></div>`;for(let e of m.querySelectorAll(`.pel-btn`)){let t=document.createElement(`i`);t.className=`pel-llena`,t.setAttribute(`aria-hidden`,`true`),t.innerHTML=`<i></i>`;let n=document.createElement(`i`);n.className=`pel-pulso`,n.setAttribute(`aria-hidden`,`true`),e.prepend(n,t)}t.appendChild(m),this.$=e=>m.querySelector(e),this.nom=[a.you,a.rival],this.nombres(),requestAnimationFrame(()=>this.nombres()),document.fonts?.ready?.then(()=>{this.nombres(),this._scH=0,i(m.querySelector(`.pel-btns`))}),i(m.querySelector(`.pel-btns`)),this.onFit=()=>{this._scH=0,this._tam=null,i(m.querySelector(`.pel-btns`)),this.nombres();let e=this.$(`.pel-tip`);e&&this.ponTip(e)},addEventListener(`resize`,this.onFit),this.callT=0,this.qT=0;let h=this.menuEl=m.querySelector(`.pel-menu`),g=m.querySelector(`.pel-rapidos`),_=this.bolaEl=m.querySelector(`.pr-bola`),v=this.abreBolas=e=>{_.classList.contains(`on`)!==e&&(_.classList.toggle(`on`,e),_.querySelector(`.pr-bbtn`).setAttribute(`aria-expanded`,String(e)))},y=this.abreMenu=(e,t=!0)=>{h.classList.contains(`on`)!==e&&(h.classList.toggle(`on`,e),h.querySelector(`.pm-btn`).setAttribute(`aria-expanded`,String(e)),(t||!e)&&this.onMenu?.(e,t),e&&v(!1))},b=h.querySelector(`.pm-hoja`);l(g,e=>{if(e.classList.contains(`pm-btn`))return y(!h.classList.contains(`on`));if(e.classList.contains(`pr-desc`)){v(!1),this.onDescanso?.();return}if(e.classList.contains(`pr-bbtn`))return v(!_.classList.contains(`on`));if(e.classList.contains(`pm-seguir`)||e.classList.contains(`pz-x`)){let e=h._ahora;y(!1),e&&this.onDescanso?.();return}if(e.classList.contains(`pm-fichas`)){y(!1),this.onFichas?.();return}if(e.classList.contains(`pm-guia`)){y(!1),this.onGuia?.();return}if(e.classList.contains(`pm-vista`)){y(!1),this.onVista?.();return}if(e.classList.contains(`pm-plano`)){this.onPlano?.();return}if(e.classList.contains(`pm-salir`)){y(!1),this.onSalir?.();return}e.dataset.bola!=null&&(this.onBola?.(+e.dataset.bola),v(!1))}),this.fueraMenu=e=>{h.classList.contains(`on`)&&!h._ahora&&(!h.contains(e.target)||e.target===b)&&y(!1),_.classList.contains(`on`)&&!_.contains(e.target)&&v(!1)},addEventListener(`pointerdown`,this.fueraMenu,!0),this.cierraBolas=()=>v(!1)}camYa(e){let t=this._cy||(this._cy=this.$(`.pel-camya`));if(!t)return;let n=this.txt.camYa||{saca:`Saca: mueve el brazo`,viene:`Prepárate`,pega:`¡Pega!`,bien:`¡Bien!`};t.className=`pel-camya`+(e?` on `+e:``),e&&(t.textContent=n[e]||``)}vista(e,t){let n=this.menuEl.querySelector(`.pm-vista`);n&&(n.hidden=!e,n.setAttribute(`aria-pressed`,String(!!t)))}plano(e){let t=this.menuEl?.querySelector(`.pm-plano .pz-tx b`);t&&(t.textContent=e)}guia(e){let t=this.menuEl.querySelector(`.pm-guia`);t&&(t.hidden=!e)}fichas(e){let t=this.menuEl.querySelector(`.pm-fichas`);t&&(t.hidden=!e)}energy(e,t=null){let r=this._aros||(this._aros=[...this.root.querySelectorAll(`.ps-aros`)]);if(!e){if(this._arosOn!==!1){this._arosOn=!1;for(let e of r)e.hidden=!0}return}let i=e.map(e=>e.id+e.side+(e.name||``)).join();if(this.enKey!==i){this.enKey=i,this._aro={};let a=n(this.txt.energy||`Energía`);for(let i of r){let r=i.parentElement.dataset.side,o=e.filter(e=>e.side===r);i.innerHTML=o.map(e=>`<i class="ps-aro" data-id="${n(e.id)}" role="img" aria-label="${a}" title="${a}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="a-pi" cx="20" cy="20" r="17.6"/><circle class="a-en" cx="20" cy="20" r="17.6" pathLength="100"/></svg><span class="ps-cara">${t?.(e)||``}</span></i>`).join(``),i.classList.toggle(`dos`,o.length>1)}for(let e of this.root.querySelectorAll(`.ps-aro`))this._aro[e.dataset.id]={el:e,en:e.querySelector(`.a-en`)};this.root.querySelectorAll(`.ps-cara img[data-aro]`).forEach(Fe),this.nombres()}if(this._arosOn!==!0){this._arosOn=!0;for(let e of r)e.hidden=!1;this.nombres()}for(let t of e){let e=this._aro[t.id];if(!e)continue;let n=Math.round(t.en*50)/50;e.v!==n&&(e.v=n,e.en.style.strokeDashoffset=(101-n*101).toFixed(0),e.el.classList.toggle(`mid`,n<.5&&n>=.25),e.el.classList.toggle(`low`,n<.25))}}descansos(e,t,n,r){let i=this.menuEl,a=this.root.querySelector(`.pr-desc`);if(!i||!a)return;let o=this.txt.desc||{},s=`${e}|${t}|${n}|${r}`;if(a._k===s)return;a._k=s;let c=this.txt.pausa||{},l=i.querySelector(`.pm-seguir small`),u=i.querySelector(`.pz-tit`);if(l&&(l.textContent=r?c.descAhora||``:c.seguir?.[1]||``),u&&(u.textContent=r?c.descanso||o.tuyo||``:c.titulo||``),a.hidden=!e||!!r,e){a.querySelector(`.pr-n`).textContent=n?``:t,a.querySelector(`.pr-ped`).textContent=n?o.pedido||`Pedido`:``,a.disabled=!t&&!n,a.classList.toggle(`pedido`,!!n);let e=n?`${o.pedido||`Pedido`}. ${c.descPedido||``}`:`${o.btn||`Descanso`}: ${o.quedan?o.quedan(t):t}`;a.setAttribute(`aria-label`,e.trim()),a.title=e.trim()}i._ahora=r}avisoDesc(e=``){let t=this.root.querySelector(`.pr-aviso`);t&&(e&&(t.querySelector(`small`).textContent=e),t.classList.toggle(`on`,!!e),this.root.classList.toggle(`avisa`,!!e),this.avisoT=e?Math.min(5,2.4+e.length*.035):0)}cansado(e){this.root.querySelector(`.pr-desc`)?.classList.toggle(`llama`,!!e)}rey(e){let t=this.root.querySelector(`.pel-rey`);if(!e){t?.classList.remove(`on`);return}t||(t=document.createElement(`div`),t.className=`pel-rey`,t.setAttribute(`role`,`status`),t.setAttribute(`aria-live`,`polite`),this.root.appendChild(t)),t.innerHTML=e,Ue(t),t.classList.add(`on`),this.autorT>0&&(this.autorT=.01)}setNames(e,t){(this.nom[0]!==e||this.nom[1]!==t)&&(this.nom=[e,t],this.nombres())}nombres(){let e=this._noms||(this._noms=[...this.root.querySelectorAll(`.ps-cab>span`)]),t=e[0].parentElement,r=getComputedStyle(e[0]),i=parseFloat(r.letterSpacing)/parseFloat(r.fontSize)||0,a=o.regla||(o.regla=document.createElement(`canvas`).getContext(`2d`));a.font=`${r.fontWeight} 100px ${r.fontFamily}`;let s=e=>a.measureText(e.toLocaleUpperCase()).width/100+e.length*i,c=this.root.classList.contains(`reto`),l=e.map((e,t)=>{if(c&&t)return 1/0;let n=getComputedStyle(e);return e.clientWidth-parseFloat(n.paddingLeft)-parseFloat(n.paddingRight)}),{letra:u,lados:d}=l[0]>0?U(this.nom,l,{letra:parseFloat(getComputedStyle(t).fontSize),alto:t.clientHeight,ancho:s}):{letra:0,lados:this.nom.map(V)};e.forEach((e,t)=>{let r=d[t],i=r.join(`
`),a=V(this.nom[t]).join(` · `);e.style.fontSize=u?`${u}px`:``,e._t!==i&&(e._t=i,e.innerHTML=r.length>1?r.map(e=>`<em>${n(e)}</em>`).join(``):n(r[0]||``),e.classList.toggle(`dos`,r.length>1)),r.join(` `)===V(this.nom[t]).join(` `)?e.removeAttribute(`title`):e.title=a})}reto(e){this.root.classList.contains(`reto`)!==!!e&&(this.root.classList.toggle(`reto`,!!e),this.nombres())}setScore(e,t,n,r){for(let[n,r]of[[`you`,e],[`rival`,t]]){let e=this.$(`[data-pel-n=${n}]`),t=Number(e.textContent),i=e.closest(`.pel-side`);e.textContent=r,Number.isFinite(+r)&&r!==``&&+r>t&&(Q(e,`sube`),Q(i,`gana`))}for(let e of this.root.querySelectorAll(`.pel-serve`))e.classList.toggle(`on`,e.dataset.pelS===n);r!=null&&(this.$(`[data-pel-mid]`).textContent=r)}saque(e){for(let t of this.root.querySelectorAll(`.pel-serve`))t.classList.toggle(`on`,t.dataset.pelS===e)}call(e,r,i,a=2,o=null){let s=this.$(`.pel-call`);s.querySelector(`h3`).textContent=e,s.querySelector(`p`).textContent=r||``;let c=s.querySelector(`.pc-vs`),l=o?.vs;c.hidden=!l,c.innerHTML=l?l.map(([e,t,r],i)=>`${i?`<i>VS</i>`:``}<span class="pc-eq ${r===`rojo`?`rojo`:`azul`}"><b>${n(e)}</b>${t?`<small>${n(t)}</small>`:``}</span>`).join(``):``,l&&(r=``),s.classList.add(`d`),s.classList.toggle(`solo`,!l&&!r&&!i&&!o?.racha),s.classList.toggle(`largo`,(r||``).length>46),s.classList.remove(`c-azul`,`c-rojo`),o?.col&&s.classList.add(`c-`+o.col);let u=s.querySelector(`.pel-racha`);u.hidden=!o?.racha,u.innerHTML=o?.racha?`${ze}<span>${n(o.racha)}</span>`:``,s.querySelector(`p`).style.display=r?``:`none`;let d=s.querySelector(`.pel-kantari`);d.textContent=i?`«${i}»`:``,d.style.display=i?``:`none`,s.classList.add(`on`),this.callT=a,this.root.classList.add(`calling`),s.style.top=``;let f=this.$(`.pel-top`)?.getBoundingClientRect(),p=s.getBoundingClientRect(),m=this.root.getBoundingClientRect();f&&f.width>0&&p.right>f.left-12&&p.left<f.right+12&&p.top<f.bottom+12&&(s.style.top=`${Math.round(t(f.bottom-m.top)+12)}px`)}fin(e,t=5.4){this.quitaFin(!0),this.$(`.pel-call`).classList.remove(`on`),this.callT=0,this.finEl=Ce(e),this.root.appendChild(this.finEl),this.finT=t,this.root.classList.add(`con-fin`)}quitaFin(e=!1){let t=this.finEl;t&&(this.finEl=null,this.finT=0,this.root.classList.remove(`con-fin`),e?t.remove():(t.classList.add(`fuera`),setTimeout(()=>t.remove(),420)))}tam(){let e=this._tam;if(e&&e[2]===r.w&&e[3]===r.h)return e;let t=this.root.clientWidth,n=this.root.clientHeight;return t?this._tam=[t,n,r.w,r.h]:[t,n]}sobre(e,t,n,r=!1){let i=this._sob||(this._sob=this.$(`.pel-sobre`));if(i){if(e==null){this._sobOn&&(this._sobOn=!1,i.classList.remove(`on`));return}(!this._sobOn||this._sobSolo!==r)&&(this._sobOn=!0,this._sobSolo=r,i.className=`pel-sobre on`+(n===`rojo`?` rojo`:``)+(r?` solo`:``)),i.style.transform=`translate3d(${e.toFixed(1)}px,${t.toFixed(1)}px,0) translate(-50%,-100%)`}}tanto(e,t={}){let r=this.$(`.pel-top`),i=this.$(`.pel-tanto`),a=this.$(`.pel-autor`),o=t.col===`rojo`;i.querySelector(`b`).textContent=e,i.className=`pel-tanto`+(t.lado===`rival`?` der`:``)+(o?` rojo`:``),Q(i),Q(r,`tantea`),a.querySelector(`.pa-carta`).innerHTML=t.carta||``,a.querySelector(`small`).textContent=t.sobre||``,a.querySelector(`.pa-tx b`).textContent=Ge(t.nombre||``),a.querySelector(`em`).innerHTML=t.racha?`${ze}<span>${n(t.racha)}</span>`:``,a.className=`pel-autor on`+(o?` rojo`:``),this.$(`.pel-call`).classList.remove(`on`),this.callT=0,this.gT=0,$(this._g),this.autorT=t.secs||2.8,this.root.classList.add(`calling`)}comenta(e){let t=this._com||(this._com=this.$(`.pel-com`));if(t){if(!e){t.classList.remove(`on`),this.comT=0,this.comSig=null;return}if(this.comT>0&&this.comVisto<2.4){this.comSig=e;return}this.comVisto=0,t.className=`pel-com `+(e.r===`e`?`e`:`n`),t.innerHTML=`<i class="pc-q" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-6 9a6 6 0 0 0 5 5.9V21h2v-3.1A6 6 0 0 0 18 12h-2a4 4 0 0 1-8 0z" fill="currentColor"/></svg></i><b>${n(e.rol)}</b><p>${n(e.texto)}</p>`,Ue(t),t.classList.add(`on`),this.comT=Math.min(6,2.6+e.texto.length/30)}}setRacha(e,t,n=``){for(let r of this.root.querySelectorAll(`.ps-racha`)){let i=r.dataset.pelR===e&&!!t,a=i?String(t):``;r._t!==a&&(r._t=a,r.innerHTML=i?ze:``,r.classList.toggle(`on`,i),i?(r.setAttribute(`role`,`img`),r.setAttribute(`aria-label`,n),r.title=n):(r.removeAttribute(`aria-label`),r.removeAttribute(`title`)))}}quality(e,t=``,r=``){let i=this.$(`.pel-q`);i.className=`pel-q`+(r?` k-`+r:``);{let e=this.$(`.pel-tip`);e?._t?requestAnimationFrame(()=>this.ponTip(e)):i.style.removeProperty(`--q-baja`)}i.innerHTML=e?`<b>${n(e)}</b><small>${n(t)}</small>`:``,e?Q(i):$(i),this.qT=r?1:.8}teclas(e){this.$(`.pel-teclas`)?.classList.toggle(`on`,!!e)}tip(e){let t=this.$(`.pel-tip`),n=e||``;t._t!==n&&(t._t=n,n&&(t.textContent=n,clearTimeout(this._tipT),clearTimeout(this._tipT0),this._tipT0=setTimeout(()=>this.ponTip(t),0),this._tipT=setTimeout(()=>this.ponTip(t),160))),t.classList.toggle(`on`,!!e)}ponTip(e){let n=this._nq||(this._nq=this.$(`.pel-q`));if(n?.style.removeProperty(`--q-baja`),e.style.top=e.style.bottom=``,innerHeight>520&&innerWidth>560)return;let r=this.$(`.pel-top`)?.getBoundingClientRect(),i=e.getBoundingClientRect(),a=this.root.getBoundingClientRect();if(r&&r.width>0&&i.right>r.left-12&&i.left<r.right+12&&i.top<r.bottom+18&&(e.style.bottom=`auto`,e.style.top=`${Math.round(t(r.bottom-a.top)+(innerWidth<=560?48:20))}px`),this.gT>0&&this._g){let n=this._g.getBoundingClientRect(),r=/matrix\([^)]*,\s*([-\d.]+),\s*[-\d.]+\)/.exec(getComputedStyle(this._g).transform),i=n.width/Math.max(1,this._g.offsetWidth),o=(r?+r[1]:0)*i,s={left:n.left-o,right:n.right-o,top:n.top,bottom:n.bottom},c=e.getBoundingClientRect();c.right>s.left-8&&c.left<s.right+8&&c.top<s.bottom+6&&c.bottom>s.top-6&&(e.style.bottom=`auto`,e.style.top=`${Math.round(t(s.bottom-a.top)+10)}px`)}if(n?.textContent){let r=e.getBoundingClientRect(),i=n.getBoundingClientRect();i.width>0&&r.right>i.left&&r.left<i.right&&r.bottom+8>i.top&&r.top<i.bottom&&n.style.setProperty(`--q-baja`,`${Math.ceil(t(r.bottom+8-i.top))}px`)}}ready(e){this.$(`.pel-hit`).classList.toggle(`ready`,!!e)}esprint(e,t){let n=this._esp||(this._esp=this.$(`.pel-sprint`));if(!n)return;let r=+!!e+(t?0:2);n._k!==r&&(n._k=r,n.classList.toggle(`on`,!!e),n.classList.toggle(`no`,!t))}bolas(e,t,r,i,a){let o=this.bolaEl;if(!o)return;o.hidden=!r,r||this.abreBolas?.(!1);let s=e.map(e=>e.n).join()+`|`+(t?.n??``)+`|`+r+`|`+a;o._k!==s&&(o._k=s,o.querySelector(`.pr-bnom`).textContent=t?i(t)[0]:``,o.querySelector(`.pb-pista`).textContent=a,o.querySelector(`.pb-lista`).innerHTML=e.map(e=>{let[a,o]=i(e);return`<button type="button" class="pr-op" role="menuitemradio" data-bola="${e.n}" aria-checked="${e===t}"${r?``:` disabled`}>${Re}<b>${n(a)}</b><small>${n(o)}</small></button>`}).join(``))}timing(e){let t=this._tr||(this._tr=this.$(`.pel-tring`));if(!t)return;let n=e!=null&&e>-.12&&e<.9,r=n?Math.max(0,Math.min(1,(e-.03)/.75)):1,i=n?Math.round((1+r*.95)*100)/100:0;t._v!==i&&(t._v=i,t.classList.toggle(`on`,n),t.classList.toggle(`now`,n&&Math.abs(e-.03)<.07),n&&(t.style.transform=`scale(${i})`))}hitLabel(e){this._hlPide=e,this._super&&(e=this.txt.superBtn||`SÚPER`);let t=this._hl||(this._hl=this.$(`.pel-hl`));t&&t._t!==e&&(t._t=e,t.parentElement._max||(t.textContent=e,a(t.parentElement)))}emocion(e,t){let n=this._hb||(this._hb=this.$(`.pel-hit`)),r=this._emoEl||(this._emoEl=this.$(`.ps-emo`));if(!n||!r)return;let i=e==null?`no`:Math.round(Math.min(1,e)*50)+(t?`L`:``);if(this._emoK===i)return;this._emoK=i;let a=!!t&&e!=null,o=this.txt.superTxt?.boton||`Súper golpe`;e!=null&&e>(this._emoV??e)+.004&&Q(r,`sube`),this._emoV=e,r.hidden=e==null,r.classList.toggle(`llena`,a),e!=null&&(r.querySelector(`u`).style.transform=`scaleX(${Math.round(Math.min(1,e)*50)/50})`),this._super!==a&&(this._super=a,n.classList.toggle(`super`,a),n.setAttribute(`aria-label`,a?o:this.txt.hit),this.hitLabel(this._hlPide||this.txt.hit))}charge(e,t,n=1){for(let[r,i]of[[`hit`,`.pel-hit`],[`cut`,`.pel-cut`],[`drop`,`.pel-dejada`]]){let o=this.$(i);if(!o)continue;let s=t===r?Math.round(e*100)/100:0,c=s+`:`+n.toFixed(2);if(o._cp===c)continue;o._cp=c;let l=o._ll||(o._ll=o.querySelector(`.pel-llena>i`));l&&(l.style.transform=`translateY(${((1-s)/1.04*100).toFixed(1)}%)`);let u=(n*100).toFixed(0)+`%`;o._tp!==u&&(o._tp=u,o.style.setProperty(`--tope`,u));let d=s>=.995,f=s>0&&n<.99&&s>=n-.01,p=o.classList.contains(`full`)||o.classList.contains(`tope`);o.classList.toggle(`charging`,s>0),o.classList.toggle(`full`,d),o.classList.toggle(`tope`,f),o.style.background&&(o.style.background=``);{let e=o.querySelector(`.pel-hl`)||o.querySelector(`span`);if(e&&d&&!o._max){o._max=!0,o._lab=e.textContent,e.textContent=this.txt.potMax||`MAX`,a(o);try{navigator.vibrate?.(18)}catch{}}else e&&!d&&o._max&&(o._max=!1,e.textContent=e._t??o._lab,a(o))}let m=o._pw===void 0?o._pw=o.querySelector(`.pel-pw`):o._pw,h=m&&(m._vis??(m._vis=getComputedStyle(m).display!==`none`));if(m&&h){let e=d?this.txt.potMax||`MÁX`:f||s>0?`${Math.round(s*100)} %`:``;if(m._t!==e&&(m._t=e,m.textContent=e),f&&!d&&!p)try{navigator.vibrate?.(8)}catch{}s||m.classList.remove(`pop`)}}}golpe(e,t,r=!1,i=``){let a=this._g||(this._g=this.$(`.pel-golpe`));if(!a||!e||this.gFijo>0&&!i&&!r)return;this.gFijo=i?1.8:0;let o=this.$(`.pel-score`),s=this._scH||(this._scH=o?.offsetHeight||0);s&&a._alto!==s&&(a._alto=s,a.style.setProperty(`--pg-y`,`${s+23}px`),a.style.setProperty(`--pg-x`,`0px`)),a.className=`pel-golpe `+(t===`azul`?`azul`:`rojo`)+(r?` oro`:``),a.innerHTML=`<b>${n(e)}</b>${i?`<i>${n(i)}</i>`:``}`,Q(a),this.gT=i?3:2.4;{let e=this.$(`.pel-tip`);e?._t&&requestAnimationFrame(()=>this.ponTip(e))}}tick(e){if(this.gFijo>0&&(this.gFijo-=e),this.gT>0&&(this.gT-=e)<=0&&$(this._g),this.comT>0&&(this.comVisto+=e,(this.comT-=e)<=0&&this._com?.classList.remove(`on`)),this.comSig&&(this.comT<=0||this.comVisto>=2.4)){let e=this.comSig;this.comSig=null,this.comT=0,this.comenta(e)}this.finT>0&&(this.finT-=e)<=0&&this.quitaFin(),this.callT>0&&(this.callT-=e)<=0&&(this.$(`.pel-call`).classList.remove(`on`),this.autorT>0||this.root.classList.remove(`calling`)),this.autorT>0&&(this.autorT-=e)<=0&&(this.$(`.pel-autor`).classList.remove(`on`),this.callT>0||this.root.classList.remove(`calling`)),this.qT>0&&(this.qT-=e)<=0&&$(this.$(`.pel-q`)),this.avisoT>0&&!(innerHeight>innerWidth&&this.root.classList.contains(`calling`))&&(this.avisoT-=e)<=0&&(this.$(`.pr-aviso`)?.classList.remove(`on`),this.root.classList.remove(`avisa`))}panel(e){this.onPanel?.(),this.closePanel();let t=document.createElement(`div`);t.className=`pel-panel`,t.innerHTML=`<div class="pel-card">${e}</div>`,this.root.appendChild(t),this.panelEl=t,this.root.classList.add(`paneled`);let n=t.firstElementChild,r=()=>n.classList.toggle(`desliza`,n.scrollHeight>n.clientHeight+2);if(typeof ResizeObserver==`function`){let e=new ResizeObserver(r);e.observe(n);for(let t of n.children)e.observe(t);t._ro=e}return requestAnimationFrame(r),t}llena(e=this.panelEl){let t=e?.firstElementChild;if(!t||typeof matchMedia!=`function`||!matchMedia(`(hover:hover) and (pointer:fine)`).matches)return;let n=0,r=()=>{if(n=0,!t.isConnected){removeEventListener(`resize`,i),a?.disconnect();return}let r=+t.style.zoom||1,o=e.getBoundingClientRect(),s=t.getBoundingClientRect();if(!s.width||!s.height)return;let c=innerWidth<1e3||innerHeight<600?1:Math.max(1,Math.min(o.width*.9/(s.width/r),o.height*.88/(s.height/r),2.4));Math.abs(c-r)>.02&&(t.style.zoom=c>1.04?c.toFixed(3):``)},i=()=>{n||(n=requestAnimationFrame(r))},a=typeof ResizeObserver==`function`?new ResizeObserver(i):null;if(a)for(let e of t.children)a.observe(e);addEventListener(`resize`,i),i()}closePanel(){let e=this.panelEl;e&&(this.panelEl=null,e._ro?.disconnect(),e.classList.add(`pel-fuera`),setTimeout(()=>e.remove(),220)),this.root.classList.remove(`paneled`)}controls(e){for(let t of[`.pel-stick`,`.pel-btns`,`.pel-stickhint`]){let n=this.$(t);n&&(n.style.visibility=e?``:`hidden`)}}destroy(){removeEventListener(`resize`,this.onFit),this.fueraMenu&&removeEventListener(`pointerdown`,this.fueraMenu,!0);let e=this.root;e.classList.add(`pel-fuera`),setTimeout(()=>e.remove(),320)}},Ge=e=>String(e).replace(/\s*\([^)]*\)/g,``),Ke=`
/* (la gama y las letras van aquí también: el fútbol se puede abrir solo, sin el resto del juego) */
.pvs{--v0:#07020f;--v2:#1e0a44;--azul:#5b4bff;--azul2:#24127a;--rojo:#ff2e88;--rojo2:#6e0b4c;--lila:#c9b2ff;--rosa:#ff7ac8;--fx:#ff2bd6;--fx2:#c21cff;--cta:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);--f-display:'MZ Display','MZ Texto',system-ui,sans-serif;--f-cond:'MZ Cond','MZ Texto',system-ui,sans-serif;
  position:fixed;inset:0;z-index:2000;overflow:hidden;pointer-events:auto;cursor:pointer;color:#fff;font-family:var(--f-cond);background:var(--v0);animation:pvs-in .2s ease-out both}
.pvs.shake{animation:pvs-shake .42s cubic-bezier(.36,.07,.19,.97) both}
.pvs-side{position:absolute;top:0;bottom:0;width:60%;overflow:hidden}
.pvs-side.azul{left:0;background:radial-gradient(90% 80% at 25% 70%,#7b6bff 0%,var(--azul) 30%,var(--azul2) 72%,#0b0530 100%);clip-path:polygon(0 0,100% 0,72% 100%,0 100%);animation:pvs-l .45s cubic-bezier(.2,.9,.3,1) both}
.pvs-side.rojo{right:0;background:radial-gradient(90% 80% at 75% 70%,#ff6fb5 0%,var(--rojo) 30%,var(--rojo2) 72%,#2a0420 100%);clip-path:polygon(28% 0,100% 0,100% 100%,0 100%);animation:pvs-r .45s cubic-bezier(.2,.9,.3,1) both}
/* rayas de velocidad que corren hacia el centro, tumbadas y en trazos (casi verticales parecían lluvia cayendo sobre el frontón) */

.pvs-side.rojo::before{animation-direction:reverse}
/* foco que barre cada lado */
.pvs-side::after{content:'';position:absolute;top:-30%;left:30%;width:40%;height:160%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);transform-origin:50% 0;animation:pvs-beam 3.2s ease-in-out infinite alternate}
.pvs-side.rojo::after{animation-delay:-1.6s}
/* (sin líneas separadoras: los dos lados se separan solos por su color; la raya blanca del centro cruzaba los rótulos) */
/* el golpe del VS: un destello que sale del centro, rosa; a toda pantalla y blanco parecía un relámpago */
.pvs-flash{position:absolute;inset:0;z-index:6;background:radial-gradient(60% 70% at 50% 45%,rgba(255,255,255,.9) 0%,rgba(255,122,200,.55) 35%,rgba(255,43,214,0) 70%);opacity:0;pointer-events:none;animation:pvs-flash .5s .62s ease-out both}
.pvs-sparks{position:absolute;inset:0;z-index:2;pointer-events:none}
.pvs-sparks i{position:absolute;bottom:-10px;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px var(--rosa);opacity:0;animation:pvs-spark var(--t,3s) linear var(--d,0s) infinite}
.pvs-top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:5;display:flex;justify-content:center;animation:pvs-drop .4s .9s cubic-bezier(.2,1.3,.4,1) both}
.pvs-bar{display:flex;align-items:stretch;max-width:calc(100% - 32px);filter:drop-shadow(0 6px 14px rgba(0,0,0,.5))}
.pvs-bar>*{display:flex;align-items:center;gap:8px;padding:4px 16px;min-height:34px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvs-comp{background:var(--cta);font:400 var(--fs-lg)/1 var(--f-display);text-transform:uppercase;border-radius:6px;padding-left:20px!important;padding-right:20px!important}
.pvs-venue{background:rgba(7,2,15,.86);font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--lila);margin-left:-10px;border-radius:6px;padding-left:22px!important;padding-right:22px!important}
.pvs-venue svg{width:34px;height:26px;flex:none}
.pvs-lineb{background:rgba(7,2,15,.86);font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:#fff;margin-left:-10px;border-radius:6px;padding-left:22px!important;padding-right:22px!important;border-left:2px solid var(--fx)}
.pvs-fig{position:absolute;left:0;top:0;width:50%;height:100%;z-index:3;pointer-events:none}
/* (cada imagen, de pie sobre el borde de abajo de su caja; el sitio y la altura los pone layoutVs) */
.pvs-fig>img,.pvs-fig>.pf{position:absolute;left:0;bottom:0;height:100%;width:auto;max-width:none;z-index:2}.pvs-fig>.mate{z-index:1}
.pvs-fig.azul{animation:pvs-figl .55s .25s cubic-bezier(.2,1.15,.4,1) both}.pvs-fig.rojo{animation:pvs-figr .55s .25s cubic-bezier(.2,1.15,.4,1) both}
.pvs-fig.azul>img,.pvs-fig.azul>.pf{filter:drop-shadow(0 0 2px #fff) drop-shadow(-8px 0 18px rgba(123,107,255,.85)) drop-shadow(0 14px 18px rgba(0,0,0,.5))}
.pvs-fig.rojo>img,.pvs-fig.rojo>.pf{transform:scaleX(-1);filter:drop-shadow(0 0 2px #fff) drop-shadow(-8px 0 18px rgba(255,111,181,.85)) drop-shadow(0 14px 18px rgba(0,0,0,.5))}
/* (las animadas, sin sombras de filtro: con tres drop-shadow, el navegador la volvía a pintar en cada fotograma y en el móvil
   se entrecortaba, y el contorno blanco marcaba los bordes del recorte. Detrás, su halo y su sombra en el suelo, fijos, en el
   fondo de la propia imagen) */
.pvs-fig>img.pf-an{filter:none;will-change:transform;background:radial-gradient(40% 36% at 50% 50%,var(--halo) 0%,transparent 72%),radial-gradient(30% 3.2% at 50% 97.5%,rgba(0,0,0,.5) 0%,transparent 100%)}
.pvs-fig.azul>img.pf-an{--halo:rgba(123,107,255,.6)}.pvs-fig.rojo>img.pf-an{--halo:rgba(255,111,181,.55)}
/* (el compañero, detrás: algo más pequeño y apagado) */
.pvs-fig .mate{opacity:.9}
.pvs-fig>.kit{position:absolute;inset:0;display:grid;place-items:end center;padding-bottom:4%}.pvs-fig .kit svg{width:auto;height:84%;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 14px 18px rgba(0,0,0,.5))}
/* (las zonas seguras del iPhone, para medirlas) */
.pvs-safe{position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
.pvs-x{position:absolute;left:50%;top:44%;z-index:5;transform:translate(-50%,-50%);font:400 clamp(72px,calc(16vh / var(--z, 1)),140px)/1 var(--f-display);letter-spacing:-.02em;padding:0 .08em;
  background:linear-gradient(180deg,#fff 0%,#fff 42%,var(--rosa) 58%,var(--fx2) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(255,43,214,.85)) drop-shadow(0 6px 0 rgba(7,2,15,.7));
  animation:pvs-x .45s .5s cubic-bezier(.2,1.6,.4,1) both}
.pvs-mid{position:absolute;left:50%;top:calc(44% + clamp(50px,calc(12vh / var(--z, 1)),84px));z-index:5;transform:translateX(-50%);width:min(300px,34%);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;animation:pvs-upc .35s 1.05s ease-out both}
.pvs-line{font:800 var(--fs-sm)/1.2 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;text-shadow:0 1px 3px rgba(0,0,0,.8)}
.pvs-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}
.pvs-tags span{padding:2px 8px;background:rgba(7,2,15,.75);border:1px solid rgba(255,255,255,.08);font:700 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;color:var(--lila);border-radius:6px;}
.pvs-tags b{color:#fff;font-weight:800}
.pvs [hidden]{display:none!important}.pvs-tags span{white-space:nowrap}.pvs-mid.stack .pvs-tags{flex-direction:column;align-items:center}
/* la placa de cada jugador: una sola tarjeta con las esquinas de los paneles (10 px) y, dentro, separada del borde 5 px,
   su media en una caja clara con sus propias esquinas (6 px) y al lado el nombre, el pueblo y las cifras. Antes eran dos
   cajas sueltas, la blanca montada 6 px sobre la oscura, y se veían pisadas (noviembre de 2026). Como carta de jugador,
   un filo de 1 px del color de su bando */
.pvs-plate{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 50px);z-index:5;width:max-content;max-width:min(330px,38%);box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:stretch;padding:5px;border-radius:10px;
  background:linear-gradient(180deg,rgba(30,13,62,.95),rgba(9,3,20,.93));box-shadow:0 10px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07),inset 0 0 0 1px var(--filo,rgba(255,255,255,.1))}
.pvs-plate.azul{--filo:rgba(123,107,255,.6)}.pvs-plate.rojo{--filo:rgba(255,111,181,.6)}
.pvs-plate.azul{left:calc(env(safe-area-inset-left,0px) + 16px);animation:pvs-pl .4s .85s cubic-bezier(.2,1.2,.4,1) both}
.pvs-plate.rojo{right:calc(env(safe-area-inset-right,0px) + 16px);grid-template-columns:minmax(0,1fr) auto;text-align:right;animation:pvs-pr .4s .95s cubic-bezier(.2,1.2,.4,1) both}
.pvs-ovr{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:56px;box-sizing:border-box;padding:6px 10px;background:linear-gradient(180deg,#fff 0%,#efe8ff 100%);color:var(--v2);border-radius:6px;}
.pvs-plate.azul .pvs-ovr{color:var(--azul2)}.pvs-plate.rojo .pvs-ovr{order:2;color:var(--rojo2)}
.pvs-ovr b{font:400 var(--fs-3xl)/1 var(--f-display)}.pvs-ovr small{font:800 var(--fs-xs)/1.2 var(--f-cond);letter-spacing:.1em;text-transform:uppercase}
.pvs-who{min-width:0;padding:3px 12px 4px 14px}
.pvs-plate.rojo .pvs-who{padding:3px 14px 4px 12px}
.pvs-who b{display:block;padding-right:.1em;font:400 var(--fs-2xl)/1.15 var(--f-display);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvs-who small{display:block;font:700 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--lila);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvs-st{display:flex;gap:14px;margin-top:4px;font:700 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;color:var(--lila)}.pvs-plate.rojo .pvs-st{justify-content:flex-end}
.pvs-st b{display:inline;font:800 var(--fs-sm)/1 var(--f-cond);color:#fff;margin-left:3px}
/* accesibilidad (util/accesible.js) */
body.textos-grandes .pvs{--fs-xs:15px;--fs-sm:17px;--fs-md:19px;--fs-lg:24px;--fs-xl:28px;--fs-2xl:36px;--fs-3xl:44px}
body.alto-contraste .pvs :is(.pvs-plate,.pvs-tick,.pvs-venue,.pvs-lineb,.pvs-tags span){background:#1d0a45}
body.alto-contraste .pvs :is(.pvs-who small,.pvs-st,.pvs-arq span,.pvs-venue,.pvs-tick .q){color:#fff}body.alto-contraste .pvs .pvs-arq span{background:#1d0a45}
/* (su arquetipo, su mano y su golpe estrella: rules.js, arqChips) */
.pvs-arq{display:flex;flex-wrap:wrap;align-items:center;gap:2px 14px;margin-top:6px}.pvs-plate.rojo .pvs-arq{justify-content:flex-end}
/* el arquetipo y el golpe estrella, en una línea de texto, sin cajas: antes eran tres etiquetas en dos filas y la placa
   quedaba apretada (la mano está en la ficha; el zurdo ya es un arquetipo) */
.pvs-arq span{display:inline-flex;align-items:center;gap:5px;font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;color:#fff;white-space:nowrap}
.pvs-arq svg{width:15px;height:15px;flex:none;color:#ff7ad9}.pvs-arq span.estrella{color:#ffd166}
.pvs-tick{position:absolute;left:0;right:0;bottom:0;z-index:5;height:calc(env(safe-area-inset-bottom,0px) + 40px);padding-bottom:env(safe-area-inset-bottom,0px);display:flex;align-items:center;background:rgba(7,2,15,.9);animation:pvs-up .35s 1.2s ease-out both}
.pvs-tick .q{flex:1;min-width:0;overflow:hidden;white-space:nowrap;padding-left:calc(env(safe-area-inset-left,0px) + 16px);font:600 var(--fs-sm)/1.3 var(--f-cond);font-style:italic;letter-spacing:.02em}
.pvs-tick .q span{display:inline-block;padding-right:40px}.pvs-tick .q.run span{animation:pvs-marq var(--mt,12s) linear 1.6s infinite}
.pvs-tick .q em{font-style:normal;color:var(--rosa);font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-right:8px}
/* (empezar: una pastilla dentro de la franja, con su margen, como todos los botones; antes era un bloque pegado al borde de
   la pantalla con las esquinas de caja) */
.pvs-tap{flex:none;align-self:center;display:flex;align-items:center;height:30px;box-sizing:border-box;margin:0 calc(env(safe-area-inset-right,0px) + 12px) 0 12px;padding:0 18px;background:var(--cta);font:400 var(--fs-md)/1 var(--f-display);text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;border-radius:999px;animation:pvs-tap 1s ease-in-out 1.6s infinite alternate}
.pvs.out{animation:pvs-out .22s ease-in both}
@keyframes pvs-in{from{opacity:0}to{opacity:1}}@keyframes pvs-out{to{opacity:0;transform:scale(1.04)}}
@keyframes pvs-l{from{transform:translateX(-100%)}to{transform:none}}@keyframes pvs-r{from{transform:translateX(100%)}to{transform:none}}
@keyframes pvs-figl{from{transform:translateX(-70%) scale(.9);opacity:0}to{transform:none;opacity:1}}@keyframes pvs-figr{from{transform:translateX(70%) scale(.9);opacity:0}to{transform:none;opacity:1}}
@keyframes pvs-run{from{transform:translateX(-240px)}to{transform:none}}
@keyframes pvs-beam{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}
@keyframes pvs-flash{0%{opacity:0}12%{opacity:.75}100%{opacity:0}}
@keyframes pvs-x{from{transform:translate(-50%,-50%) scale(3.2) rotate(-8deg);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
@keyframes pvs-shake{0%,100%{transform:none}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}
@keyframes pvs-drop{from{transform:translateY(-80px)}to{transform:none}}
@keyframes pvs-up{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
@keyframes pvs-upc{from{transform:translate(-50%,24px);opacity:0}to{transform:translateX(-50%);opacity:1}}
@keyframes pvs-pl{from{transform:translateX(-120%) skewX(-10deg)}to{transform:none}}@keyframes pvs-pr{from{transform:translateX(120%) skewX(10deg)}to{transform:none}}
@keyframes pvs-spark{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(var(--x,20px),calc(-110vh / var(--z, 1)));opacity:0}}
@keyframes pvs-marq{0%,12%{transform:translateX(0)}100%{transform:translateX(-100%)}}
@keyframes pvs-tap{from{filter:brightness(.85)}to{filter:brightness(1.2)}}
@media (orientation:landscape) and (max-height:500px){.pvs-who b{font-size:var(--fs-xl)}.pvs-ovr b{font-size:var(--fs-2xl)}.pvs-plate{max-width:min(300px,36%)}}
@media (orientation:portrait){.pvs-bar{flex-wrap:wrap;justify-content:center;row-gap:4px}.pvs-venue{margin-left:0}.pvs-who b{font-size:var(--fs-xl)}.pvs-comp{font-size:var(--fs-md)}}
/* (placas compactas en pantallas muy bajas: Safari con sus barras en el móvil tumbado) */
@media (orientation:landscape) and (max-height:340px){.pvs-plate{padding:4px}.pvs-who,.pvs-plate.rojo .pvs-who{padding:1px 10px 2px}.pvs-who b{font-size:var(--fs-lg)}.pvs-ovr{padding:2px 8px;min-width:48px}.pvs-ovr b{font-size:var(--fs-xl)}.pvs-st b{font-size:var(--fs-xs)}}
@media (prefers-reduced-motion:reduce){.pvs,.pvs *{animation:none!important}.pvs-flash{display:none}}
`;function qe(e={}){let t=e.covered||e.labrit,n=e.labrit?s(`#b05a8a`):e.stone?s(`#a99ac8`):s(`#6a5aa8`);return`<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M6 44h52l-8-10H14z" fill="#3a2a5e" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 34V14h22v20z" fill="${n}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 34L6 44V22l8-8z" fill="${n}" opacity=".8" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 31h22" stroke="#ff2bd6" stroke-width="2"/>`+(e.stone&&!e.labrit?`<path d="M14 20h22M14 26h22M25 14v6M20 20v6M30 20v6M25 26v5" stroke="rgba(0,0,0,.28)" stroke-width="1"/>`:``)+(t?`<path d="M2 16L32 4l30 12" fill="none" stroke="#ff7ac8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`:`<circle cx="52" cy="9" r="4" fill="#ff7ac8"/>`)+(e.wet&&!t?e.snow?`<g fill="#fff"><circle cx="44" cy="19" r="1.6"/><circle cx="50" cy="23" r="1.6"/><circle cx="56" cy="19" r="1.6"/></g>`:`<path d="M44 18l-2 5M50 20l-2 5M56 18l-2 5" stroke="#c9b2ff" stroke-width="2" stroke-linecap="round"/>`:``)+`<circle cx="40" cy="38" r="2.2" fill="#fff"/></svg>`}var Je=!1,Ye=.86,Xe=.92,Ze=.45,Qe=.33,$e=.3,et=(e,t)=>e?.naturalWidth&&e.naturalHeight?e.naturalWidth/e.naturalHeight:t;function tt(e,t=Ye){let n=e.querySelector(`:scope > :not(.mate)`),r=e.querySelector(`:scope > .mate`),i=!!n?.classList.contains(`kit`),a=!!n?.classList.contains(`duo`);return{main:n,mate:r,kit:i,duo:a,ms:t,a:i?.8:et(n,a?1:2/3),am:r?et(r,2/3)*t:0,face:i?.6:r?1-t+t*Qe:a?$e:Qe}}function nt(e,t,n,r,i){if(t.kit){Object.assign(t.main.style,{left:`${r}px`,right:`auto`,width:`${t.a*n}px`});return}let a=t.a*n,o=t.am*n;Object.assign(t.main.style,{left:`${r}px`,height:`${n}px`}),t.mate&&Object.assign(t.mate.style,{left:`${i<0?r-o*.55:r+a-o*Ze}px`,height:`${n*t.ms}px`})}function rt(e){let n=e.clientWidth,r=e.clientHeight;if(!n||!r)return;let i=t=>e.querySelector(t),a=r>n,o=e=>`${Math.round(e)}px`,s=getComputedStyle(i(`.pvs-safe`)),c=parseFloat(s.paddingLeft)||0,l=parseFloat(s.paddingRight)||0,u=i(`.pvs-top`),d=i(`.pvs-bar`),f=i(`.pvs-tick`),p=i(`.pvs-x`),m=i(`.pvs-mid`),h=i(`.pvs-mid .pvs-line`),g=i(`.pvs-lineb`),_={azul:i(`.pvs-fig.azul`),rojo:i(`.pvs-fig.rojo`)},v={azul:i(`.pvs-plate.azul`),rojo:i(`.pvs-plate.rojo`)},y={azul:i(`.pvs-side.azul`),rojo:i(`.pvs-side.rojo`)},b=[`azul`,`rojo`];if(g){g.hidden=!1;let e=[...d.children].reduce((e,t)=>e+t.scrollWidth,0)-10*(d.children.length-1);g.hidden=!a&&e>n-c-l-32,h&&(h.hidden=!g.hidden)}m.hidden=![...m.children].some(e=>!e.hidden);for(let e of b){for(let t of[`left`,`right`,`top`,`bottom`,`maxWidth`])v[e].style[t]=``;Object.assign(y[e].style,{width:``,left:``,right:``,clipPath:``}),_[e].style.clipPath=``}let x=(e,n)=>{m.classList.toggle(`stack`,e),Object.assign(m.style,{width:`max-content`,alignItems:``,textAlign:``});let r=m.hidden?0:Math.min(Math.ceil(t(m.getBoundingClientRect().width))+1,n);return m.style.width=`${r}px`,[r,m.hidden?0:m.offsetHeight]},S=f.offsetTop,C={azul:tt(_.azul,a?Xe:Ye),rojo:tt(_.rojo,a?Xe:Ye)};if(!a){let e=u.offsetTop+u.offsetHeight+8,t=Math.min(v.azul.offsetTop,v.rojo.offsetTop)-10,i=i=>Math.max(44,Math.min(150,Math.max(72,r*.28),n*.13/1.03,t-e-(i?i+12:0))),[a,s]=x(!0,n*.34);s&&i(s)<72&&([a,s]=x(!1,n*.34));let d=i(s);p.style.fontSize=o(d);let f=e+(t-e-d-(s?s+12:0))/2;p.style.top=o(f+d/2),Object.assign(m.style,{left:``,top:o(f+d+12)});let h=Math.max(p.offsetWidth,a)+32,g=n/2-h/2,y=(e,t)=>e.kit?(g-t)/e.a:e.mate?(g-Math.max(t,34))/(e.a*.97+e.am*.27):e.main?.classList.contains(`duo`)?(g-n*.02)*1.02/e.a:g*1.06/e.a,w=Math.min(y(C.azul,c),y(C.rojo,l),(S-e)/.66,(t-4-e)/Math.max(C.azul.face,C.rojo.face,.01));(C.azul.kit||C.rojo.kit)&&(w=Math.min(w,S-e));let T=w*.985<S-e?S-w*.985:e;for(let e of b){let t=C[e],r=_[e],i=e===`azul`?0:n/2+h/2,a=t.a*w,s=t.main?.classList.contains(`duo`);Object.assign(r.style,{left:o(i),top:o(T),width:o(g),height:o(w)});let c=t.mate?e===`azul`?g-a*.97:-a*.03:s?e===`azul`?n*.02+(g-n*.02-a)/2:(g-n*.02-a)/2:(g-a)/2;nt(r,t,w,c,e===`azul`?-1:1)}return}let[,w]=x(!1,n-32),T=u.offsetTop+u.offsetHeight+8;Object.assign(m.style,{left:``,top:o(T)});let E=T+(w?w+8:0),D=Math.max(56,Math.min(120,n*.26)),O=D/2+4,k=Math.round((E+S-O)/2),A=n*.07;Object.assign(y.azul.style,{width:`100%`,left:`0`,right:`0`,clipPath:`polygon(0 0,100% 0,100% ${o(k-A)},0 ${o(k+A)})`}),Object.assign(y.rojo.style,{width:`100%`,left:`0`,right:`0`,clipPath:`polygon(0 ${o(k+A)},100% ${o(k-A)},100% 100%,0 100%)`}),Object.assign(p.style,{fontSize:o(D),top:o(k)});let j=Math.min(n*.72,320);for(let e of b)v[e].style.maxWidth=o(j);let M=Math.max(v.azul.offsetHeight,v.rojo.offsetHeight);Object.assign(v.azul.style,{left:`auto`,right:o(16+l),bottom:`auto`,top:o(k-O-6-M)}),Object.assign(v.rojo.style,{right:`auto`,left:o(16+c),bottom:`auto`,top:o(S-10-M)});let N=k+O,P=e=>e.kit?1/e.a:1/(e.a+e.am*.55),F=n-32-c-l,I=Math.min((k-E)*1.55,(S-N)*1.55,F*P(C.azul),F*P(C.rojo),(k-O-6-M-4-E)/Math.max(C.azul.face,.01),(S-10-M-4-N)/Math.max(C.rojo.face,.01));for(let e of b){let t=C[e],r=_[e],i=e===`azul`?E:N,a=t.a*I;Object.assign(r.style,{left:`0`,top:o(i),width:o(n),height:o(I)}),e===`azul`&&(r.style.clipPath=`polygon(0 ${o(-E)},100% ${o(-E)},100% ${o(k-A-E)},0 ${o(k+A-E)})`),nt(r,t,I,e===`azul`?16+c:n-16-l-a,e===`azul`?1:-1)}}var it=(e,t)=>`<div class="pvs-plate ${t}">${e.ovr==null?`<span></span>`:`<div class="pvs-ovr"><b>${n(e.ovr)}</b><small>${n(e.ovrLabel||`Media`)}</small></div>`}
  <div class="pvs-who"><b>${n(e.name)}</b><small>${n(e.sub||``)}</small>${e.stats?.length?`<div class="pvs-st">${e.stats.map(e=>`<span>${n(e.k)}<b>${n(e.v)}</b></span>`).join(``)}</div>`:``}${e.arq?.length?`<div class="pvs-arq">${e.arq.filter(e=>e.k!==`mano`).map(e=>`<span class="${e.k}" title="${n(e.what||``)}">${e.icon||``}${n(e.t)}</span>`).join(``)}</div>`:``}</div></div>`,at=(e,t)=>{if(e.figHtml)return`<div class="pvs-fig ${t}"><div class="kit">${e.figHtml}</div></div>`;let n=e.matePf?e.matePf.replace(`class="pf`,`class="pf mate`):e.mateImg?`<img class="mate" src="${e.mateImg}" alt="">`:``;return`<div class="pvs-fig ${t}">${t===`rojo`?n:``}${e.pf||`<img src="${e.img}" alt="">`}${t===`azul`?n:``}</div>`};function ot(e,t){if(!Je){let e=document.createElement(`style`);e.id=`pvs-style`,e.textContent=Ke,document.head.appendChild(e),Je=!0}return new Promise(r=>{let i=document.createElement(`div`);i.className=`pvs`,i.setAttribute(`role`,`dialog`),i.setAttribute(`aria-label`,`${t.you.name} VS ${t.rival.name}`),i.innerHTML=`<div class="pvs-side azul"></div><div class="pvs-side rojo"></div><div class="pvs-sparks" aria-hidden="true">${Array.from({length:22},(e,t)=>`<i style="left:${(t*37+11)%100}%;--d:${(t*.29%3).toFixed(2)}s;--t:${2.4+t%5*.5}s;--x:${(t%2?1:-1)*(10+t*7%40)}px"></i>`).join(``)}</div>
      ${at(t.you,`azul`)}${at(t.rival,`rojo`)}
      <div class="pvs-top"><div class="pvs-bar">${t.comp?`<span class="pvs-comp">${n(t.comp)}</span>`:``}${t.venue?`<span class="pvs-venue">${t.venueIcon||(t.cond?qe(t.cond):``)}${n(t.venue)}</span>`:``}${t.line?`<span class="pvs-lineb" hidden>${n(t.line)}</span>`:``}</div></div>
      <div class="pvs-x" aria-hidden="true">VS</div>
      <div class="pvs-mid">${t.line?`<div class="pvs-line">${n(t.line)}</div>`:``}${t.tags?.length?`<div class="pvs-tags">${t.tags.slice(0,3).map(e=>`<span title="${n(e.what||``)}"><b>${n(e.name)}</b></span>`).join(``)}</div>`:``}</div>
      ${it(t.you,`azul`)}${it(t.rival,`rojo`)}
      <div class="pvs-tick"><div class="q">${t.quote?`<span><em>${n(t.quoteBy||t.rival.name)}</em>«${n(t.quote)}»</span>`:``}</div><div class="pvs-tap">${n(t.tap||``)}</div></div>
      <div class="pvs-flash"></div><div class="pvs-safe" aria-hidden="true"></div>`,e.appendChild(i);let a=()=>{try{rt(i)}catch{}};a(),document.fonts?.ready.then(a);for(let e of i.querySelectorAll(`.pvs-fig img`))e.complete||e.addEventListener(`load`,a,{once:!0});addEventListener(`resize`,a),requestAnimationFrame(()=>{let e=i.querySelector(`.pvs-tick .q`),t=e?.firstElementChild;t&&t.offsetWidth>e.clientWidth&&(e.classList.add(`run`),e.style.setProperty(`--mt`,`${Math.max(8,t.offsetWidth/60).toFixed(1)}s`))});let o=setTimeout(()=>{i.classList.add(`shake`);try{t.onSlam?.()}catch{}},600),s=!1,c=()=>{s||(s=!0,clearTimeout(u),clearTimeout(o),removeEventListener(`keydown`,l,!0),removeEventListener(`resize`,a),i.classList.add(`out`),setTimeout(()=>i.remove(),230),r())},l=e=>{e.stopImmediatePropagation(),e.preventDefault(),c()},u=setTimeout(c,t.ms||window.__vsMs||5500);setTimeout(()=>{s||(i.addEventListener(`pointerdown`,c),addEventListener(`keydown`,l,!0))},600)})}var st=`.champ{position:fixed;inset:0;z-index:6000;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 42%,#4a1a6e 0%,#1a0a30 55%,#07030f 100%);font-family:'MZ Texto',sans-serif;color:#fff;animation:chIn .4s ease-out}
.champ.out{opacity:0;transition:opacity .5s}
.champ canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ch-rays{position:absolute;left:50%;top:42%;width:calc(240vmax / var(--z, 1));height:calc(240vmax / var(--z, 1));margin:calc(-120vmax / var(--z, 1)) 0 0 calc(-120vmax / var(--z, 1));background:repeating-conic-gradient(from 0deg,rgba(255,122,200,.16) 0 6deg,transparent 6deg 18deg);animation:chSpin 18s linear infinite;mask-image:radial-gradient(circle,#000 0,transparent 42%);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 42%)}
.ch-box{position:relative;display:grid;justify-items:center;gap:8px;text-align:center;padding:16px;max-width:min(560px,calc(92vw / var(--z, 1)))}
.ch-obj{width:min(260px,calc(52vmin / var(--z, 1)));height:auto;filter:drop-shadow(0 0 30px rgba(255,210,80,.55)) drop-shadow(0 14px 18px rgba(0,0,0,.5));animation:chDrop 1.4s cubic-bezier(.2,1.4,.4,1) both, chFloat 3s ease-in-out 1.4s infinite}
.ch-kick{font:900 var(--fs-sm)/1.15 'MZ Texto',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#ff7ac8;animation:chUp .6s .9s both}
.ch-title{margin:0;font:400 min(clamp(48px,calc(11vmin / var(--z, 1)),96px),calc(13.5vw / var(--z, 1)))/1 'MZ Display','MZ Texto',sans-serif;letter-spacing:.04em;background:linear-gradient(180deg,#fff6c8,#ff9bd8 55%,#e08a12);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #7a3a08) drop-shadow(0 10px 24px rgba(0,0,0,.5));animation:chPop .9s 1.1s cubic-bezier(.2,1.6,.4,1) both}
.ch-name{font:900 var(--fs-xl)/1.15 'MZ Texto',sans-serif;animation:chUp .6s 1.6s both}
.ch-sub{font:700 var(--fs-sm)/1.3 'MZ Texto',sans-serif;color:#e6dcff;animation:chUp .6s 1.9s both;text-wrap:balance}
.ch-score{display:inline-flex;gap:8px;align-items:center;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.1);box-shadow:none;font:900 var(--fs-lg)/1.15 'MZ Texto',sans-serif;font-variant-numeric:tabular-nums;animation:chUp .6s 2.1s both}
.ch-btn{margin-top:8px;min-width:220px;min-height:48px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffc2ec,#f2b92e);color:#2a0638;font:900 var(--fs-lg)/1.15 'MZ Texto',sans-serif;box-shadow:0 6px 0 #a87a12,0 12px 24px rgba(0,0,0,.35);cursor:pointer;animation:chUp .6s 2.6s both}
@keyframes chIn{from{opacity:0}}@keyframes chSpin{to{transform:rotate(360deg)}}
@keyframes chDrop{0%{transform:translateY(calc(-70vh / var(--z, 1))) rotate(-25deg) scale(.6)}70%{transform:translateY(0) rotate(4deg) scale(1.08)}100%{transform:none}}
@keyframes chFloat{50%{transform:translateY(-8px)}}
@keyframes chPop{0%{transform:scale(.2);opacity:0}100%{transform:none;opacity:1}}
@keyframes chUp{from{transform:translateY(16px);opacity:0}}
@media (orientation:landscape) and (max-height:520px){.ch-box{grid-template-columns:auto 1fr;column-gap:24px;text-align:left;justify-items:start;max-width:calc(94vw / var(--z, 1))}.ch-obj{grid-row:1/span 6;width:min(200px,calc(40dvh / var(--z, 1)))}.ch-title{font-size:var(--fs-display)}.ch-name{font-size:var(--fs-lg)}.ch-btn{min-height:44px}}`;function ct(e,t,n=!1){let r=e.getContext(`2d`),i=Math.min(2,devicePixelRatio||1),a=0,o=0,s=()=>{a=e.width=innerWidth*i,o=e.height=innerHeight*i};s(),addEventListener(`resize`,s);let c=[],l=[],u=performance.now(),d=u,f=0,p=.5,m=e=>{for(let n=0;n<e;n++)c.push({x:Math.random()*a,y:-20*i-Math.random()*o*.6,vx:(Math.random()-.5)*80*i,vy:(60+Math.random()*120)*i,a:Math.random()*6.3,va:(Math.random()-.5)*10,w:(6+Math.random()*6)*i,h:(3+Math.random()*4)*i,c:t[Math.random()*t.length|0],ph:Math.random()*6.3})},h=()=>{let e=a*(.15+Math.random()*.7),n=o*(.12+Math.random()*.35),r=t[Math.random()*t.length|0];for(let t=0;t<60;t++){let a=t/60*6.283,o=(120+Math.random()*160)*i;l.push({x:e,y:n,vx:Math.cos(a)*o,vy:Math.sin(a)*o,life:1.2+Math.random()*.5,t:0,c:r})}};m(n?70:160);let g=e=>{let t=Math.min(.05,(e-d)/1e3),s=(e-u)/1e3;d=e,r.clearRect(0,0,a,o),s<6&&Math.random()<.5&&m(3),!n&&(p-=t)<=0&&s<9&&(h(),p=.45+Math.random()*.6);for(let e=c.length-1;e>=0;e--){let n=c[e];if(n.x+=(n.vx+Math.sin(s*3+n.ph)*30*i)*t,n.y+=n.vy*t,n.a+=n.va*t,n.y>o+30){c.splice(e,1);continue}r.save(),r.translate(n.x,n.y),r.rotate(n.a),r.scale(1,Math.abs(Math.cos(n.a*1.7))+.15),r.fillStyle=n.c,r.fillRect(-n.w/2,-n.h/2,n.w,n.h),r.restore()}r.globalCompositeOperation=`lighter`;for(let e=l.length-1;e>=0;e--){let n=l[e];if(n.t+=t,n.t>n.life){l.splice(e,1);continue}n.vx*=.985,n.vy=n.vy*.985+90*i*t;let a=n.x,o=n.y;n.x+=n.vx*t,n.y+=n.vy*t;let s=1-n.t/n.life;r.strokeStyle=n.c,r.globalAlpha=s,r.lineWidth=2.4*i,r.beginPath(),r.moveTo(a,o),r.lineTo(n.x,n.y),r.stroke()}r.globalAlpha=1,r.globalCompositeOperation=`source-over`,f=requestAnimationFrame(g)};return f=requestAnimationFrame(g),()=>{cancelAnimationFrame(f),removeEventListener(`resize`,s)}}function lt(e){try{e?.fanfare?.();let t=e?.ctx,n=e?.sfx;if(!t||!n)return;let r=5.5,i=t.createBuffer(1,t.sampleRate*r,t.sampleRate),a=i.getChannelData(0);for(let e=0;e<a.length;e++){let n=e/t.sampleRate,i=Math.min(1,n/.6)*Math.min(1,(r-n)/1.6);a[e]=(Math.random()*2-1)*i*(.55+.45*(Math.random()<.02))}let o=t.createBufferSource();o.buffer=i;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=900,s.Q.value=.5;let c=t.createGain();c.gain.value=.35,o.connect(s),s.connect(c),c.connect(n),o.start();for(let t=0;t<40;t++)e.noiseBurst?.(.03,2200+Math.random()*1500,1.5,.12,n,.4+Math.random()*4)}catch{}}function ut({kind:e=`pelota`,title:t,kicker:r,name:i=``,sub:a=``,score:c=``,sound:l=null,button:u=`¡Zorionak!`}={}){if(window.__autoWin)return Promise.resolve();if(!document.getElementById(`champ-css`)){let e=document.createElement(`style`);e.id=`champ-css`,e.textContent=st,document.head.appendChild(e)}let d=e===`futbol`?[`#d6001c`,`#ffffff`,`#0a2a6b`,s(`#ff9bd8`)]:[`#c8222a`,`#ffffff`,s(`#ff9bd8`),`#2f7d4a`];return new Promise(s=>{let f=document.createElement(`div`);f.className=`champ`,f.innerHTML=`<div class="ch-rays"></div><canvas></canvas><div class="ch-box">${o(e===`futbol`?`trophy`:`txapela`,260,`ch-obj`)}
      <div class="ch-kick">${n(r||(e===`futbol`?`Liga Navarra`:`Torneo de mano`))}</div>
      <h1 class="ch-title">${n(t||(e===`futbol`?`¡Campeones!`:`¡Txapeldun!`))}</h1>
      ${i?`<div class="ch-name">${n(i)}</div>`:``}${a?`<div class="ch-sub">${n(a)}</div>`:``}${c?`<div class="ch-score">${n(c)}</div>`:``}
      <button class="ch-btn">${n(u)}</button></div>`,document.body.appendChild(f);let p=ct(f.querySelector(`canvas`),d);lt(l),setTimeout(()=>l?.ui?.(`coin`),1150);let m=f.querySelector(`.ch-btn`),h=!1;setTimeout(()=>{h=!0,m.focus({preventScroll:!0})},2600);let g=()=>{h&&(h=!1,removeEventListener(`keydown`,_,!0),f.classList.add(`out`),setTimeout(()=>{p(),f.remove(),s()},500))},_=e=>{[`enter`,` `,`e`,`escape`].includes(e.key.toLowerCase())&&(e.preventDefault(),e.stopImmediatePropagation(),g())};addEventListener(`keydown`,_,!0),m.onclick=g})}export{p as C,f as S,l as T,le as _,ot as a,ee as b,Be as c,we as d,J as f,be as g,ve as h,qe as i,Ie as l,K as m,ct as n,We as o,oe as p,ut as r,Ve as s,lt as t,Pe as u,U as v,m as w,d as x,te as y};