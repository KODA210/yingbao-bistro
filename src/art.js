/* 原创 SVG 食材插画：每道菜按实际食材绘制，不使用照片、远程图片或字体。 */
let artSerial=0;
function dishArt(r,hero=false){
 const uid='dish'+(++artSerial),seed=[...r.id].reduce((a,c)=>a+c.charCodeAt(0),0);
 let v=seed;const rand=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296};
 const colors=['#ead6ba','#e8ddc9','#e3dfc7','#efd8c9'];
 let s=`<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${r.name} · 原创食材插画"><defs><radialGradient id="${uid}p"><stop stop-color="#fffdf3"/><stop offset=".78" stop-color="#f8f1df"/><stop offset="1" stop-color="#dfd5bf"/></radialGradient><filter id="${uid}s" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="360" height="240" fill="${colors[seed%4]}"/><path d="M-20 28 Q110 100 80 260 L-10 260Z" fill="#ffffff" opacity=".2"/><path d="M290 0L360 70M310 0L360 50M330 0L360 30" stroke="#fff" stroke-width="2" opacity=".22"/><ellipse cx="182" cy="145" rx="130" ry="73" fill="#786448" opacity=".17" filter="url(#${uid}s)"/><ellipse cx="180" cy="126" rx="138" ry="86" fill="#faf6e9"/><ellipse cx="180" cy="122" rx="126" ry="76" fill="url(#${uid}p)"/><ellipse cx="180" cy="120" rx="114" ry="65" fill="#f3ead4" stroke="#dcd4bd" stroke-width="1.5"/>`;
 const soup=r.art.includes('soup'),custard=r.art.includes('custard'),rice=r.art.includes('rice'),noodles=r.art.includes('noodles');
 if(soup)s+=`<ellipse cx="180" cy="120" rx="112" ry="64" fill="${r.art.includes('tomato')?'#e7a16e':'#e3cc8a'}"/><ellipse cx="166" cy="109" rx="85" ry="45" fill="#fff6ce" opacity=".18"/>`;
 if(custard)s+='<ellipse cx="180" cy="120" rx="111" ry="63" fill="#efd574"/><path d="M98 91Q154 57 228 87" fill="none" stroke="#fff4be" stroke-width="7" stroke-linecap="round"/>';
 if(rice){for(let i=0;i<120;i++){let a=rand()*6.28,d=Math.sqrt(rand()),x=180+Math.cos(a)*d*102,y=120+Math.sin(a)*d*54;s+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.1" transform="rotate(${rand()*180} ${x} ${y})" fill="${i%3?'#fff9df':'#eadcb1'}"/>`}}
 if(noodles){s+='<ellipse cx="180" cy="120" rx="111" ry="63" fill="#cdac72"/>';for(let i=0;i<18;i++){let y=84+i*4;s+=`<path d="M${101+rand()*15} ${y} Q160 ${y-18} 210 ${y+2} T${262-rand()*15} ${y+4}" fill="none" stroke="${i%2?'#f5df97':'#ead18a'}" stroke-width="4" stroke-linecap="round"/>`}}
 const wholeFish=r.id==='steamed-fish';
 let kinds=r.art.filter(t=>!['rice','soup','custard','noodles','fish'].includes(t));
 if(wholeFish) kinds=['scallion'];
 const count=soup?14:rice?17:noodles?13:custard?12:24;
 for(let i=0;i<count;i++){
   const a=(i*2.399)+rand()*.35,d=Math.sqrt((i+.5)/count),x=180+Math.cos(a)*d*92,y=121+Math.sin(a)*d*48;
   const t=kinds[i%kinds.length]||'scallion',angle=rand()*100-50;
   s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(0)})">`;
   if(t==='tomato')s+='<path d="M-22 10Q-19-18 5-18L22 11Q3 24-22 10Z" fill="#cc5237" stroke="#a83e2b" stroke-width="1"/><path d="M-14 9Q-12-10 3-10L14 9Z" fill="#e9754d"/><path d="M-7 4L-3-2M3 6L6 1" stroke="#f6c887" stroke-width="3" stroke-linecap="round"/>';
   else if(t==='egg')s+='<path d="M-22 3L-14-9L-5-7L3-15L14-10L12 0L22 7L10 16L-3 11L-17 15Z" fill="#e9b83f"/><path d="M-18 2L-10-6L-3-3L4-10L12-7L9 3L17 6L9 10L-3 6L-14 10Z" fill="#f6d66a"/>';
   else if(t==='cucumber'||t==='luffa')s+='<path d="M-22 0A23 17 0 0 0 22 0Z" fill="#83a75a"/><path d="M-19 0A20 13 0 0 0 19 0Z" fill="#c5d69a"/><path d="M-10 3L-7 6M0 4L0 9M10 3L7 6" stroke="#f2edd0" stroke-width="3" stroke-linecap="round"/>';
   else if(t==='ball')s+='<ellipse cx="1" cy="4" rx="16" ry="12" fill="#cda994" opacity=".4"/><ellipse rx="16" ry="13" fill="#f2d4bc"/><path d="M-10-3Q-5-10 3-9" fill="none" stroke="#fff2df" stroke-width="4" stroke-linecap="round"/><circle cx="6" cy="4" r="1.2" fill="#d8aa94"/>';
   else if(t==='shrimp')s+='<path d="M11-10C-12-24-24 5-6 13C4 18 15 7 9 2" fill="none" stroke="#c17454" stroke-width="13" stroke-linecap="round"/><path d="M11-12C-11-24-23 3-6 11C4 16 14 6 9 1" fill="none" stroke="#efb18a" stroke-width="10" stroke-linecap="round"/><path d="M-9-13L-6-6M-17-4L-9-2M-14 7L-7 4" stroke="#fce0bb" stroke-width="2"/><path d="M12-10L23-16L23-6Z" fill="#d57d58"/>';
   else if(t==='broccoli')s+='<path d="M-4 17L-2 0L7-6L11-2L4 6L5 18Z" fill="#92ae60"/><g fill="#4c7540"><circle cx="-12" cy="-4" r="11"/><circle cy="-10" r="12"/><circle cx="13" cy="-3" r="11"/></g><g fill="#7d9b4d"><circle cx="-13" cy="-8" r="5"/><circle cx="1" cy="-15" r="6"/><circle cx="13" cy="-8" r="5"/></g>';
   else if(t==='carrot')s+='<ellipse rx="15" ry="10" fill="#cf7937"/><ellipse cy="-2" rx="15" ry="10" fill="#eaa154"/><circle cy="-2" r="5" fill="#f0b669"/>';
   else if(t==='mushroom')s+='<path d="M-5 3L-5 17Q1 21 7 16L5 3" fill="#e7cfaa"/><path d="M-22 3C-18-22 17-23 23 3Q0 16-22 3Z" fill="#79523a"/><path d="M-13-3Q0-15 15-3" fill="none" stroke="#a78158" stroke-width="3"/><path d="M-19 4Q0 11 20 4" fill="none" stroke="#d3b48b" stroke-width="3"/>';
   else if(t==='greens'||t==='lettuce')s+='<path d="M-22 2Q-26-8-16-10Q-14-23-4-15Q7-25 13-11Q28-10 23 3Q20 14 6 16Q-8 22-22 2Z" fill="#5d8547"/><path d="M-18-2Q-10-14-3-8Q10-16 18-4L9 10L-3 12Z" fill="#7e9e55"/><path d="M-15-5L14 12M-6-5L-1 4M9-3L6 7" stroke="#b1be7b" stroke-width="2" fill="none"/>';
   else if(t==='tofu'||t==='wintermelon'||t==='fishpiece')s+=`<path d="M-18-10L12-14L23 5L-8 12L-18 6Z" fill="${t==='wintermelon'?'#b9ca98':'#e0c494'}"/><path d="M-18-10L12-14L20 0L-10 7Z" fill="${t==='wintermelon'?'#d9dfb9':t==='tofu'?'#f8e6b7':'#f7e7cb'}"/><path d="M-10 8L20 1L23 5L-8 12Z" fill="#c9af83" opacity=".4"/>`;
   else if(t==='potato')s+='<path d="M-22-3L20-7L23 0L-20 5Z" fill="#e5c275"/><path d="M-20-3L20-6L21-2L-20 2Z" fill="#f4d995"/>';
   else if(t==='pepper')s+=`<path d="M-19-8Q2-17 20-6L16 11Q0 3-18 12Z" fill="${i%2?'#c75535':'#deb443'}"/><path d="M-14-5Q2-11 15-5" fill="none" stroke="${i%2?'#e28050':'#f4d378'}" stroke-width="4"/>`;
   else if(t==='onion')s+='<path d="M-22-5Q-7-25 20-6L13 11Q-4-6-15 9Z" fill="#e9d5bb" stroke="#ae9299" stroke-width="2"/><path d="M-18-4Q-4-17 16-4M-15 0Q-2-11 13 1" fill="none" stroke="#c1a6a7" stroke-width="1"/>';
   else if(t==='kelp')s+='<path d="M-17-9L-3-14L3-5L15-10L19 1L8 13L-3 7L-15 13Z" fill="#4b6045"/><path d="M-10-5L8 5" stroke="#7c8555" stroke-width="3"/>';
   else if(t==='corn')s+='<ellipse rx="23" ry="17" fill="#d4ab43"/>'+Array.from({length:4},(_,a)=>Array.from({length:3},(_,b)=>`<rect x="${-16+a*9}" y="${-11+b*8}" width="7" height="6" rx="2" fill="${(a+b)%2?'#f2d075':'#e7bc50'}"/>`).join('')).join('');
   else if(['pork','beef','chicken'].includes(t))s+=`<path d="M-19-9L7-14L23-2L17 11L-10 14L-22 3Z" fill="${t==='beef'?'#845039':t==='pork'?'#b58c6b':'#c39459'}"/><path d="M-17-8L7-12L19-2L12 7L-10 9L-20 2Z" fill="${t==='beef'?'#a77251':t==='pork'?'#d7b496':'#dfb578'}"/><path d="M-11-3L9-5M-7 3L8 1" stroke="#fff0cb" stroke-width="2" opacity=".35"/>`;
   else s+='<path d="M-20-2L19-4L21 1L-18 4Z" fill="#62834a"/><path d="M-13-1L14-2" stroke="#b5c17f" stroke-width="1.5"/>';
   s+='</g>';
 }
 if(wholeFish)s+='<g transform="translate(180 119) rotate(-8)"><path d="M-84 0L-117-28L-111 4L-117 27Z" fill="#919078"/><path d="M-93 0Q-53-47 28-32Q66-32 96 0Q62 36 24 31Q-55 44-93 0Z" fill="#c0b79b" stroke="#8b8f78" stroke-width="2"/><path d="M-75-3Q-20-32 63-12Q-1 5-68 13Z" fill="#dcd3b6"/><path d="M-37-30L-16-46L11-33M-29 33L-10 44L12 32" fill="#989b7e"/><path d="M52-24Q37 0 54 26" fill="none" stroke="#8d947d" stroke-width="2"/><circle cx="72" cy="-8" r="6" fill="#faf2d5"/><circle cx="73" cy="-8" r="3" fill="#4b5145"/><path d="M-48-15L-39 14M-20-20L-10 18M7-22L18 17" stroke="#f5edd4" stroke-width="5"/><path d="M-55-8L31 12M-25-18L39 7M-22 20L39-12" stroke="#5e8544" stroke-width="3"/><path d="M-19-12L38 13M-46 11L15-5" stroke="#e4bb65" stroke-width="2"/></g>';
 s+='<g fill="#59834a">';for(let i=0;i<8;i++){const x=115+rand()*130,y=82+rand()*70;s+=`<ellipse cx="${x}" cy="${y}" rx="3" ry="1.7" transform="rotate(-24 ${x} ${y})"/>`}s+='</g>';
 s+='<path d="M284 183L343 215M291 177L350 208" stroke="#9d724c" stroke-width="4" stroke-linecap="round"/><path d="M284 183L315 200M291 177L322 194" stroke="#c29b6b" stroke-width="2" stroke-linecap="round"/></svg>';
 return s;
}
