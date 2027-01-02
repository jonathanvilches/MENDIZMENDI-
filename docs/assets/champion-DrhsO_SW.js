import{t as e}from"./quality-SvyGDkOY.js";import{s as t}from"./clave-CSv-lFFO.js";import{n}from"./html-DmBJBSBf.js";import{$s as r,Kl as i,Qs as a,Ul as o,Zs as s,ds as c,kl as l,tc as u}from"./index-w16HwQW9.js";import{n as d,t as f}from"./fitlabel-BBt_qjfY.js";import{r as p,t as m}from"./guia-DK30vBfP.js";function h(e,t,n=`button`){let r=null;e.addEventListener(`pointerdown`,e=>{r=e.target.closest(n)}),e.addEventListener(`pointercancel`,()=>{r=null}),e.addEventListener(`pointerup`,i=>{let a=i.target.closest(n),o=a&&a===r&&e.contains(a);r=null,o&&t(a,i)}),e.addEventListener(`click`,r=>{if(r.detail!==0)return;let i=r.target.closest(n);i&&e.contains(i)&&t(i,r)})}var g=(e,t=``)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"${t}>${e}</svg>`,_={seguir:g(`<path d="M5 12h13M13 6l6 6-6 6"/>`),descanso:g(`<path d="M9.6 2.7h4.8M12 2.7v3M18.2 6.4l1.5 1.5" stroke-width="2.4"/><circle cx="12" cy="13.6" r="8" fill="#fff" stroke="none"/><path d="M12 9.3v4.3l2.8 1.7" stroke="#10201a" stroke-width="2.2"/>`),camara:g(`<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3v10H4z"/><circle cx="12" cy="13.3" r="3.2"/>`),ojo:g(`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>`),fichas:g(`<rect x="3.5" y="5" width="10" height="14" rx="1.5"/><path d="M16.5 7.5l3.4 1-3 11.2-4.6-1.2"/>`),tactica:g(`<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M12 4.5v15M8 9.5h.01M8 14.5h.01M16 12h.01"/>`),tele:g(`<rect x="2.5" y="4.5" width="19" height="12.5" rx="2"/><path d="M8 20.5h8"/>`),cambios:g(`<path d="M7 4v14M3.5 14.5 7 18l3.5-3.5M17 20V6M13.5 9.5 17 6l3.5 3.5"/>`),controles:g(`<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01"/>`),salir:g(`<path d="M10 4.5H5.5v15H10M14 8l4 4-4 4M18 12H9"/>`),cerrar:g(`<path d="M6 6l12 12M18 6 6 18"/>`,` stroke-width="2.8"`)},v=(e,t=`Cerrar`)=>`<div class="pz-cab"><h2 class="pz-tit">${e}</h2><button type="button" class="pz-x" aria-label="${t}">${_.cerrar}</button></div>`,y=({cls:e=``,titulo:t,sub:n=``,ico:r=_.seguir,extra:i=``,attrs:a=``})=>`<button type="button" class="pz-fila ${e}" ${a}><span class="pz-tx"><b>${t}</b><small>${n}</small></span>${i}<i class="pz-ico" aria-hidden="true">${r}</i></button>`,b=e=>e==null?``:`<i class="pz-res ${e?`si`:`no`}" aria-hidden="true">${e?g(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`,` stroke-width="3.2"`):g(`<path d="M7 7l10 10M17 7 7 17"/>`,` stroke-width="3"`)}</i>`,x=11,S=.5,C=3,w=/^[IVX]+$/,T=e=>String(e??``).replace(/\s*\([^)]*\)/g,``).split(` · `).filter(Boolean);function E(e,t,n){if(n(e)<=t)return e;let r=e.split(` `),i=r.length>1&&w.test(r.at(-1))?` `+r.pop():``,a=r.join(` `);if(r.length>1&&!i){for(let e of[`${r[0]} ${r[1][0]}.`,r[0]])if(n(e)<=t)return e}let o=i?a:r[0],s=o;for(let e=o.length-1;e>=1&&(s=`${o.slice(0,e).trimEnd()}.${i}`,!(n(s)<=t));e--);return s}function D(e,t){let n=e.split(` `);if(n.length<2)return null;let r=n.slice(1).map((e,t)=>[n.slice(0,t+1).join(` `),n.slice(t+1).join(` `)]),i=e=>Math.max(...e.map(t));return r.sort((e,t)=>i(e)-i(t))[0]}function O(e,t,{letra:n,alto:r,ancho:i,minima:a=x}){let o=e.map(T),s=Math.min(n,Math.floor((r-C)/2)),c=t.map(e=>Math.max(1,e-S)),l=(e,t)=>c[t]/Math.max(...e.map(i)),u=e=>Math.floor(e*10)/10,d=o.every(e=>e.length<2),f=o.map(e=>[e.join(` `)]),p=d?Math.min(n,...f.map(l)):0,m=o.map((e,t)=>{if(e.length>1)return e;let n=D(e[0]||``,i);return n&&l(f[t],t)<s&&l(n,t)>l(f[t],t)?n:f[t]}),h=Math.min(s,...m.map(l));return p>=a&&p>=h?{letra:u(p),lados:f}:h>=a?{letra:u(h),lados:m}:{letra:a,lados:o.map((e,t)=>{let n=c[t]/a,r=e.length>1?e:D(e[0]||``,i);return r&&r.every(e=>i(e)<=n)?r:e.map(e=>E(e,n,i))})}}var k=`#f5f1e6`,A=`#cfc5aa`,j=`#b08a52`,ee=`#8a744c`,te=`#2a2420`,M=k,N=.27,P=2*Math.sqrt(N*.73),F=e=>[.73*Math.cos(e)+N*Math.cos(3*e),.73*Math.sin(e)-N*Math.sin(3*e),P*Math.sin(2*e)];function I(e){let[t,n,r,i]=[Math.cos(-.6),Math.sin(-.6),Math.cos(.3),Math.sin(.3)],a=[],o=[];for(let e=0;e<176;e++){let[o,s,c]=F(e/176*Math.PI*2),l=s*r+c*i,u=c*r-s*i;a.push([l,o*t-u*n,o*n+u*t])}let s=null;for(let t=0;t<=176;t++){let[n,r,i]=a[t%176],c=a[(t+1)%176];if(i<.05){s=null;continue}s||o.push(s=[]);let l=c[0]-n,u=c[1]-r,d=Math.hypot(l,u)||1,f=(t%2?1:-1)*e*Math.min(1,i*1.6);s.push([n-u/d*f,-(r+l/d*f)])}return o}var L=null,R=(e,t,n)=>{let r=Math.imul(e,374761393)^Math.imul(t,668265263)^Math.imul(n,1274126177);return r=Math.imul(r^r>>>13,1103515245),((r^r>>>16)>>>0)/4294967296},z=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=(e,t,n)=>e+(t-e)*n;return f(f(f(R(r,i,a),R(r+1,i,a),l),f(R(r,i+1,a),R(r+1,i+1,a),l),u),f(f(R(r,i,a+1),R(r+1,i,a+1),l),f(R(r,i+1,a+1),R(r+1,i+1,a+1),l),u),d)},B=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function ne(){if(L)return L;let t=e===`low`?512:1024,n=t/2,r=t*n,i=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),a=new Float32Array(r*3),o=new Float32Array(r),s=new Float32Array(r).fill(9),c=new Float32Array(r),l=new Float32Array(r),u=.11,d=1600,f=[];for(let e=0;e<=d;e++){let[t,n,r]=F(e/d*Math.PI*2),i=Math.hypot(t,n,r);f.push([t/i,r/i,n/i])}let p=0,m=f.map((e,t)=>t?p+=Math.hypot(e[0]-f[t-1][0],e[1]-f[t-1][1],e[2]-f[t-1][2]):0),h=(e,r)=>{let i=(e+.5)/t*Math.PI*2,a=(r+.5)/n*Math.PI,o=Math.sin(a);return[-Math.cos(i)*o,Math.cos(a),Math.sin(i)*o]},g=new Float32Array(r*3);for(let e=0;e<n;e++)for(let n=0;n<t;n++)g.set(h(n,e),(e*t+n)*3);for(let e=0;e<d;e++){let r=f[e],i=f[e+1],a=i[0]-r[0],o=i[1]-r[1],d=i[2]-r[2],p=Math.hypot(a,o,d),h=(o*r[2]-d*r[1])/p,_=(d*r[0]-a*r[2])/p,v=(a*r[1]-o*r[0])/p,y=Math.acos(r[1]),b=(Math.atan2(r[2],-r[0])+Math.PI*2)%(Math.PI*2),x=y/Math.PI*n,S=b/(Math.PI*2)*t,C=Math.ceil(u/Math.PI*n),w=Math.ceil(C/Math.sin(y))+1;for(let i=Math.max(0,Math.floor(x-C));i<=Math.min(n-1,x+C);i++)for(let n=Math.floor(S-w);n<=S+w;n++){let a=i*t+(n%t+t)%t,o=a*3,u=g[o]-r[0],d=g[o+1]-r[1],f=g[o+2]-r[2],p=Math.sqrt(u*u+d*d+f*f);p<s[a]&&(s[a]=p,c[a]=u*h+d*_+f*v,l[a]=m[e])}}let _=i(k),v=[230,219,194],y=[180,172,150],b=[150,176,156],x=i(j),S=i(ee),C=[142,128,98],w=Math.round(p/.15);for(let e=0;e<r;e++){let t=e*3,n=g[t],r=g[t+1],i=g[t+2],d=[_[0],_[1],_[2]],f=(e,t)=>{for(let n=0;n<3;n++)d[n]+=(e[n]-d[n])*t},m=z(n*1.5+9,r*1.5+4,i*1.5+2),h=z(n*5+31,r*5+7,i*5+19)*.6+z(n*14+3,r*14+40,i*14+8)*.4,T=z(n*1.9+51,r*1.9+17,i*1.9+33),E=z(n*58+5,r*58+60,i*58+70),D=z(n*90+80,r*90+12,i*90+44);f(v,.55*B(.3,.8,m)),f(y,.2*B(.52,.8,h)),f(b,.42*B(.66,.86,T)*B(.3,.62,h)),f(C,.34*B(.72,.9,E)*B(.34,.66,m*.5+h*.5));let O=(D-.5)*.02-.05*B(.72,.9,E),k=s[e];if(k<u){let t=c[e],n=l[e]/p*Math.PI*2*w,r=.021*Math.asin(.98*Math.sin(n))/1.37,i=1-B(.0075,.0155,Math.abs(t-r)),a=1-B(.01,.032,Math.abs(t-r)),o=B(0,.014,Math.abs(t))*(1-B(.02,.05,Math.abs(t)))*(.72+.28*Math.sin(n)*-Math.sign(t));f(v,.45*(1-B(.03,u,k))),f(S,.34*a),f(_,.3*o*(1-i)),f(x,.9*i*(.86+.28*D)),O+=.7*o-.35*a+.85*i}let A=1+(D-.5)*.03;a[t]=d[0]*A,a[t+1]=d[1]*A,a[t+2]=d[2]*A,o[e]=O}let T=(e,r,i,o)=>{if(r=Math.round(r),r<0||r>=n)return;let s=(r*t+(Math.round(e)%t+t)%t)*3;for(let e=0;e<3;e++)a[s+e]+=(i[e]-a[s+e])*o},E=t/512;for(let e=0;e<22;e++){let r=R(e,1,5)*t,i=n*(.22+R(e,2,5)*.56),a=R(e,3,5)*Math.PI,o=(3+R(e,4,5)*9)*E;for(let e=0;e<=o;e+=.7)T(r+Math.cos(a)*e,i+Math.sin(a)*e,y,.4*(1-e/o))}let D=i(te),O=t*.47,A=n*.52;for(let e=-6*E;e<=6*E;e++)for(let t=-6*E;t<=6*E;t++){let n=Math.min(Math.abs(t)<=4.6*E?Math.abs(e+t*.12):9,Math.abs(e)<=4.2*E?Math.abs(t-e*.1):9)/E,r=Math.max(0,Math.min(1,1.25-n))*.82;r&&T(O+t,A+e,D,r)}let M=new Uint8Array(r*4),N=new Uint8Array(r*4),P=t/512*.9;for(let e=0;e<n;e++){let r=Math.max(.2,Math.sin((e+.5)/n*Math.PI));for(let i=0;i<t;i++){let s=(e*t+i)*3,c=((n-1-e)*t+i)*4,l=(o[e*t+(i+1)%t]-o[e*t+(i+t-1)%t])*P/r,u=(o[Math.max(0,e-1)*t+i]-o[Math.min(n-1,e+1)*t+i])*P,d=Math.hypot(l,u,1);for(let e=0;e<3;e++)M[c+e]=Math.max(0,Math.min(255,a[s+e]));M[c+3]=255,N[c]=127.5-l/d*127.5,N[c+1]=127.5-u/d*127.5,N[c+2]=127.5+127.5/d,N[c+3]=255}}return L={px:M,rl:N,W:t,H:n}}function V(e,t,n){let r=new e.DataTexture(t,L.W,L.H,e.RGBAFormat);return n&&(r.colorSpace=e.SRGBColorSpace),r.magFilter=e.LinearFilter,r.minFilter=e.LinearMipmapLinearFilter,r.generateMipmaps=!0,r.wrapS=e.RepeatWrapping,r.anisotropy=4,r.needsUpdate=!0,r}function re(e,t,n=t=>new e.MeshStandardMaterial(t)){let r=e,i=new r.Group,{px:a,rl:o}=ne(),s=n({color:`#ffffff`,map:V(r,a,!0),normalMap:V(r,o,!1),roughness:.6,metalness:0,emissive:`#000000`});s.emissiveMap=s.map;let c=new r.Mesh(new r.SphereGeometry(t,40,28),s);return c.castShadow=!0,i.add(c),{group:i,mat:s}}var ie=0;function ae(e=``){let t=`bc`+ ++ie,n=I(.035).map(e=>e.map(([e,t],n)=>(n?`L`:`M`)+(16+13*e).toFixed(1)+` `+(16+13*t).toFixed(1)).join(``)).join(``);return`<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="${t}" cx="38%" cy="32%" r="74%"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="${k}"/><stop offset="1" stop-color="${A}"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#${t})"${e?` stroke="${e}" stroke-width="2.5"`:``}/><path d="${n}" stroke="${j}" stroke-width=".6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`}function oe(e,t,n,r){let i=e.createRadialGradient(t-r*.3,n-r*.4,r*.1,t,n,r*1.1);i.addColorStop(0,`#fffdf6`),i.addColorStop(.6,k),i.addColorStop(1,A),e.fillStyle=i,e.beginPath(),e.arc(t,n,r,0,Math.PI*2),e.fill(),e.strokeStyle=j,e.lineWidth=r*.05,e.lineCap=e.lineJoin=`round`,e.beginPath();for(let i of I(.03))i.forEach(([i,a],o)=>e[o?`lineTo`:`moveTo`](t+i*r,n+a*r));e.stroke()}var se={pause:`<path d="M8 5v14M16 5v14"/>`,menu:`<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15" stroke-width="2.8"/>`,descanso:`<path d="M9.6 2.7h4.8M12 2.7v3M18.2 6.4l1.5 1.5" stroke-width="2.4"/><circle cx="12" cy="13.6" r="8" fill="#fff" stroke="none"/><path d="M12 9.3v4.3l2.8 1.7" stroke="#10201a" stroke-width="2.2"/>`,pelota:`<circle cx="12" cy="12" r="9.2" fill="#fff" stroke="none"/><path d="M7 5.3c2.6 4 2.6 9.4 0 13.4M17 5.3c-2.6 4-2.6 9.4 0 13.4" stroke="#10201a" stroke-width="1.7"/>`,close:`<path d="M6 6l12 12M18 6 6 18"/>`,back:`<path d="M15 5l-7 7 7 7"/>`,play:`<path d="M8 5.5v13l10.5-6.5z"/>`,hand:`<path d="M8 12.5V6.2a1.4 1.4 0 0 1 2.8 0V11M10.8 10.5V4.8a1.4 1.4 0 0 1 2.8 0v5.7M13.6 10.8V6.2a1.4 1.4 0 0 1 2.8 0V14c0 3.6-2 6-5 6-2.6 0-3.8-1.2-5-3.4l-1.8-3.2a1.4 1.4 0 0 1 2.3-1.5L8 13.4"/>`,slide:`<path d="M2.5 17.5h11M10.5 14.5l3 3-3 3"/><circle cx="19" cy="17.5" r="2.3"/>`,globo:`<path d="M3.5 18.5C5.5 8 14 4.5 18.8 11"/><circle cx="19.3" cy="14.6" r="2.3"/>`,sprint:`<path d="M6 6.5l5.5 5.5L6 17.5M12.5 6.5l5.5 5.5-5.5 5.5"/>`,shoot:`<circle cx="15" cy="12" r="5"/><path d="M3.5 9.5h5M2.5 12h6M3.5 14.5h5"/>`,pass:`<path d="M5.5 18.5L18.5 5.5"/><path d="M10 5.5h8.5V14"/>`,swap:`<path d="M4.5 9h14l-3.5-3.5M19.5 15h-14l3.5 3.5"/>`,tackle:`<circle cx="16.5" cy="12" r="3.5"/><path d="M11 12H3.5M6.5 9l-3 3 3 3"/>`,dive:`<path d="M4 18c3.5-6.5 8.5-9.5 14-9.5"/><circle cx="19" cy="8.5" r="2"/>`},H=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${se[e]}</svg>`,U=e=>e===`rojo`?`rojo`:`azul`;function ce({titulo:e,gana:t,pierde:r,frase:i=``,sobre:a=``,fiesta:o=!1,dicho:s=``}){let c=e.trim().split(` `),l=c.pop(),u=c.join(` `),d=document.createElement(`div`);d.className=`pel-fin ${U(t?.col)}${o?` fiesta`:``}`,d.setAttribute(`role`,`status`),d.setAttribute(`aria-label`,s||e);let f=+t?.tantos||0,p=Math.max(0,f-6),m=Array.from({length:f-p+1},(e,t)=>`<u>${p+t}</u>`).join(``),h=Math.max(...[t?.nombre,r?.nombre,i].map(e=>(e||``).length)),g=r?`<span class="pf-n"><b>${n(t.nombre)}</b></span><span class="pf-m ${U(t.col)}"><s style="--k:${f-p}">${m}</s></span><span class="pf-m ${U(r.col)}">${n(r.tantos)}</span><span class="pf-n p"><b>${n(r.nombre)}</b></span>`:i?`<span class="pf-n"><b>${n(i)}</b></span>`:``,_=o?Array.from({length:22},(e,t)=>`<i style="--x:${(t*37+11)%100};--d:${t*53%90/100}s;--v:${(2.3+t*29%13/10).toFixed(1)}s;--g:${(t%2?1:-1)*(260+t*71%420)}deg;--t:${.7+t*17%7/10}"></i>`).join(``):``;return d.innerHTML=`<div aria-hidden="true"><div class="pf-x"><i></i><i></i><i></i></div>${_?`<div class="pf-pp">${_}</div>`:``}
    <div class="pf-g"><div class="pf-ba"><i class="s1"></i><i class="s2"></i></div>
    <h3 class="pf-t" style="--n:${l.length}">${u?`<span class="pf-l1">${n(u)}</span>`:``}<span class="pf-l2">${n(l)}</span></h3>
    ${a?`<div class="pf-s">«${n(a)}»</div>`:``}${g?`<div class="pf-r${r?` ${U(t.col)}`:` solo`}" style="--n:${h}">${g}</div>`:``}</div></div>`,d}function le(e,t=``){let r=document.createElement(`div`);return r.className=`pel-wipe`+(e?` sale`:``),r.setAttribute(`aria-hidden`,`true`),r.innerHTML=`<div class="pw-f">${[0,1,2,3,4,5].map(e=>`<i class="b${e+1}"></i>`).join(``)}</div>
    <div class="pw-l"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="pw-c"><span class="pw-o"></span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#f6f1e7"/><path d="M14 9C26 22 26 42 14 55M50 9C38 22 38 42 50 55" fill="none" stroke="#a8977a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2.4 3.6"/></svg>
    ${e||!t?``:`<div class="pw-t" style="--n:${t.length}">${n(t)}</div>`}</div>`,r}var W=`var(--pel-display,'MZ Display','MZ Texto',sans-serif)`,G=`var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif`,ue=`
/* EL FINAL: --u, la medida de todo (una centésima del alto, sin pasarse del ancho); --c, el color de quien gana; --aire, lo que se deja alrededor de cada palabra que se mueve */
.pel-fin{--u:min(calc(1vh / var(--z,1)),calc(.6vw / var(--z,1)));--w:calc(1vw / var(--z,1));--c:#4a3df0;--c2:#2a1bb0;position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;color:#fff}
.pel-fin.rojo{--c:#e0147e;--c2:#8f0c62}
.pel-root.con-fin :is(.pel-top,.pel-com){visibility:hidden}.pel-root.paneled .pel-fin{visibility:hidden}
.pf-g{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*8);display:flex;flex-direction:column;align-items:center}
/* (la banda: el color de quien gana, que sale de la oscuridad por los lados, por arriba y por abajo; y una luz ancha que la recorre despacio) */
.pf-ba{position:absolute;left:0;right:0;top:calc(var(--u)*-7);bottom:calc(var(--u)*-13);overflow:hidden;animation:pf-ve .5s ease-out both;-webkit-mask:linear-gradient(transparent,#000 26%,#000 70%,transparent);mask:linear-gradient(transparent,#000 26%,#000 70%,transparent)}
.pf-ba i{position:absolute;top:0;bottom:0}
.pf-ba .s1{left:0;right:0;background:linear-gradient(90deg,rgba(18,7,51,.5),var(--c2) 22%,var(--c) 50%,var(--c2) 78%,rgba(18,7,51,.5));animation:pf-abre .8s cubic-bezier(.16,1,.3,1) both;will-change:transform}
.pf-ba .s2{left:-60%;width:60%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.05) 25%,rgba(255,255,255,.2) 50%,rgba(255,255,255,.05) 75%,transparent);animation:pf-luz 2.6s .5s cubic-bezier(.4,0,.6,1) 2 both;will-change:transform}
.pf-t{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;font:italic 400 calc(var(--u)*10)/1 ${W};text-transform:uppercase;white-space:nowrap}
.pf-l1,.pf-l2,.pw-t{--aire:.34em;display:block;padding:.2em var(--aire);margin:-.2em calc(var(--aire)*-1);will-change:transform}
.pf-l1{color:#ffd36a;font-size:calc(var(--u)*8.6);text-shadow:0 .03em .1em rgba(12,3,36,.7);animation:pf-sube .7s .16s cubic-bezier(.16,1,.3,1) both}
.pf-l2{font-size:min(calc(var(--u)*31),calc(var(--w)*88 / (var(--n)*.56)));line-height:.86;text-shadow:0 .03em .09em rgba(12,3,36,.6);animation:pf-crece .9s .24s cubic-bezier(.16,1,.3,1) both}
.pf-s{position:relative;margin-top:calc(var(--u)*1.6);font:italic 800 calc(var(--u)*4.4)/1 ${G};color:#ffd36a;text-shadow:0 1px 6px rgba(12,3,36,.8);animation:pf-ve .5s .8s both}
/* (el tanteo, de una pieza: el color de cada pelotari en su lado, fundido en el oscuro del centro, donde van las dos cifras, cada una del suyo) */
.pf-r{--f:min(calc(var(--u)*6.2),calc(var(--w)*33 / (var(--n)*.5)));--a:#3528a8;--b:#8b105f;position:relative;box-sizing:border-box;max-width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr);align-items:center;margin-top:calc(var(--u)*2.4);animation:pf-sube .8s .5s cubic-bezier(.16,1,.3,1) both;
  background:linear-gradient(90deg,transparent,var(--a) 14%,var(--a) 24%,#120733 42%,#120733 58%,var(--b) 76%,var(--b) 86%,transparent)}
.pf-r.rojo{--a:#8b105f;--b:#3528a8}.pf-r.solo{grid-template-columns:auto;background:linear-gradient(90deg,transparent,rgba(18,7,51,.86) 18%,rgba(18,7,51,.86) 82%,transparent)}
.pf-n{padding:0 calc(var(--u)*2.4) 0 calc(var(--u)*7);text-align:right;font:800 var(--f)/1.1 ${G};letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}.pf-n b{font-weight:inherit}
.pf-n.p{padding:0 calc(var(--u)*7) 0 calc(var(--u)*2.4);text-align:left}.pf-r.solo .pf-n{padding:calc(var(--u)*2.2) calc(var(--u)*12)}
.pf-m{--f:calc(var(--u)*8.6);overflow:hidden;height:calc(var(--u)*10.6);min-width:calc(var(--u)*11);display:block;text-align:center;font:italic 400 var(--f)/calc(var(--u)*11) ${W};font-variant-numeric:tabular-nums;color:#9db9ff}.pf-m.rojo{color:#ff9acb}
.pf-m s,.pf-m u{display:block;text-decoration:none;height:calc(var(--u)*10.6)}
.pf-m s{animation:pf-pasa 1.1s .7s cubic-bezier(.3,0,.1,1) both;will-change:transform}
/* (al entrar, tres luces anchas cruzan la pantalla, de mayor a menor; y los papelillos) */
.pf-x{position:absolute;inset:-6% 0}
.pf-x i{position:absolute;top:0;bottom:0;left:0;width:70%;background:linear-gradient(90deg,transparent,var(--c) 50%,transparent);animation:pf-cruza 1s cubic-bezier(.45,.05,.4,1) both;will-change:transform}
.pf-x i:nth-child(2){width:42%;background:linear-gradient(90deg,transparent,#8a2be2 50%,transparent);animation-delay:.09s}.pf-x i:nth-child(3){width:20%;background:linear-gradient(90deg,transparent,#ffd36a 50%,transparent);animation-delay:.18s}
.pf-pp{position:absolute;inset:0}
.pf-pp i{position:absolute;top:-6%;left:calc(var(--x)*1%);width:calc(var(--u)*2*var(--t));height:calc(var(--u)*3.4*var(--t));background:var(--c);opacity:0;animation:pf-cae var(--v) calc(.45s + var(--d)) cubic-bezier(.3,.2,.7,1) 2 both;will-change:transform}
.pf-pp i:nth-child(3n){background:#ffd36a}.pf-pp i:nth-child(3n+1){background:#fff}.pf-pp i:nth-child(5n){background:#ff2bd6}
.pel-fin.fuera{opacity:0;transition:opacity .38s ease-in}
@keyframes pf-ve{from{opacity:0}}@keyframes pf-abre{from{transform:scaleX(.2)}}@keyframes pf-luz{to{transform:translateX(calc(var(--w)*170))}}
@keyframes pf-sube{from{opacity:0;transform:translateY(calc(var(--u)*6))}}@keyframes pf-crece{from{opacity:0;transform:scale(1.22)}}
@keyframes pf-pasa{to{transform:translateY(calc(var(--k)*var(--u)*-10.6))}}
@keyframes pf-cruza{from{transform:translateX(calc(var(--w)*-75))}to{transform:translateX(calc(var(--w)*110))}}
@keyframes pf-cae{0%{opacity:0;transform:translateY(0) rotate(0)}8%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--w)*0 + 112vh / var(--z,1))) rotate(var(--g))}}
@media (max-aspect-ratio:1/1){.pel-fin{--u:calc(1.05vw / var(--z,1))}.pf-g{bottom:calc(27vh / var(--z,1))}.pf-ba{top:calc(var(--u)*-14);bottom:calc(var(--u)*-18)}.pf-n{padding-left:calc(var(--u)*4)}.pf-n.p{padding-right:calc(var(--u)*4)}.pf-r{width:100%;--f:min(calc(var(--u)*7),calc(var(--w)*31 / (var(--n)*.5)))}.pf-r.solo{width:auto}}
/* LA CORTINILLA. Las franjas, de mayor a menor (24 dic 2026; el autor: «que de grande vayan a pequeños, esa animación»): cada una es una pieza y entra un
   poco después que la de delante; la última, una cola que se deshace. TODAS VAN EN UNA SOLA CAPA (30 dic 2026: cada una llevaba su reloj, y entre una y otra se abrían rendijas por las que se veía el partido), con el canto de delante y el de atrás fundidos. Tapan toda la pantalla y se quedan (la palabra se lee); con .fuera, salen por el otro
   lado en el mismo orden. .sale: al revés, de derecha a izquierda. Por su canto de atrás, cada una se funde en la siguiente (30 dic). De pie o casi cuadrada la pantalla, menos inclinada: el pico de la esquina no cabe en la cola */
.pel-wipe{--d:1;--sk:-14deg;--w:calc(1vw / var(--z,1));--u:min(calc(1vh / var(--z,1)),calc(.62vw / var(--z,1)));position:absolute;inset:0;z-index:9;overflow:hidden;pointer-events:none;color:#fff}
.pel-wipe.sale{--d:-1}
@media (max-aspect-ratio:4/3){.pel-wipe{--sk:-8deg}}@media (max-aspect-ratio:1/1){.pel-wipe{--sk:-5deg;--u:calc(1.05vw / var(--z,1))}}
.pw-f{position:absolute;top:-12%;bottom:-12%;left:-30%;width:160%;transform:scaleX(var(--d)) skewX(var(--sk));animation:pw-e .38s cubic-bezier(.2,.75,.25,1) both;will-change:transform}
.pw-f i{position:absolute;top:0;bottom:0}
.pw-f .b1{right:0;width:53.75%;background:linear-gradient(90deg,#8a2be2,#b81db0 22%,#e0147e 56%,#ee2f8e 90%,rgba(238,47,142,0));z-index:6}.pw-f .b2{right:52.5%;width:13.125%;background:linear-gradient(90deg,#3f37e8,#6a30e5 40%,#8a2be2);z-index:5}.pw-f .b3{right:64.4%;width:8.725%;background:linear-gradient(90deg,#ff2bd6,#8a32df 45%,#3f37e8);z-index:4}
.pw-f .b4{right:72%;width:5.812%;background:linear-gradient(90deg,#ffd36a,#ff6fae 45%,#ff2bd6);z-index:3}.pw-f .b5{right:76.6%;width:4.338%;background:linear-gradient(90deg,#e0147e,#f58a72 45%,#ffd36a);z-index:2}
.pw-f .b6{right:80.9%;width:11%;background:linear-gradient(270deg,#e0147e,#a823b4 34%,#6a30e5 70%,rgba(106,48,229,0))}
.pw-l i{position:absolute;left:0;height:3px;width:55%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6) 60%,transparent);animation:pw-raya .7s cubic-bezier(.3,0,.5,1) infinite both;will-change:transform}
.pw-l i:nth-child(1){top:14%}.pw-l i:nth-child(2){top:27%;width:34%;animation-delay:.12s}.pw-l i:nth-child(3){top:71%;width:42%;animation-delay:.05s}.pw-l i:nth-child(4){top:83%;width:26%;animation-delay:.2s}.pw-l i:nth-child(5){top:92%;width:60%;animation-delay:.15s}
.pw-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*2)}
.pw-c svg{width:calc(var(--u)*30);height:calc(var(--u)*30);flex:none;animation:pw-bola .42s cubic-bezier(.2,.9,.3,1.18) both;will-change:transform}
.pel-wipe.sale .pw-c svg{animation-duration:.32s}
.pw-o{position:absolute;left:50%;top:50%;width:calc(var(--u)*30);height:calc(var(--u)*30);margin:calc(var(--u)*-15) 0 0 calc(var(--u)*-15);box-sizing:border-box;border:calc(var(--u)*1.6) solid #fff;border-radius:50%;animation:pw-onda .5s .24s ease-out both;will-change:transform}
.pel-wipe:not(.sale) .pw-o{top:calc(50% - var(--u)*12)}
.pw-t{font:italic 400 min(calc(var(--u)*22),calc(var(--w)*84 / (var(--n)*.56)))/1 ${W};text-transform:uppercase;white-space:nowrap;text-shadow:0 .035em .1em rgba(12,3,36,.55);animation:pf-crece .5s .16s cubic-bezier(.16,1,.3,1) both}
.pel-wipe.fuera .pw-f{animation:pw-s .46s cubic-bezier(.55,.05,.75,.45) both}
.pel-wipe.fuera .pw-l{opacity:0;animation:none;transition:opacity .12s}
.pel-wipe.fuera .pw-c{animation:pw-cs .32s cubic-bezier(.7,0,.85,.4) both}
@keyframes pw-e{from{transform:translateX(calc(var(--d)*var(--w)*-146)) scaleX(var(--d)) skewX(var(--sk))}}@keyframes pw-s{to{transform:translateX(calc(var(--d)*var(--w)*146)) scaleX(var(--d)) skewX(var(--sk))}}
@keyframes pw-raya{from{transform:translateX(calc(var(--d)*var(--w)*-70))}to{transform:translateX(calc(var(--d)*var(--w)*130))}}
@keyframes pw-bola{from{transform:translateX(calc(var(--d)*var(--w)*-90)) rotate(calc(var(--d)*-540deg)) scale(.7)}}
@keyframes pw-onda{from{opacity:.95;transform:scale(.5)}to{opacity:0;transform:scale(3.4)}}
@keyframes pw-cs{to{transform:translateX(calc(var(--d)*var(--w)*120))}}
@media (prefers-reduced-motion:reduce){.pel-wipe,.pf-x,.pf-pp{display:none}.pel-fin *{animation:none!important}.pf-m s{transform:translateY(calc(var(--k)*var(--u)*-10.6))}}
`,de={"figura-pelotari-chica1-rojo":[.3103,.1762,.301],"figura-pelotari-chica1":[.3103,.1762,.3009],"figura-pelotari-chica10-rojo":[.3075,.1892,.3104],"figura-pelotari-chica10":[.3075,.1892,.3104],"figura-pelotari-chica11-rojo":[.31,.1784,.2905],"figura-pelotari-chica11":[.31,.1786,.2907],"figura-pelotari-chica2-rojo":[.309,.1892,.3026],"figura-pelotari-chica2":[.309,.1892,.3026],"figura-pelotari-chica3-rojo":[.3069,.1908,.3055],"figura-pelotari-chica3":[.307,.1909,.3057],"figura-pelotari-chica4-rojo":[.3121,.1861,.3028],"figura-pelotari-chica4":[.3121,.1862,.3028],"figura-pelotari-chica5-rojo":[.311,.1766,.2836],"figura-pelotari-chica5":[.311,.1766,.2836],"figura-pelotari-chica6-rojo":[.3101,.171,.2938],"figura-pelotari-chica6":[.3101,.171,.2937],"figura-pelotari-chica7-rojo":[.3075,.1903,.2915],"figura-pelotari-chica7":[.3075,.1905,.2917],"figura-pelotari-chica8-rojo":[.312,.1785,.2938],"figura-pelotari-chica8":[.312,.1785,.2938],"figura-pelotari-chica9-rojo":[.3158,.1906,.2997],"figura-pelotari-chica9":[.3158,.1906,.2997],"figura-pelotari-chico1-rojo":[.3106,.1822,.3053],"figura-pelotari-chico1":[.3106,.1822,.3053],"figura-pelotari-chico10-rojo":[.3095,.183,.2987],"figura-pelotari-chico10":[.3095,.183,.2987],"figura-pelotari-chico11-rojo":[.3123,.1859,.2987],"figura-pelotari-chico11":[.3123,.1859,.2987],"figura-pelotari-chico2-rojo":[.3112,.1869,.2966],"figura-pelotari-chico2":[.3112,.1869,.2966],"figura-pelotari-chico3-rojo":[.3096,.1817,.3043],"figura-pelotari-chico3":[.3096,.1816,.3042],"figura-pelotari-chico4-rojo":[.3125,.1823,.2997],"figura-pelotari-chico4":[.3125,.1823,.2998],"figura-pelotari-chico5-rojo":[.3155,.1823,.2908],"figura-pelotari-chico5":[.3154,.1823,.2908],"figura-pelotari-chico6-rojo":[.3127,.1931,.2912],"figura-pelotari-chico6":[.3127,.1931,.2912],"figura-pelotari-chico7-rojo":[.314,.1816,.305],"figura-pelotari-chico7":[.314,.1816,.305],"figura-pelotari-chico8-rojo":[.3114,.1853,.2942],"figura-pelotari-chico8":[.3115,.1852,.2941],"figura-pelotari-chico9-rojo":[.3109,.182,.3062],"figura-pelotari-chico9":[.3109,.182,.3062],"figura-pelotari-nuevo-rojo":[.3111,.1796,.308],"figura-pelotari-nuevo":[.3111,.1796,.308]},fe=.292,pe=.1,me=.76;function he(e,t,n){let r=(n,r)=>e[(r*t+n)*4+3]>128,i=e=>{let n=[],i=-1;for(let a=0;a<=t;a++){let o=a<t&&r(a,e);o&&i<0?i=a:!o&&i>=0&&(n.push([i,a-1]),i=-1)}return n},a=null,o=0,s=0;for(let e=Math.round(n*.3);e<n*.318;e++)for(let[n,r]of i(e))r-n>t*.12&&(o+=(n+r)/2,s++);o=s?o/s:t/2;for(let e=Math.round(n*.235);e<n*.3;e++)for(let[t,r]of i(e)){let i=r-t+1;i>n*.05&&Math.abs((t+r)/2-o)<n*.05&&(!a||i<a.w)&&(a={w:i,y:e,x:(t+r)/2})}if(!a)return null;let c=[];for(let e=a.y-Math.round(n*.045);e<a.y-n*.008;e++){let t=i(e).find(([e,t])=>a.x>=e&&a.x<=t);t&&c.push((t[0]+t[1])/2)}c.sort((e,t)=>e-t);let l=c.length?c[c.length>>1]:a.x,u=e=>{for(let t=0;t<a.y;t++)if(i(t).some(([t,r])=>r-t>n*e&&t<l+n*.05&&r>l-n*.05))return t;return 0},d=u(.02),f=u(.082),p=f-Math.max(0,f-d-n*.015)/3,m=Math.max(n*fe,(a.y-n*.012-p)/me);return{x:l,y:p-m*pe+m/2,d:m}}function ge(e,t,n){let r=(n,r)=>e[(r*t+n)*4+3]>128,i=e=>{let n=-1,i=-1;for(let a=0;a<t;a++)r(a,e)&&(n<0&&(n=a),i=a);return n<0?null:[n,i]},a=-1,o=[];for(let e=0;e<n;e++){let n=i(e);o.push(n),a<0&&n&&n[1]-n[0]>t*.05&&(a=e)}if(a<0)return null;let s=e=>o[e]?o[e][1]-o[e][0]:0,c=a;for(let e=a;e<a+n*.4&&e<n;e++)s(e)>s(c)&&(c=e);let l=c;for(let e=c;e<Math.min(n,a+n*.62);e++)s(e)<s(l)&&(l=e);let u=t,d=0;for(let e=a;e<l;e++)o[e]&&(u=Math.min(u,o[e][0]),d=Math.max(d,o[e][1]));return{x:d>u?(u+d)/2:t/2,alto:a,h:Math.max(n*.2,l-a),w:d>u?d-u:t/2}}var K=new Map,q=e=>de[/figura-pelotari-(?:nuevo|chic[oa]\d+)(?:-rojo)?(?=[-.])/.exec(String(e).split(`/`).pop()||``)?.[0]]||null,_e=e=>{let t=q(e);return t?`position:absolute;max-width:none;width:${(200/3/t[2]).toFixed(1)}%;height:auto;left:${(50-t[0]/t[2]*100).toFixed(1)}%;top:${(50-t[1]/t[2]*100).toFixed(1)}%`:``};function ve(e){let t=()=>{let t=K.get(e.src);if(t===void 0)try{let n=e.naturalWidth,r=e.naturalHeight,i=q(e.src),a=i&&{x:i[0]*r,y:i[1]*r,d:i[2]*r};if(!a){let t=document.createElement(`canvas`);t.width=n,t.height=Math.round(r*.32);let i=t.getContext(`2d`,{willReadFrequently:!0});i.drawImage(e,0,0),a=he(i.getImageData(0,0,n,t.height).data,n,r)}t=a&&{w:n/a.d,x:a.x/a.d,y:a.y/a.d},K.set(e.src,t)}catch{t=null}t&&(e.style.cssText=`position:absolute;max-width:none;width:${(t.w*100).toFixed(1)}%;height:auto;left:${((.5-t.x)*100).toFixed(1)}%;top:${((.5-t.y)*100).toFixed(1)}%;transform:none`)};e.complete&&e.naturalWidth?t():e.addEventListener(`load`,t,{once:!0})}function ye(e,{cabe:t=.66,aire:n=.1,giro:r=0}={}){let i=``,a=()=>{try{let a=`b:`+e.src,o=K.get(a);if(o===void 0){let t=e.naturalWidth,n=e.naturalHeight,r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0});i.drawImage(e,0,0);let s=ge(i.getImageData(0,0,t,n).data,t,n);o=s&&{x:s.x/t,alto:s.alto/n,h:s.h/n,w:s.w/n},K.set(a,o)}let s=e.parentElement;if(!o||!s?.clientHeight||!s.clientWidth)return;let c=s.clientWidth/s.clientHeight,l=Math.min(t/o.h,.72*c/o.w),u=Math.max(n-o.alto*l,1.004-l),d=`${l.toFixed(4)} ${u.toFixed(4)}`;if(d===i)return;i=d,e.style.cssText=`position:absolute;left:50%;top:${(u*100).toFixed(1)}%;bottom:auto;height:${(l*100).toFixed(1)}%;width:auto;max-width:none;transform-origin:${(o.x*100).toFixed(1)}% ${((.5-u)/l*100).toFixed(1)}%;transform:translateX(-${(o.x*100).toFixed(1)}%)${r?` skewX(${r}deg)`:``}`}catch{}},o=()=>{a(),typeof ResizeObserver==`function`&&e.parentElement&&new ResizeObserver(a).observe(e.parentElement)};e.complete&&e.naturalWidth?o():e.addEventListener(`load`,o,{once:!0})}var be=`
.pel-root{position:fixed;inset:0;z-index:900;pointer-events:none;font-family:var(--pel-font,'MZ Texto',sans-serif);color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.pel-root.vuelo>*,.pel-root.vuelo>* *{visibility:hidden!important}
/* (en la salida de los pelotaris a la cancha, solo su rótulo: match.js saleEntrada) */
/* (y también lo de dentro que se enciende con «visibility: visible» —el punto de quién saca, .pel-serve.on—: se veía solo, sin el marcador,
   en la vuelta de la chapa. El autor, 17 dic 2026, con su captura: «Aún vemos el punto en pantalla») */
.pel-root.sale>*:not(.pel-call,.pel-fin,.hp-saltar),.pel-root.sale>*:not(.pel-call,.pel-fin,.hp-saltar) *{visibility:hidden!important}
/* (el aviso del tanto sigue a la vista durante la repetición, su tiempo entero: la repetición empieza a los 1,15 s y antes
   lo escondía, por eso desaparecía tan deprisa) */
.pel-root.repe :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-exit){visibility:hidden}
/* acabado el partido (el apretón de manos, la celebración del que gana, las mejores jugadas): sin los mandos de juego ni los
   botones de descanso y de pelotas, que ya no hacen nada y tapaban al que celebra; se quedan el marcador y la pausa
   (20 dic 2026, auditoría: en el plano cercano del ganador seguían GOLPE, DEJADA, CORTADA y ESPRINT encima) */
.pel-root.final :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-golpe,.pel-sobre,.pel-teclas){visibility:hidden}
/* (el descanso y la pelota, fuera del todo: solo escondidos, dejaban su hueco y la sombra de la barra dibujaba un rectángulo vacío al lado del menú. 30 dic 2026, foto del autor) */
.pel-root.final :is(.pr-desc,.pr-bola){display:none}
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
/* LA REPETICIÓN, EN UN SOLO RÓTULO GRANDE (30 dic 2026; antes, siete capas de estilos): la placa oscura y, en ella, la palabra sobre rosa y lo que haya que
   decir —desde quién se ve, el número en «Lo mejor», «Cámara lenta» mientras dura—. Arriba a la izquierda; si no cabe al lado del marcador, justo debajo (match.js, colocaRep) */
.pel-rep{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));display:flex;align-items:stretch;max-width:calc(100% - var(--edge,16px)*2);height:1.7em;font:400 clamp(22px,calc(min(4.6vh,2.8vw)/var(--z,1)),42px)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;white-space:nowrap;color:#fff;background:#0c051e;clip-path:polygon(0 0,100% 0,calc(100% - .5em) 100%,0 100%);pointer-events:none;animation:pel-repin .45s cubic-bezier(.2,1.3,.4,1) both}
.pel-rep>*{display:flex;align-items:center;flex:none}
.pel-rep>b{padding:0 1.05em 0 .6em;font-weight:400;font-style:italic;letter-spacing:.02em;background:linear-gradient(100deg,#e0147e,#8a2be2);clip-path:polygon(0 0,100% 0,calc(100% - .5em) 100%,0 100%)}
.pel-rep>span{padding:0 1.5em 0 .35em;font:700 .56em/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em}
.pel-rep>.pv{flex:0 1 auto;min-width:0;display:block;line-height:3.036em;overflow:hidden;text-overflow:ellipsis}
.pel-rep>.sl{display:none}
.pel-rep.slow>.sl{display:flex;animation:pel-repin .3s ease-out both}.pel-rep.slow>.pv{display:none}
@keyframes pel-repin{from{opacity:0;transform:translateX(-24px)}}
.pel-hlts{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 34px 16px;border-radius:10px;background:linear-gradient(180deg,rgba(28,8,52,.55),rgba(7,2,15,.55));box-shadow:0 18px 50px rgba(4,1,12,.45);pointer-events:none;text-align:center;animation:pel-hltsin 2.2s cubic-bezier(.2,1,.3,1) both}
.pel-hlts small{font:800 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#ffd36a}
.pel-hlts b{font:400 clamp(56px,11vw,120px)/.9 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;color:#fff;text-shadow:0 0 28px rgba(255,43,214,.55),0 4px 0 rgba(109,59,92,.9)}
.pel-hlts span{font:800 var(--fs-md)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f1e8ff;max-width:min(80vw,42ch)}
@keyframes pel-hltsin{0%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}14%{opacity:1;transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.92)}}
/* el sorteo del saque: la chapa, en 3D en la cancha (chapa.js), y encima el cartel (comienzo.js; ui/comienzo.css). Aquí, solo su sitio */
.pel-toss{position:absolute;inset:0;z-index:5;pointer-events:auto;animation:pel-kin .3s ease-out both}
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
@keyframes pel-tossout{to{opacity:0;transform:scale(1.04)}}
@keyframes pel-kin{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.pel-toss *,.pel-rep *,.pel-hlts{animation-duration:.01s!important}}
.pel-root *{box-sizing:border-box}
.pel-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));right:calc(env(safe-area-inset-right,0px) + var(--edge,16px));display:flex;justify-content:flex-end}
.pel-exit{padding:0;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.82);background:rgba(14,10,24,.66);box-shadow:0 3px 12px rgba(0,0,0,.35);color:#fff;pointer-events:auto;cursor:pointer;display:grid;place-items:center}.pel-exit svg{width:20px;height:20px;display:block}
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
[data-control=consola] .pel-teclas{max-width:calc(100vw / var(--z, 1) - 32px)}   /* (los 360 px de los lados son para los botones de la pantalla, que con el mando de consola no están) */
/* (con las teclas a la vista, el consejo sube encima de ellas: se leían uno sobre otro) */
.pel-root:has(.pel-teclas.on){--pel-tip-sube:104px}
.pel-teclas span{display:flex;align-items:center;gap:8px;white-space:nowrap}
.pel-teclas kbd{display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:6px;background:linear-gradient(#fff,#e9e3f6);color:#2a1650;font:900 var(--fs-sm)/1 'MZ Texto',sans-serif;box-shadow:0 2px 0 #9a86c8;text-shadow:none}
.pel-teclas .gg-joy{width:26px;height:26px}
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
.pel-card ol{margin:0 0 12px;padding-left:24px;color:#e6def7}.pel-card li{margin:0 0 8px;line-height:1.3}.pel-card li::marker{color:#ff7ac8;font-weight:900}
.pel-go{border:0;border-radius:999px;padding:12px 24px;font:400 var(--fs-xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.04em;min-height:48px;cursor:pointer;color:#fff;background:var(--cta,linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0));box-shadow:0 0 18px rgba(255,43,214,.45);text-shadow:0 2px 0 rgba(74,10,94,.5)}.pel-go:active{transform:translateY(2px);box-shadow:0 2px 0 #8a1c8f}
.pel-go.alt{font:800 var(--fs-md)/1.15 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.04em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.08);color:#fff;box-shadow:none;text-shadow:none}
.pel-root.calling .pel-tip,.pel-root.calling .pel-q,.pel-root.avisa .pel-tip{opacity:0}   /* (avisa: mientras se lee el aviso del descanso, sin el consejo del saque, que en el móvil quedaba a medias debajo) */
.pel-root.paneled .pel-exit,.pel-root.paneled .pel-q,.pel-root.paneled .pel-call,.pel-root.paneled .pel-tip,.pel-root:has(.pel-menu.on) :is(.pel-tip,.pel-q,.pel-golpe,.pel-com,.pel-call){visibility:hidden}
/* la ficha del rival: cómo corre, cuánto pega, sus manos, sus golpes preferidos y de qué tener cuidado */
.pf{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;min-width:0}.pf>b{flex:1 1 100%}.pf .pf-k{color:#fff}
.pf .pf-sh{flex:1 1 100%;font-size:var(--fs-sm)}.pf .pf-sh em{font-style:normal;margin-right:12px;white-space:nowrap}.pf .pf-sh em i{font-style:normal;color:#ff7ac8;letter-spacing:1px}
.pf p strong{color:#ffb9a8}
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
  .pel-card{width:min(780px,100%);padding:16px 16px 12px}.pel-card h2{font-size:var(--fs-xl)}
  .pel-card ol{columns:2;column-gap:24px;font-size:var(--fs-sm);margin-bottom:8px}.pel-card li{break-inside:avoid;margin-bottom:4px}
  .pel-go{padding:8px 16px;font-size:var(--fs-md)}}
/* móvil en horizontal con poca altura: el título en una línea, para que todo quepa sin desplazar */
@media (orientation:landscape) and (max-height:440px){
  .pel-panel{padding-top:calc(env(safe-area-inset-top,0px) + 8px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}
  .pel-card{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:12px;padding:8px 16px 12px;border-radius:18px}
  .pel-card>*{flex:1 1 100%}.pel-card>h2{flex:0 0 auto;margin-bottom:8px}}
html:not([data-control=dedo]) :is(.pel-stick,.pel-stickhint){display:none}
/* (LOS BOTONES, ESCONDIDOS, para verlo limpio en la tele —1 ene 2027; mando/control.js, escondeBotones—: no se ven, pero se siguen tocando. A ciegas el dedo no cae justo en su sitio: la
   zona de los golpes se estira a toda su mitad, como la de la palanca, y vale el botón más cercano: match.js) */
.pel-root :is(.pel-btns,.pel-stick,.pel-stickhint){transition:opacity .35s ease}
.sin-botones .pel-root :is(.pel-btns,.pel-stick,.pel-stickhint){opacity:0}
.sin-botones .pel-root .pel-btns{touch-action:none}
.sin-botones .pel-root .pel-btns::before{content:'';position:absolute;right:calc(0px - env(safe-area-inset-right,0px) - var(--thumb,16px));bottom:calc(0px - env(safe-area-inset-bottom,0px) - var(--thumb,16px));width:calc(46vw / var(--z,1));height:calc(62dvh / var(--z,1))}
.sin-botones .pel-root.zurda .pel-btns::before{right:auto;left:calc(0px - env(safe-area-inset-left,0px) - var(--thumb,16px))}
/* el momento justo: un aro que se cierra sobre el botón de golpe; cuando lo toca, suelta. Fucsia y brillante en el momento */
.pel-tring{position:absolute;inset:-4px;border-radius:50%;border:3px solid #fff;pointer-events:none;opacity:0;transform:scale(1.9);will-change:transform,opacity}
.pel-tring.on{opacity:.9}.pel-tring.now{border-color:#fff;box-shadow:0 0 22px #ff2bd6;opacity:1}
.pel-hit .pel-hl{position:relative;z-index:1}

/* ordenador (pantalla grande): las ventanas del partido más anchas y con la letra a su tamaño */
@media (min-width:1200px) and (min-height:560px){
  .pel-card{width:min(1000px,100%);padding:32px 40px 24px}.pel-card ol{columns:2;column-gap:40px}.pel-card li{break-inside:avoid}.pel-card h2{font-size:var(--fs-3xl)}
  .pel-card li{font-size:var(--fs-md)}.pel-go{min-height:56px}
}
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
  .pel-root .pel-tip{left:calc(50% + 32px);max-width:calc(calc(100vw / var(--z, 1)) - 100px);font-size:var(--fs-sm)}
  [data-control=consola] .pel-root .pel-tip{left:calc(50% + 48px);max-width:calc(calc(100vw / var(--z, 1)) - 134px)}}   /* (el consejo, al lado de la columna de botones y no debajo; con el mando de consola es más ancha: lleva sus botones) */
.pel-root .pel-btn.pel-hit.super{background:linear-gradient(135deg,#ffd25a 0%,#ff9a3c 42%,#ff3fb4 100%)}
.pel-root .pel-hit.super .pel-hl{text-shadow:0 1px 3px rgba(60,10,40,.85)}
.pel-root .pel-hit.super>.pel-pulso{box-shadow:0 0 0 7px rgba(255,210,90,.8);animation:pel-pulso .6s infinite alternate}
@media (prefers-reduced-motion:reduce){.ps-emo.llena u,.ps-emo.sube>i::after,.ps-aro.low .a-en{animation:none}.pel-root .pel-hit.super>.pel-pulso{animation:none;opacity:1;transform:none}}
.pel-root .pel-call{--sk:0deg;padding-left:34px}
.pel-root .pel-call::before{background:rgba(10,4,26,.94);box-shadow:none}
.pel-root .pel-call::after{left:0;width:10px;box-shadow:none}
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
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pr-op){background:#3f37e8!important;border-color:transparent!important;box-shadow:inset 0 0 0 2px #fff!important;color:#fff}
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pr-op)::after{content:'';position:absolute;top:0;right:0;width:16px;height:16px;border-radius:0 inherit 0 6px;
  background:#ffd36a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231a0b33' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/11px no-repeat}
.pel-root .pz-cab{background:#0c051e;border-bottom:0;box-shadow:inset 0 -4px 0 #e0147e}
.pel-root .pz-tit{font-style:italic;font-size:clamp(22px,5vh,34px)}
/* (cerrar: redondo, con su anillo blanco, como los botones de acción; el fondo se lo pone ui/neon.css) */
:root body .pel-root .pz-x{color:#fff!important;box-shadow:inset 0 0 0 2px #fff!important}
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
body.textos-grandes .pel-root{--fs-xs:15px;--fs-sm:17px;--fs-md:19px;--fs-lg:24px;--fs-xl:28px;--fs-2xl:36px;--fs-3xl:44px;--fs-4xl:52px;--fs-hero:clamp(36px,7vw,56px)}@media (min-width:561px){body.textos-grandes .pel-root{--kw:1.12}}
body.alto-contraste .pel-side :is(span,b){color:#fff;text-shadow:0 1px 0 #000}
body.alto-contraste .pel-root .pel-tip{background:#1d0a45;border-color:transparent;color:#fff}
body.alto-contraste .pel-root .pel-q b{filter:drop-shadow(0 3px 0 #07020f) drop-shadow(0 0 7px rgba(7,2,15,.95))}body.alto-contraste .pel-root .pel-q small{background:#07020f}
body.alto-contraste .pel-root .pel-call :is(p,.pel-kantari){color:#fff!important}
body.alto-contraste .pel-card{background:linear-gradient(170deg,#2b0c60 0%,#0f0326 80%)}body.alto-contraste .pel-card :is(p,li,small,dt,dd){color:#fff!important}
body.alto-contraste .pel-go.alt{background:#2a1262;color:#fff}
body.alto-contraste .pel-root .pel-btn:where(:not(.on)){background:color-mix(in srgb,var(--anillo) 44%,rgba(8,8,16,.88))}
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
.pel-root.final .pel-menu .pm-btn,.pel-menu:not(:has(~ .pr-desc:not([hidden]),~ .pr-bola:not([hidden]))) .pm-btn{border-radius:6px}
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
.pr-desc{gap:6px}.pr-n{color:inherit;font-size:20px}
.pr-bt{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;margin-left:4px;border-radius:10px;background:rgba(12,5,30,.42);color:#fff;font:800 11px/1 var(--f-body,system-ui),sans-serif;letter-spacing:0;pointer-events:none}
.pr-desc.pedido{--bc:#58c4ff;--bl:#83d3ff;color:#0c051e}.pr-desc.pedido svg{stroke:#0c051e}.pr-desc.pedido svg circle{fill:#0c051e}.pr-desc.pedido svg path:last-child{stroke:#58c4ff}
@media (min-width:1240px){.pr-b{font-size:16px;padding:0 13px;gap:8px}.pr-b img,.pr-b svg{width:20px;height:20px}.pr-b svg.pr-fl{width:11px;height:11px}.pr-n{font-size:23px}}
/* (el desplegable de la pelota: debajo de su botón, con la pista de qué se puede hacer y una fila por pelota) */
.pr-bhoja{display:none;position:absolute;left:0;top:calc(100% + 8px);z-index:5;width:max-content;min-width:200px;max-width:min(300px,calc(100vw - 32px));padding:10px;border-radius:8px;background:rgba(12,5,30,.96);box-shadow:0 12px 30px rgba(0,0,0,.45);flex-direction:column;gap:6px;color:#fff}
.pr-bola.on .pr-bhoja{display:flex}
/* (de pie no caben en fila al lado del marcador: van en columna por el borde izquierdo y la pelota abre su lista a la derecha) */
@media (max-aspect-ratio:1/1){.pel-rapidos{flex-direction:column;gap:5px}.pel-root .pel-rapidos .pr-b.pr-b{border-radius:6px;min-width:44px;padding:0 6px;gap:4px}.pr-bhoja{left:calc(100% + 8px);top:0}.pr-bnom{display:none}}   /* (de pie, cada casilla suelta, con sus cuatro esquinas; la pelota, sin el nombre: al lado va el consejo y lo pisaba; y las tres, igual de anchas, en el hueco que les deja el marcador: el descanso, más ancho, rozaba la carta de quien hace el tanto) */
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
`,xe=ae(),J=`<svg viewBox="4.75 2 14.5 14.5" aria-hidden="true"><path d="M12 2c1 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3.5 2-4.5.2 1.6 1 2.6 2 3 0-3 .5-5.5.5-8.5z" fill="currentColor"/></svg>`,Y=()=>u(`pel-style`,be+p+ue),Se=H(`close`),Ce=H(`menu`),X=e=>{globalThis.__mideYa?e.offsetWidth:getComputedStyle(e).opacity},Z=(e,t=`on`)=>{let n=e._lg||(e._lg={});if(e.classList.remove(t),n[t]&&cancelAnimationFrame(n[t]),globalThis.__mideYa){n[t]=0,e.offsetWidth,e.classList.add(t);return}n[t]=requestAnimationFrame(()=>{n[t]=requestAnimationFrame(()=>{n[t]=0,e.classList.add(t)})})},Q=(e,t=`on`)=>{if(!e)return;let n=e._lg;n?.[t]&&(cancelAnimationFrame(n[t]),n[t]=0),e.classList.remove(t)},we=class e{constructor(e,i,o,s={you:`azul`,rival:`rojo`}){this.txt=i;let c=i.pausa||{},l=e=>`<kbd class="pz-k de-tec">${e}</kbd>`,u=e=>`<kbd class="pr-bt de-con" data-bt="${e}" aria-hidden="true"></kbd>`;Y();let f=this.root=document.createElement(`div`);f.className=`pel-root`;try{localStorage.getItem(t(`pelota-zurda`))===`1`&&f.classList.add(`zurda`)}catch{}{let e=!1;try{e=localStorage.getItem(t(`pelota-esquina`))===`golpe`}catch{}e||f.classList.add(`esq-esp`)}f.innerHTML=`
      <div class="pel-top"><div class="pel-score">
        <div class="pel-side ${s.you===`rojo`?`pel-red`:`pel-blue`}" data-side="you"><div class="ps-aros"></div><div class="ps-cab"><i class="ps-marca"><i class="ps-racha" data-pel-r="you"></i><i class="pel-serve" data-pel-s="you"></i></i><span data-sin-encaje></span><b data-pel-n="you">0</b></div><div class="ps-emo" role="img" aria-label="${n(i.superTxt?.boton||`Súper golpe`)}" title="${n(i.superTxt?.boton||`Súper golpe`)}" hidden><i><u></u></i></div></div>
        <div class="pel-mid" data-pel-mid></div>
        <div class="pel-side ${s.rival===`azul`?`pel-blue`:`pel-red`}" data-side="rival"><div class="ps-cab"><b data-pel-n="rival">0</b><span data-sin-encaje></span><i class="ps-marca"><i class="ps-racha" data-pel-r="rival"></i><i class="pel-serve" data-pel-s="rival"></i></i></div><div class="ps-aros"></div></div>
        <div class="pel-tanto" aria-hidden="true"><u></u><i></i><b></b></div>
      </div><div class="pel-autor" aria-hidden="true"><div class="pa-in"><span class="pa-carta"></span><div class="pa-tx"><small></small><b></b><em></em></div></div></div></div>
      <div class="pel-rapidos"><div class="pel-menu"><button type="button" class="pm-btn pr-b" aria-haspopup="true" aria-expanded="false" aria-label="${i.menu||`Menú`}">${Ce}</button><div class="pm-hoja pz-fondo" role="dialog" aria-modal="true" aria-label="${n(c.titulo||`Pausa`)}"><div class="pz-panel">${v(n(c.titulo||`Pausa`),n(c.cerrar||`Cerrar`))}<div class="pz-lista">
        ${y({cls:`pm-seguir`,titulo:n(c.seguir?.[0]||`Continuar`),sub:n(c.seguir?.[1]||``),ico:_.seguir})}
        ${y({cls:`pm-vista`,titulo:n(i.vistaFP||`Primera persona`),sub:n(c.vista||``),ico:_.ojo,extra:l(`V`),attrs:`hidden aria-pressed="false"`})}
        ${y({cls:`pm-plano`,titulo:``,sub:n(c.camara||``),ico:_.camara,extra:l(`C`)})}
        ${y({cls:`pm-fichas`,titulo:n(i.fichas||`Fichas`),sub:n(c.fichas||``),ico:_.fichas,attrs:`hidden`})}
        ${y({cls:`pm-guia`,titulo:n(c.guia?.[0]||`Cómo se golpea`),sub:n(c.guia?.[1]||``),ico:_.controles})}
        ${y({cls:`pm-botones`,titulo:``,ico:_.tele,attrs:`hidden`})}
        ${y({cls:`pm-salir`,titulo:n(i.salirPartido||i.exit),sub:n(c.salir||``),ico:_.salir})}
      </div></div></div></div>
        <button type="button" class="pr-b pr-desc" hidden aria-label="${n(i.desc?.btn||`Descanso`)}">${H(`descanso`)}<i class="pr-n"></i><span class="pr-ped"></span>${u(3)}<span class="pr-aviso" role="status" aria-live="polite"><small></small></span></button>
        <div class="pr-bola" hidden><button type="button" class="pr-b pr-bbtn" aria-haspopup="true" aria-expanded="false" aria-label="${n(i.pelotaT||`Pelota`)}">${H(`pelota`)}<span class="pr-bnom"></span>${u(5)}<svg class="pr-fl de-tec" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="pr-bhoja" role="menu" aria-label="${n(i.pelotaT||`Pelota`)}"><b class="pr-btit">${n(i.pelotaT||`Pelota`)}</b><small class="pb-pista"></small><div class="pb-lista"></div></div></div>
      </div>
      <div class="pel-sobre" aria-hidden="true"><b>${n(Te(o.you))}</b><i></i></div>
      <div class="pel-call"><h3></h3><div class="pc-placa"><div class="pc-vs" hidden></div><p></p><div class="pel-kantari"></div><div class="pel-racha" hidden></div></div></div>
      <div class="pel-golpe" aria-live="off"></div>
      <div class="pel-camya" aria-live="polite"></div>
      <div class="pel-com" role="status" aria-live="polite"></div>
      <div class="pel-q"></div>
      <div class="pel-tip"></div>
      <div class="pel-teclas" aria-hidden="true">${(i.teclas||[]).map(([e,t,n])=>`<span>${e?`<kbd class="de-tec">${e}</kbd><i class="de-con">${m(n)}</i>`:``}${t}</span>`).join(``)}</div>
      <div class="pel-stick"><div class="pel-knob"><i></i></div></div>
      <div class="pel-stickhint"><svg viewBox="0 0 48 48" width="46" height="46"><path d="M24 6l6 7h-4v8h8v-4l7 7-7 7v-4h-8v8h4l-6 7-6-7h4v-8h-8v4l-7-7 7-7v4h8v-8h-4z" fill="#fff" opacity=".9"/></svg></div>
      <div class="pel-btns con-teclas"><div class="pel-bcol"><button class="pel-btn pel-drop pel-cut" data-k="cut" aria-label="${i.cut}"><span>${i.cut}</span><b class="pel-pw" aria-hidden="true"></b><small class="pel-hk de-tec">${i.cutKey||``}</small></button><button class="pel-btn pel-drop pel-dejada" data-k="drop" aria-label="${i.drop}"><span>${i.drop}</span><b class="pel-pw" aria-hidden="true"></b><small class="pel-hk de-tec">${i.dropKey||``}</small></button></div><div class="pel-gcol"><button class="pel-btn pel-sprint" data-k="sprint" aria-label="${i.sprint||`ESPRINT`}"><span>${i.sprint||`ESPRINT`}</span><small class="pel-hk de-tec">${i.sprintKey||``}</small></button><button class="pel-btn pel-hit" aria-label="${i.hit}"><span class="pel-hl">${i.hit}</span><b class="pel-pw" aria-hidden="true"></b><small class="pel-hk de-tec">${i.hitKey||``}</small><i class="pel-tring" aria-hidden="true"></i></button></div></div>`;for(let e of f.querySelectorAll(`.pel-btn`)){let t=document.createElement(`i`);t.className=`pel-llena`,t.setAttribute(`aria-hidden`,`true`),t.innerHTML=`<i></i>`;let n=document.createElement(`i`);n.className=`pel-pulso`,n.setAttribute(`aria-hidden`,`true`),e.prepend(n,t)}e.appendChild(f),this.$=e=>f.querySelector(e),this.nom=[o.you,o.rival],this.nombres(),requestAnimationFrame(()=>this.nombres()),document.fonts?.ready?.then(()=>{this.nombres(),this._scH=0,d(f.querySelector(`.pel-btns`))}),d(f.querySelector(`.pel-btns`)),this.onFit=()=>{this._scH=0,this._tam=null,d(f.querySelector(`.pel-btns`)),this.nombres();let e=this.$(`.pel-tip`);e&&this.ponTip(e)},addEventListener(`resize`,this.onFit),this.callT=0,this.qT=0;let p=this.menuEl=f.querySelector(`.pel-menu`),g=f.querySelector(`.pel-rapidos`),b=this.bolaEl=f.querySelector(`.pr-bola`),x=this.abreBolas=e=>{b.classList.contains(`on`)!==e&&(b.classList.toggle(`on`,e),b.querySelector(`.pr-bbtn`).setAttribute(`aria-expanded`,String(e)))},S=this.abreMenu=(e,t=!0)=>{p.classList.contains(`on`)===e||e&&(this.panelEl||this.sinMenu?.())||(e&&this.filaBotones(),p.classList.toggle(`on`,e),p.querySelector(`.pm-btn`).setAttribute(`aria-expanded`,String(e)),(t||!e)&&this.onMenu?.(e,t),e&&x(!1))},C=p.querySelector(`.pm-hoja`);h(g,e=>{if(e.classList.contains(`pm-btn`))return S(!p.classList.contains(`on`));if(e.classList.contains(`pr-desc`)){x(!1),this.onDescanso?.();return}if(e.classList.contains(`pr-bbtn`))return x(!b.classList.contains(`on`));if(e.classList.contains(`pm-seguir`)||e.classList.contains(`pz-x`)){let e=p._ahora;S(!1),e&&this.onDescanso?.();return}if(e.classList.contains(`pm-fichas`)){S(!1),this.onFichas?.();return}if(e.classList.contains(`pm-guia`)){S(!1),this.onGuia?.();return}if(e.classList.contains(`pm-vista`)){S(!1),this.onVista?.();return}if(e.classList.contains(`pm-botones`)){S(!1),a(!r());return}if(e.classList.contains(`pm-plano`)){this.onPlano?.();return}if(e.classList.contains(`pm-salir`)){S(!1),this.onSalir?.();return}e.dataset.bola!=null&&(this.onBola?.(+e.dataset.bola),x(!1))}),this.fueraMenu=e=>{p.classList.contains(`on`)&&!p._ahora&&(!p.contains(e.target)||e.target===C)&&S(!1),b.classList.contains(`on`)&&!b.contains(e.target)&&x(!1)},addEventListener(`pointerdown`,this.fueraMenu,!0),this.cierraBolas=()=>x(!1)}camYa(e){let t=this._cy||(this._cy=this.$(`.pel-camya`));if(!t)return;let n=this.txt.camYa||{saca:`Saca: mueve el brazo`,viene:`Prepárate`,pega:`¡Pega!`,bien:`¡Bien!`};t.className=`pel-camya`+(e?` on `+e:``),e&&(t.textContent=n[e]||``)}vista(e,t){let n=this.menuEl.querySelector(`.pm-vista`);n&&(n.hidden=!e,n.setAttribute(`aria-pressed`,String(!!t)))}filaBotones(){let e=this.menuEl.querySelector(`.pm-botones`),t=this.txt.pausa?.botones?.[+!!r()];e.hidden=!t||s()!==`dedo`||!this.$(`.pel-btns`),t&&(e.querySelector(`b`).textContent=t[0],e.querySelector(`small`).textContent=t[1])}plano(e){let t=this.menuEl?.querySelector(`.pm-plano .pz-tx b`);t&&(t.textContent=e)}guia(e){let t=this.menuEl.querySelector(`.pm-guia`);t&&(t.hidden=!e)}fichas(e){let t=this.menuEl.querySelector(`.pm-fichas`);t&&(t.hidden=!e)}energy(e,t=null){let r=this._aros||(this._aros=[...this.root.querySelectorAll(`.ps-aros`)]);if(!e){if(this._arosOn!==!1){this._arosOn=!1;for(let e of r)e.hidden=!0}return}let i=e.map(e=>e.id+e.side+(e.name||``)).join();if(this.enKey!==i){this.enKey=i,this._aro={};let a=n(this.txt.energy||`Energía`);for(let i of r){let r=i.parentElement.dataset.side,o=e.filter(e=>e.side===r);i.innerHTML=o.map(e=>`<i class="ps-aro" data-id="${n(e.id)}" role="img" aria-label="${a}" title="${a}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="a-pi" cx="20" cy="20" r="17.6"/><circle class="a-en" cx="20" cy="20" r="17.6" pathLength="100"/></svg><span class="ps-cara">${t?.(e)||``}</span></i>`).join(``),i.classList.toggle(`dos`,o.length>1)}for(let e of this.root.querySelectorAll(`.ps-aro`))this._aro[e.dataset.id]={el:e,en:e.querySelector(`.a-en`)};this.root.querySelectorAll(`.ps-cara img[data-aro]`).forEach(ve),this.nombres()}if(this._arosOn!==!0){this._arosOn=!0;for(let e of r)e.hidden=!1;this.nombres()}for(let t of e){let e=this._aro[t.id];if(!e)continue;let n=Math.round(t.en*50)/50;e.v!==n&&(e.v=n,e.en.style.strokeDashoffset=(101-n*101).toFixed(0),e.el.classList.toggle(`mid`,n<.5&&n>=.25),e.el.classList.toggle(`low`,n<.25))}}descansos(e,t,n,r){let i=this.menuEl,a=this.root.querySelector(`.pr-desc`);if(!i||!a)return;let o=this.txt.desc||{},s=`${e}|${t}|${n}|${r}`;if(a._k===s)return;a._k=s;let c=this.txt.pausa||{},l=i.querySelector(`.pm-seguir small`),u=i.querySelector(`.pz-tit`);if(l&&(l.textContent=r?c.descAhora||``:c.seguir?.[1]||``),u&&(u.textContent=r?c.descanso||o.tuyo||``:c.titulo||``),a.hidden=!e||!!r,e){a.querySelector(`.pr-n`).textContent=n?``:t,a.querySelector(`.pr-ped`).textContent=n?o.pedido||`Pedido`:``,a.disabled=!t&&!n,a.classList.toggle(`pedido`,!!n);let e=n?`${o.pedido||`Pedido`}. ${c.descPedido||``}`:`${o.btn||`Descanso`}: ${o.quedan?o.quedan(t):t}`;a.setAttribute(`aria-label`,e.trim()),a.title=e.trim()}i._ahora=r}avisoDesc(e=``){let t=this.root.querySelector(`.pr-aviso`);t&&(e&&(t.querySelector(`small`).textContent=e),t.classList.toggle(`on`,!!e),this.root.classList.toggle(`avisa`,!!e),this.avisoT=e?Math.min(5,2.4+e.length*.035):0)}cansado(e){this.root.querySelector(`.pr-desc`)?.classList.toggle(`llama`,!!e)}rey(e){let t=this.root.querySelector(`.pel-rey`);if(!e){t?.classList.remove(`on`);return}t||(t=document.createElement(`div`),t.className=`pel-rey`,t.setAttribute(`role`,`status`),t.setAttribute(`aria-live`,`polite`),this.root.appendChild(t)),t.innerHTML=e,X(t),t.classList.add(`on`),this.autorT>0&&(this.autorT=.01)}setNames(e,t){(this.nom[0]!==e||this.nom[1]!==t)&&(this.nom=[e,t],this.nombres())}nombres(){let t=this._noms||(this._noms=[...this.root.querySelectorAll(`.ps-cab>span`)]),r=t[0].parentElement,i=getComputedStyle(t[0]),a=parseFloat(i.letterSpacing)/parseFloat(i.fontSize)||0,o=e.regla||(e.regla=document.createElement(`canvas`).getContext(`2d`));o.font=`${i.fontWeight} 100px ${i.fontFamily}`;let s=e=>o.measureText(e.toLocaleUpperCase()).width/100+e.length*a,c=this.root.classList.contains(`reto`),l=t.map((e,t)=>{if(c&&t)return 1/0;let n=getComputedStyle(e);return e.clientWidth-parseFloat(n.paddingLeft)-parseFloat(n.paddingRight)}),{letra:u,lados:d}=l[0]>0?O(this.nom,l,{letra:parseFloat(getComputedStyle(r).fontSize),alto:r.clientHeight,ancho:s}):{letra:0,lados:this.nom.map(T)};t.forEach((e,t)=>{let r=d[t],i=r.join(`
`),a=T(this.nom[t]).join(` · `);e.style.fontSize=u?`${u}px`:``,e._t!==i&&(e._t=i,e.innerHTML=r.length>1?r.map(e=>`<em>${n(e)}</em>`).join(``):n(r[0]||``),e.classList.toggle(`dos`,r.length>1)),r.join(` `)===T(this.nom[t]).join(` `)?e.removeAttribute(`title`):e.title=a})}reto(e){this.root.classList.contains(`reto`)!==!!e&&(this.root.classList.toggle(`reto`,!!e),this.nombres())}setScore(e,t,n,r){for(let[n,r]of[[`you`,e],[`rival`,t]]){let e=this.$(`[data-pel-n=${n}]`),t=Number(e.textContent),i=e.closest(`.pel-side`);e.textContent=r,Number.isFinite(+r)&&r!==``&&+r>t&&(Z(e,`sube`),Z(i,`gana`))}for(let e of this.root.querySelectorAll(`.pel-serve`))e.classList.toggle(`on`,e.dataset.pelS===n);r!=null&&(this.$(`[data-pel-mid]`).textContent=r)}saque(e){for(let t of this.root.querySelectorAll(`.pel-serve`))t.classList.toggle(`on`,t.dataset.pelS===e)}call(e,t,r,i=2,a=null){let s=this.$(`.pel-call`);s.querySelector(`h3`).textContent=e,s.querySelector(`p`).textContent=t||``;let c=s.querySelector(`.pc-vs`),l=a?.vs;c.hidden=!l,c.innerHTML=l?l.map(([e,t,r],i)=>`${i?`<i>VS</i>`:``}<span class="pc-eq ${r===`rojo`?`rojo`:`azul`}"><b>${n(e)}</b>${t?`<small>${n(t)}</small>`:``}</span>`).join(``):``,l&&(t=``),s.classList.add(`d`),s.classList.toggle(`solo`,!l&&!t&&!r&&!a?.racha),s.classList.toggle(`largo`,(t||``).length>46),s.classList.remove(`c-azul`,`c-rojo`),a?.col&&s.classList.add(`c-`+a.col);let u=s.querySelector(`.pel-racha`);u.hidden=!a?.racha,u.innerHTML=a?.racha?`${J}<span>${n(a.racha)}</span>`:``,s.querySelector(`p`).style.display=t?``:`none`;let d=s.querySelector(`.pel-kantari`);d.textContent=r?`«${r}»`:``,d.style.display=r?``:`none`,s.classList.add(`on`),this.callT=i,this.root.classList.add(`calling`),s.style.top=``;let f=this.$(`.pel-top`)?.getBoundingClientRect(),p=s.getBoundingClientRect(),m=this.root.getBoundingClientRect();f&&f.width>0&&p.right>f.left-12&&p.left<f.right+12&&p.top<f.bottom+12&&(s.style.top=`${Math.round(o(f.bottom-m.top)+12)}px`)}fin(e,t=5.4){this.quitaFin(!0),this.$(`.pel-call`).classList.remove(`on`),this.callT=0,this.finEl=ce(e),this.root.appendChild(this.finEl),this.finT=t,this.root.classList.add(`con-fin`)}quitaFin(e=!1){let t=this.finEl;t&&(this.finEl=null,this.finT=0,this.root.classList.remove(`con-fin`),e?t.remove():(t.classList.add(`fuera`),setTimeout(()=>t.remove(),420)))}tam(){let e=this._tam;if(e&&e[2]===l.w&&e[3]===l.h)return e;let t=this.root.clientWidth,n=this.root.clientHeight;return t?this._tam=[t,n,l.w,l.h]:[t,n]}sobre(e,t,n,r=!1){let i=this._sob||(this._sob=this.$(`.pel-sobre`));if(i){if(e==null){this._sobOn&&(this._sobOn=!1,i.classList.remove(`on`));return}(!this._sobOn||this._sobSolo!==r)&&(this._sobOn=!0,this._sobSolo=r,i.className=`pel-sobre on`+(n===`rojo`?` rojo`:``)+(r?` solo`:``)),i.style.transform=`translate3d(${e.toFixed(1)}px,${t.toFixed(1)}px,0) translate(-50%,-100%)`}}tanto(e,t={}){let r=this.$(`.pel-top`),i=this.$(`.pel-tanto`),a=this.$(`.pel-autor`),o=t.col===`rojo`;i.querySelector(`b`).textContent=e,i.className=`pel-tanto`+(t.lado===`rival`?` der`:``)+(o?` rojo`:``),Z(i),Z(r,`tantea`),a.querySelector(`.pa-carta`).innerHTML=t.carta||``,a.querySelector(`small`).textContent=t.sobre||``,a.querySelector(`.pa-tx b`).textContent=Te(t.nombre||``),a.querySelector(`em`).innerHTML=t.racha?`${J}<span>${n(t.racha)}</span>`:``,a.className=`pel-autor on`+(o?` rojo`:``),this.$(`.pel-call`).classList.remove(`on`),this.callT=0,this.gT=0,Q(this._g),this.autorT=t.secs||2.8,this.root.classList.add(`calling`)}comenta(e){let t=this._com||(this._com=this.$(`.pel-com`));if(t){if(!e){t.classList.remove(`on`),this.comT=0,this.comSig=null;return}if(this.comT>0&&this.comVisto<2.4){this.comSig=e;return}this.comVisto=0,t.className=`pel-com `+(e.r===`e`?`e`:`n`),t.innerHTML=`<i class="pc-q" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-6 9a6 6 0 0 0 5 5.9V21h2v-3.1A6 6 0 0 0 18 12h-2a4 4 0 0 1-8 0z" fill="currentColor"/></svg></i><b>${n(e.rol)}</b><p>${n(e.texto)}</p>`,X(t),t.classList.add(`on`),this.comT=Math.min(6,2.6+e.texto.length/30)}}setRacha(e,t,n=``){for(let r of this.root.querySelectorAll(`.ps-racha`)){let i=r.dataset.pelR===e&&!!t,a=i?String(t):``;r._t!==a&&(r._t=a,r.innerHTML=i?J:``,r.classList.toggle(`on`,i),i?(r.setAttribute(`role`,`img`),r.setAttribute(`aria-label`,n),r.title=n):(r.removeAttribute(`aria-label`),r.removeAttribute(`title`)))}}quality(e,t=``,r=``){let i=this.$(`.pel-q`);i.className=`pel-q`+(r?` k-`+r:``);{let e=this.$(`.pel-tip`);e?._t?requestAnimationFrame(()=>this.ponTip(e)):i.style.removeProperty(`--q-baja`)}i.innerHTML=e?`<b>${n(e)}</b><small>${n(t)}</small>`:``,e?Z(i):Q(i),this.qT=r?1:.8}teclas(e){this.$(`.pel-teclas`)?.classList.toggle(`on`,!!e&&/teclado|consola/.test(s()))}tip(e){let t=this.$(`.pel-tip`),n=e||``;t._t!==n&&(t._t=n,n&&(t.textContent=n,clearTimeout(this._tipT),clearTimeout(this._tipT0),this._tipT0=setTimeout(()=>this.ponTip(t),0),this._tipT=setTimeout(()=>this.ponTip(t),160))),t.classList.toggle(`on`,!!e)}ponTip(e){let t=this._nq||(this._nq=this.$(`.pel-q`));if(t?.style.removeProperty(`--q-baja`),e.style.top=e.style.bottom=``,innerHeight>520&&innerWidth>560)return;let n=this.$(`.pel-top`)?.getBoundingClientRect(),r=e.getBoundingClientRect(),i=this.root.getBoundingClientRect();if(n&&n.width>0&&r.right>n.left-12&&r.left<n.right+12&&r.top<n.bottom+18&&(e.style.bottom=`auto`,e.style.top=`${Math.round(o(n.bottom-i.top)+(innerWidth<=560?48:20))}px`),this.gT>0&&this._g){let t=this._g.getBoundingClientRect(),n=/matrix\([^)]*,\s*([-\d.]+),\s*[-\d.]+\)/.exec(getComputedStyle(this._g).transform),r=t.width/Math.max(1,this._g.offsetWidth),a=(n?+n[1]:0)*r,s={left:t.left-a,right:t.right-a,top:t.top,bottom:t.bottom},c=e.getBoundingClientRect();c.right>s.left-8&&c.left<s.right+8&&c.top<s.bottom+6&&c.bottom>s.top-6&&(e.style.bottom=`auto`,e.style.top=`${Math.round(o(s.bottom-i.top)+10)}px`)}if(t?.textContent){let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();r.width>0&&n.right>r.left&&n.left<r.right&&n.bottom+8>r.top&&n.top<r.bottom&&t.style.setProperty(`--q-baja`,`${Math.ceil(o(n.bottom+8-r.top))}px`)}}ready(e){this.$(`.pel-hit`).classList.toggle(`ready`,!!e)}esprint(e,t){let n=this._esp||(this._esp=this.$(`.pel-sprint`));if(!n)return;let r=+!!e+(t?0:2);n._k!==r&&(n._k=r,n.classList.toggle(`on`,!!e),n.classList.toggle(`no`,!t))}bolas(e,t,r,i,a){let o=this.bolaEl;if(!o)return;o.hidden=!r,r||this.abreBolas?.(!1);let s=e.map(e=>e.n).join()+`|`+(t?.n??``)+`|`+r+`|`+a;o._k!==s&&(o._k=s,o.querySelector(`.pr-bnom`).textContent=t?i(t)[0]:``,o.querySelector(`.pb-pista`).innerHTML=a,o.querySelector(`.pb-lista`).innerHTML=e.map(e=>{let[a,o]=i(e);return`<button type="button" class="pr-op" role="menuitemradio" data-bola="${e.n}" aria-checked="${e===t}"${r?``:` disabled`}>${xe}<b>${n(a)}</b><small>${n(o)}</small></button>`}).join(``))}timing(e){let t=this._tr||(this._tr=this.$(`.pel-tring`));if(!t)return;let n=e!=null&&e>-.12&&e<.9,r=n?Math.max(0,Math.min(1,(e-.03)/.75)):1,i=n?Math.round((1+r*.95)*100)/100:0;t._v!==i&&(t._v=i,t.classList.toggle(`on`,n),t.classList.toggle(`now`,n&&Math.abs(e-.03)<.07),n&&(t.style.transform=`scale(${i})`))}hitLabel(e){this._hlPide=e,this._super&&(e=this.txt.superBtn||`SÚPER`);let t=this._hl||(this._hl=this.$(`.pel-hl`));t&&t._t!==e&&(t._t=e,t.parentElement._max||(t.textContent=e,f(t.parentElement)))}emocion(e,t){let n=this._hb||(this._hb=this.$(`.pel-hit`)),r=this._emoEl||(this._emoEl=this.$(`.ps-emo`));if(!n||!r)return;let i=e==null?`no`:Math.round(Math.min(1,e)*50)+(t?`L`:``);if(this._emoK===i)return;this._emoK=i;let a=!!t&&e!=null,o=this.txt.superTxt?.boton||`Súper golpe`;e!=null&&e>(this._emoV??e)+.004&&Z(r,`sube`),this._emoV=e,r.hidden=e==null,r.classList.toggle(`llena`,a),e!=null&&(r.querySelector(`u`).style.transform=`scaleX(${Math.round(Math.min(1,e)*50)/50})`),this._super!==a&&(this._super=a,n.classList.toggle(`super`,a),n.setAttribute(`aria-label`,a?o:this.txt.hit),this.hitLabel(this._hlPide||this.txt.hit))}charge(e,t,n=1){for(let[r,i]of[[`hit`,`.pel-hit`],[`cut`,`.pel-cut`],[`drop`,`.pel-dejada`]]){let a=this.$(i);if(!a)continue;let o=t===r?Math.round(e*100)/100:0,s=o+`:`+n.toFixed(2);if(a._cp===s)continue;a._cp=s;let c=a._ll||(a._ll=a.querySelector(`.pel-llena>i`));c&&(c.style.transform=`translateY(${((1-o)/1.04*100).toFixed(1)}%)`);let l=(n*100).toFixed(0)+`%`;a._tp!==l&&(a._tp=l,a.style.setProperty(`--tope`,l));let u=o>=.995,d=o>0&&n<.99&&o>=n-.01,p=a.classList.contains(`full`)||a.classList.contains(`tope`);a.classList.toggle(`charging`,o>0),a.classList.toggle(`full`,u),a.classList.toggle(`tope`,d),a.style.background&&(a.style.background=``);{let e=a.querySelector(`.pel-hl`)||a.querySelector(`span`);if(e&&u&&!a._max){a._max=!0,a._lab=e.textContent,e.textContent=this.txt.potMax||`MAX`,f(a);try{navigator.vibrate?.(18)}catch{}}else e&&!u&&a._max&&(a._max=!1,e.textContent=e._t??a._lab,f(a))}let m=a._pw===void 0?a._pw=a.querySelector(`.pel-pw`):a._pw,h=m&&(m._vis??(m._vis=getComputedStyle(m).display!==`none`));if(m&&h){let e=u?this.txt.potMax||`MÁX`:d||o>0?`${Math.round(o*100)} %`:``;if(m._t!==e&&(m._t=e,m.textContent=e),d&&!u&&!p)try{navigator.vibrate?.(8)}catch{}o||m.classList.remove(`pop`)}}}golpe(e,t,r=!1,i=``){let a=this._g||(this._g=this.$(`.pel-golpe`));if(!a||!e||this.gFijo>0&&!i&&!r)return;this.gFijo=i?1.8:0;let o=this.$(`.pel-score`),s=this._scH||(this._scH=o?.offsetHeight||0);s&&a._alto!==s&&(a._alto=s,a.style.setProperty(`--pg-y`,`${s+23}px`),a.style.setProperty(`--pg-x`,`0px`)),a.className=`pel-golpe `+(t===`azul`?`azul`:`rojo`)+(r?` oro`:``),a.innerHTML=`<b>${n(e)}</b>${i?`<i>${n(i)}</i>`:``}`,Z(a),this.gT=i?3:2.4;{let e=this.$(`.pel-tip`);e?._t&&requestAnimationFrame(()=>this.ponTip(e))}}tick(e){if(this.gFijo>0&&(this.gFijo-=e),this.gT>0&&(this.gT-=e)<=0&&Q(this._g),this.comT>0&&(this.comVisto+=e,(this.comT-=e)<=0&&this._com?.classList.remove(`on`)),this.comSig&&(this.comT<=0||this.comVisto>=2.4)){let e=this.comSig;this.comSig=null,this.comT=0,this.comenta(e)}this.finT>0&&(this.finT-=e)<=0&&this.quitaFin(),this.callT>0&&(this.callT-=e)<=0&&(this.$(`.pel-call`).classList.remove(`on`),this.autorT>0||this.root.classList.remove(`calling`)),this.autorT>0&&(this.autorT-=e)<=0&&(this.$(`.pel-autor`).classList.remove(`on`),this.callT>0||this.root.classList.remove(`calling`)),this.qT>0&&(this.qT-=e)<=0&&Q(this.$(`.pel-q`)),this.avisoT>0&&!(innerHeight>innerWidth&&this.root.classList.contains(`calling`))&&(this.avisoT-=e)<=0&&(this.$(`.pr-aviso`)?.classList.remove(`on`),this.root.classList.remove(`avisa`))}panel(e,{entero:t=!1}={}){this.onPanel?.();let n=t&&!!this.panelEl?.querySelector(`.fp`);this.closePanel(),this.abreMenu?.(!1);let r=document.createElement(`div`);if(r.className=t?`pel-panel entero`:`pel-panel`,r.innerHTML=t?e:`<div class="pel-card">${e}</div>`,this.root.appendChild(r),this.panelEl=r,this.root.classList.add(`paneled`),t)return n&&r.firstElementChild.classList.add(`sigue`),r;let i=r.firstElementChild,a=()=>i.classList.toggle(`desliza`,i.scrollHeight>i.clientHeight+2);if(typeof ResizeObserver==`function`){let e=new ResizeObserver(a);e.observe(i);for(let t of i.children)e.observe(t);r._ro=e}return requestAnimationFrame(a),r}closePanel(){let e=this.panelEl;e&&(this.panelEl=null,e._ro?.disconnect(),e.classList.add(`pel-fuera`),setTimeout(()=>e.remove(),220)),this.root.classList.remove(`paneled`)}controls(e){for(let t of[`.pel-stick`,`.pel-btns`,`.pel-stickhint`]){let n=this.$(t);n&&(n.style.visibility=e?``:`hidden`)}}destroy(){removeEventListener(`resize`,this.onFit),this.fueraMenu&&removeEventListener(`pointerdown`,this.fueraMenu,!0);let e=this.root;e.classList.add(`pel-fuera`),setTimeout(()=>e.remove(),320)}},Te=e=>String(e).replace(/\s*\([^)]*\)/g,``),Ee=`.champ{position:fixed;inset:0;z-index:6000;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 42%,#4a1a6e 0%,#1a0a30 55%,#07030f 100%);font-family:'MZ Texto',sans-serif;color:#fff;animation:chIn .4s ease-out}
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
@media (orientation:landscape) and (max-height:520px){.ch-box{grid-template-columns:auto 1fr;column-gap:24px;text-align:left;justify-items:start;max-width:calc(94vw / var(--z, 1))}.ch-obj{grid-row:1/span 6;width:min(200px,calc(40dvh / var(--z, 1)))}.ch-title{font-size:var(--fs-display)}.ch-name{font-size:var(--fs-lg)}.ch-btn{min-height:44px}}`;function De(e,t,n=!1){let r=e.getContext(`2d`),i=Math.min(2,devicePixelRatio||1),a=0,o=0,s=()=>{a=e.width=innerWidth*i,o=e.height=innerHeight*i};s(),addEventListener(`resize`,s);let c=[],l=[],u=performance.now(),d=u,f=0,p=.5,m=e=>{for(let n=0;n<e;n++)c.push({x:Math.random()*a,y:-20*i-Math.random()*o*.6,vx:(Math.random()-.5)*80*i,vy:(60+Math.random()*120)*i,a:Math.random()*6.3,va:(Math.random()-.5)*10,w:(6+Math.random()*6)*i,h:(3+Math.random()*4)*i,c:t[Math.random()*t.length|0],ph:Math.random()*6.3})},h=()=>{let e=a*(.15+Math.random()*.7),n=o*(.12+Math.random()*.35),r=t[Math.random()*t.length|0];for(let t=0;t<60;t++){let a=t/60*6.283,o=(120+Math.random()*160)*i;l.push({x:e,y:n,vx:Math.cos(a)*o,vy:Math.sin(a)*o,life:1.2+Math.random()*.5,t:0,c:r})}};m(n?70:160);let g=e=>{let t=Math.min(.05,(e-d)/1e3),s=(e-u)/1e3;d=e,r.clearRect(0,0,a,o),s<6&&Math.random()<.5&&m(3),!n&&(p-=t)<=0&&s<9&&(h(),p=.45+Math.random()*.6);for(let e=c.length-1;e>=0;e--){let n=c[e];if(n.x+=(n.vx+Math.sin(s*3+n.ph)*30*i)*t,n.y+=n.vy*t,n.a+=n.va*t,n.y>o+30){c.splice(e,1);continue}r.save(),r.translate(n.x,n.y),r.rotate(n.a),r.scale(1,Math.abs(Math.cos(n.a*1.7))+.15),r.fillStyle=n.c,r.fillRect(-n.w/2,-n.h/2,n.w,n.h),r.restore()}r.globalCompositeOperation=`lighter`;for(let e=l.length-1;e>=0;e--){let n=l[e];if(n.t+=t,n.t>n.life){l.splice(e,1);continue}n.vx*=.985,n.vy=n.vy*.985+90*i*t;let a=n.x,o=n.y;n.x+=n.vx*t,n.y+=n.vy*t;let s=1-n.t/n.life;r.strokeStyle=n.c,r.globalAlpha=s,r.lineWidth=2.4*i,r.beginPath(),r.moveTo(a,o),r.lineTo(n.x,n.y),r.stroke()}r.globalAlpha=1,r.globalCompositeOperation=`source-over`,f=requestAnimationFrame(g)};return f=requestAnimationFrame(g),()=>{cancelAnimationFrame(f),removeEventListener(`resize`,s)}}function $(e){try{e?.fanfare?.();let t=e?.ctx,n=e?.sfx;if(!t||!n)return;let r=5.5,i=t.createBuffer(1,t.sampleRate*r,t.sampleRate),a=i.getChannelData(0);for(let e=0;e<a.length;e++){let n=e/t.sampleRate,i=Math.min(1,n/.6)*Math.min(1,(r-n)/1.6);a[e]=(Math.random()*2-1)*i*(.55+.45*(Math.random()<.02))}let o=t.createBufferSource();o.buffer=i;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=900,s.Q.value=.5;let c=t.createGain();c.gain.value=.35,o.connect(s),s.connect(c),c.connect(n),o.start();for(let t=0;t<40;t++)e.noiseBurst?.(.03,2200+Math.random()*1500,1.5,.12,n,.4+Math.random()*4)}catch{}}function Oe({kind:e=`pelota`,title:t,kicker:r,name:a=``,sub:o=``,score:s=``,sound:l=null,button:d=`¡Zorionak!`}={}){if(window.__autoWin)return Promise.resolve();u(`champ-css`,Ee);let f=e===`futbol`?[`#d6001c`,`#ffffff`,`#0a2a6b`,i(`#ff9bd8`)]:[`#c8222a`,`#ffffff`,i(`#ff9bd8`),`#2f7d4a`];return new Promise(i=>{let u=document.createElement(`div`);u.className=`champ`,u.innerHTML=`<div class="ch-rays"></div><canvas></canvas><div class="ch-box">${c(e===`futbol`?`trophy`:`txapela`,260,`ch-obj`)}
      <div class="ch-kick">${n(r||(e===`futbol`?`Liga Navarra`:`Torneo de mano`))}</div>
      <h1 class="ch-title">${n(t||(e===`futbol`?`¡Campeones!`:`¡Txapeldun!`))}</h1>
      ${a?`<div class="ch-name">${n(a)}</div>`:``}${o?`<div class="ch-sub">${n(o)}</div>`:``}${s?`<div class="ch-score">${n(s)}</div>`:``}
      <button class="ch-btn">${n(d)}</button></div>`,document.body.appendChild(u);let p=De(u.querySelector(`canvas`),f);$(l),setTimeout(()=>l?.ui?.(`coin`),1150);let m=u.querySelector(`.ch-btn`),h=!1;setTimeout(()=>{h=!0,m.focus({preventScroll:!0})},2600);let g=()=>{h&&(h=!1,removeEventListener(`keydown`,_,!0),u.classList.add(`out`),setTimeout(()=>{p(),u.remove(),i()},500))},_=e=>{[`enter`,` `,`e`,`escape`].includes(e.key.toLowerCase())&&(e.preventDefault(),e.stopImmediatePropagation(),g())};addEventListener(`keydown`,_,!0),m.onclick=g})}export{v as _,Se as a,h as b,_e as c,M as d,oe as f,_ as g,O as h,we as i,le as l,ae as m,De as n,Y as o,re as p,Oe as r,ye as s,$ as t,H as u,y as v,b as y};