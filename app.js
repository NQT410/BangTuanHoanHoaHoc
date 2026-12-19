const $=id=>document.getElementById(id);
let data=[],active=1,filter=null,play=true,shell=true,trail=true,spin=true,speed=1,yaw=.4,pitch=.25,zoom=1,drag=null,t=0,last=0;
const blockColors={s:["#e57f9f","#fbd0dc"],p:["#eec03f","#fdeea8"],d:["#6dbb66","#cdeec3"],f:["#5eaad9","#c8e5f6"]};
const blockNames={s:"Nguyên tố s",p:"Nguyên tố p",d:"Nguyên tố d",f:"Nguyên tố f (Lanthan, Actini)"};
const cats={A:"Kim loại nhóm A",T:"Kim loại chuyển tiếp",M:"Á kim",N:"Phi kim",G:"Khí hiếm"};
const catColors={A:"#f49ab8",T:"#86bbff",M:"#f6b866",N:"#ffe27a",G:"#c6adff"};
const roman=["","I","II","III","IV","V","VI","VII","VIII"];
function groupLabel(g){if(g<=2)return roman[g]+"A";if(g>=13)return roman[g-10]+"A";if(g<=7)return roman[g]+"B";if(g<=10)return"VIIIB";return roman[g-10]+"B"}
function plain(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d")}
function groupName(e){if(e.f!==null)return e.per===6?"họ Lanthan (nhóm IIIB)":"họ Actini (nhóm IIIB)";return`nhóm ${groupLabel(e.g)} (cột ${e.g})`}
function state(z){return z>=95?"Chưa xác định (nguyên tố nhân tạo)":([1,7,8,9,17,2,10,18,36,54,86,118].includes(z)?"Khí":[35,80].includes(z)?"Lỏng":"Rắn")}
function fmt(c){const sup="⁰¹²³⁴⁵⁶⁷⁸⁹";return Object.keys(c).filter(k=>c[k]).sort((a,b)=>+a[0]-+b[0]||"spdf".indexOf(a[1])-"spdf".indexOf(b[1])).map(k=>k+String(c[k]).split("").map(x=>sup[+x]).join("")).join(" ")}
function shortConfig(e){let noble=[2,10,18,36,54,86,118].filter(n=>n<e.Z).pop();if(!noble)return fmt(e.c);let core={};let left=noble,order=["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"],cap={s:2,p:6,d:10,f:14};for(let k of order){if(!left)break;let v=Math.min(cap[k[1]],left);core[k]=v;left-=v}let rest={};for(let k in e.c)if(e.c[k]-(core[k]||0)>0)rest[k]=e.c[k]- (core[k]||0);return`[${data[noble-1].s}] `+fmt(rest)}
function pos(e){if(e.f!==null)return[3+e.f,8+(e.per-6)];return[e.g,e.per]}
function drawTable(){
 const root=$("periodic");root.innerHTML="";
 const blank=document.createElement("div");root.append(blank);
 for(let g=1;g<=18;g++){let d=document.createElement("div");d.className="group";d.textContent=groupLabel(g)+"\n"+g;root.append(d)}
 for(let p=1;p<=7;p++){let pd=document.createElement("div");pd.className="period";pd.textContent=p;root.append(pd);for(let g=1;g<=18;g++){let e=data.find(x=>x.f===null&&x.per===p&&x.g===g);if(e)root.append(makeCell(e));else if((p===6||p===7)&&g===3){let d=document.createElement("div");d.className="fplaceholder";d.textContent=p===6?"57–71":"89–103";root.append(d)}else root.append(document.createElement("div"))}}
 for(let p=6;p<=7;p++){let lab=document.createElement("div");lab.className="flabel";lab.textContent=p===6?"Họ Lanthan":"Họ Actini";root.append(lab);for(let i=0;i<18;i++){let e=data.find(x=>x.f===i&&x.per===p);root.append(e?makeCell(e):document.createElement("div"))}}
}
function makeCell(e){let d=document.createElement("button");d.className="element";d.dataset.z=e.Z;d.style.background=blockColors[e.blk][1];d.innerHTML=`<span class="band" style="background:${blockColors[e.blk][0]}"></span><span class="z">${e.Z}</span><span class="mass">${e.mtxt}</span><strong>${e.s}</strong><small>${e.name.length<=10?e.name:e.name.slice(0,9)+"…"}</small>`;d.onclick=()=>openElement(e.Z);return d}
function applyFilter(){let q=plain($("search").value.trim());document.querySelectorAll(".element").forEach(el=>{let e=data[+el.dataset.z-1],hay=plain([e.s,e.name,e.vn,e.Z].join(" "));el.classList.toggle("dim",!!((q&&!hay.includes(q)&&e.s.toLowerCase()!==q)|| (filter&&e.blk!==filter)))})}
function setupFilters(){let f=$("filters"),leg=$("legend");for(let b of ["s","p","d","f"]){let btn=document.createElement("button");btn.className="filter";btn.innerHTML=`<i class="swatch" style="background:${blockColors[b][1]};border-top:5px solid ${blockColors[b][0]}"></i>${blockNames[b]}`;btn.onclick=()=>{filter=filter===b?null:b;document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));if(filter)btn.classList.add("active");applyFilter()};f.append(btn);let item=document.createElement("span");item.innerHTML=`<i class="swatch" style="background:${blockColors[b][0]}"></i>${blockNames[b]}`;leg.append(item)}}
function openElement(z){active=z;let e=data[z-1],A=Math.max(z,Math.round(e.mass)),sh=e.sh; $("overlay").classList.add("open");$("sym").textContent=`${e.s}   Z = ${z}`;$("ename").textContent=e.name;$("vn").textContent=e.vn?"Tên thường gọi: "+e.vn:"";$("cat").textContent=cats[e.cat];$("cat").style.background=catColors[e.cat];$("proton").textContent=z;$("electron").textContent=z;$("neutron").textContent=A-z;
let vals=[["Nguyên tử khối",e.mtxt+(e.rad?" (phóng xạ)":"")],["Vị trí",`Ô ${z}, chu kì ${e.per}, ${groupName(e)}`],["Khối","Nguyên tố "+e.blk],["Ở 25 °C",state(z)],["Số lớp electron",`${sh.length} lớp: ${sh.join(", ")}`],["Lớp ngoài cùng",`${sh.at(-1)} electron`],["Cấu hình",fmt(e.c)],["Viết gọn",shortConfig(e)]];
$("facts").innerHTML=vals.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("");document.title=`Mô hình nguyên tử — ${e.name} (${e.s})`;t=0;drawAtom()}
function close(){ $("overlay").classList.remove("open");document.title="Bảng tuần hoàn các nguyên tố hoá học"}
$("close").onclick=close;$("prev").onclick=()=>openElement(active===1?118:active-1);$("next").onclick=()=>openElement(active===118?1:active+1);
document.addEventListener("keydown",e=>{if(!$("overlay").classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")$("prev").click();if(e.key==="ArrowRight")$("next").click()});
$("search").addEventListener("input",applyFilter);$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){let el=[...document.querySelectorAll(".element")].find(x=>!x.classList.contains("dim"));if(el)openElement(+el.dataset.z)}});
document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>{let k=b.dataset.toggle;if(k==="play")play=!play;if(k==="shell")shell=!shell;if(k==="trail")trail=!trail;if(k==="spin")spin=!spin;b.classList.toggle("on",({play,shell,trail,spin})[k]);if(k==="play")b.textContent=play?"Đang chạy":"Tạm dừng"});
$("speed").oninput=e=>speed=+e.target.value;
const canvas=$("atom"),ctx=canvas.getContext("2d");let W=0,H=0;
function resize(){let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
new ResizeObserver(resize).observe(canvas);
canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);canvas.style.cursor="grabbing"});
canvas.addEventListener("pointermove",e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.008;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY]});
canvas.addEventListener("pointerup",()=>{drag=null;canvas.style.cursor="grab"});
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.45,Math.min(2.5,zoom*(e.deltaY>0?.92:1.08)))},{passive:false});
function rot(x,y,z){let cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x1=x*cy-z*sy,z1=x*sy+z*cy;return[x1,y1=y*cp-z1*sp,y*sp+z1*cp]}
function drawAtom(){if(!W||!H)return;let e=data[active-1],sh=e.sh,A=Math.max(e.Z,Math.round(e.mass));ctx.clearRect(0,0,W,H);ctx.fillStyle="#061230";ctx.fillRect(0,0,W,H);
for(let i=0;i<75;i++){let x=(i*173.3)%W,y=(i*97.7)%H;ctx.fillStyle=`rgba(190,215,255,${.12+(i%4)*.08})`;ctx.fillRect(x,y,1.3,1.3)}
let scale=Math.min(W,H)*.105*zoom,center=[W*.5,H*.52],R=.42*Math.cbrt(A)+.1,nrad=R*Math.min(1,1.5/Math.max(R,.5)),ga=Math.PI*(3-Math.sqrt(5)),nuc=[];
for(let i=0;i<A;i++){let yy=1-2*(i+.5)/A,ss=Math.sqrt(Math.max(0,1-yy*yy)),r=R*Math.cbrt((i+.5)/A)*Math.min(1,1.5/Math.max(R,.5)),a=i*ga;nuc.push([r*ss*Math.cos(a),r*yy,r*ss*Math.sin(a),i%2===0])}
let shells=sh.map((n,i)=>2.4+i*1.7),orbits=[],electrons=[];
sh.forEach((cnt,si)=>{let nr=cnt<=8?cnt:Math.min(8,Math.ceil(cnt/3));for(let k=0;k<nr;k++){let yy=nr===1?.9:1-(k+.5)/nr*1.6,ss=Math.sqrt(1-yy*yy),a=k*2.4+si*1.1,n=[ss*Math.cos(a),yy,ss*Math.sin(a)],u=norm(cross(n,[Math.abs(n[0])<.9?1:0,Math.abs(n[0])<.9?0:1,0])),v=cross(n,u),gold=si===sh.length-1&&k===0;orbits.push({u,v,r:shells[si],gold,si,ri:k});for(let j=0;j<Math.ceil(cnt/nr);j++)if(j*nr+k<cnt)electrons.push({u,v,r:shells[si],a:j*2*Math.PI/Math.ceil(cnt/nr)+k*.7+si,w:1.6/(1+si*.35)})}});
function norm(v){let l=Math.hypot(...v)||1;return v.map(x=>x/l)}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function project(p){let q=rot(...p);return[center[0]+q[0]*scale,center[1]+q[1]*scale,q[2]]}
if(shell)orbits.forEach(o=>{ctx.beginPath();for(let j=0;j<=100;j++){let a=j*Math.PI*2/100,p=project(o.u.map((v,k)=>o.r*(Math.cos(a)*v+Math.sin(a)*o.v[k])));if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1])}ctx.strokeStyle=o.gold?"#ffb34766":"#4d83c566";ctx.lineWidth=o.gold?2:1;ctx.stroke()});
let pts=nuc.map(p=>({p,depth:project(p).at(-1),type:p[3]}));pts.sort((a,b)=>a.depth-b.depth);pts.forEach(o=>{let p=project(o.p),r=Math.max(2,Math.min(5,scale*.12));ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.fillStyle=o.type?"#ff6b76":"#4d9bff";ctx.fill();ctx.strokeStyle="#07142d";ctx.stroke()});
electrons.forEach(o=>{let a=o.a+(play?t*o.w*speed:0),p=project(o.u.map((v,k)=>o.r*(Math.cos(a)*v+Math.sin(a)*o.v[k])));if(trail){for(let j=1;j<=10;j++){let b=a-j*.13,pp=project(o.u.map((v,k)=>o.r*(Math.cos(b)*v+Math.sin(b)*o.v[k])));ctx.beginPath();ctx.moveTo(pp[0],pp[1]);ctx.lineTo(p[0],p[1]);ctx.strokeStyle=`rgba(143,243,255,${.3*(1-j/10)})`;ctx.stroke()}}ctx.beginPath();ctx.arc(p[0],p[1],3.4,0,Math.PI*2);ctx.fillStyle="#e8fdff";ctx.shadowColor="#9ff0ff";ctx.shadowBlur=13;ctx.fill();ctx.shadowBlur=0});
ctx.fillStyle="#a9b6d6";ctx.font="12px Segoe UI,Arial";ctx.fillText("Hạt nhân",center[0]-25,center[1]+scale*nrad+24);
}
function frame(now){if(last)t+=(now-last)/1000;last=now;if(spin&&!drag)yaw+=.0015;if($("overlay").classList.contains("open"))drawAtom();requestAnimationFrame(frame)}
fetch("elements.json").then(r=>r.json()).then(d=>{data=d;setupFilters();drawTable();requestAnimationFrame(frame)}).catch(()=>alert("Không tải được dữ liệu elements.json. Hãy giữ file này cùng thư mục với index.html."));
