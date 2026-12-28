(()=>{"use strict";
const canvas=document.querySelector("#game"),ctx=canvas.getContext("2d");
const workshopAssets={furnace:new Image(),anvil:new Image()};
workshopAssets.furnace.onerror=()=>console.error("Failed to load furnace asset: ./釜.png");workshopAssets.anvil.onerror=()=>console.error("Failed to load anvil asset: ./金床.png");workshopAssets.furnace.src="./釜.png";workshopAssets.anvil.src="./金床.png";
function drawWorkshopAsset(img,cx,bottom,maxW,maxH){if(!img.complete||!img.naturalWidth||!img.naturalHeight)return;const scale=Math.min(maxW/img.naturalWidth,maxH/img.naturalHeight);const w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,cx-w/2,bottom-h,w,h)}
let W=0,H=0,D=1,last=0,screen="title",muted=false,audio=null,shake=0;
let best=0;try{best=+(localStorage.getItem("ironEmberBest")||0)}catch(e){}
let year=1,month=1,day=1,minute=8*60,weekday=0,speed=1,dayFraction=0,forgeAnimTime=0;
let gold=70,rep=0,score=0,ordersDone=0,temperature=28,quality=0,stage="heat",strikes=0,accuracy=0,grind=0,forgeProgress=0;
let metal={name:"鉄",target:650,melt:1030},wantQuality=68,needStrikes=5,orderValue=45,orderTitle="旅人の短剣",eventText="炉に火を入れよう。";
let particles=[],buttons=[],market=1,oreArrivals=0,deadline=0,orderAge=0,worldMood="穏やか";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const months=[31,28,31,30,31,30,31,31,30,31,30,31],weekdays=["月","火","水","木","金","土","日"];
function resize(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0)}
addEventListener("resize",resize);resize();
function initAudio(){if(!audio){try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(audio&&audio.state==="suspended")audio.resume()}
function tone(freq=440,dur=.12,type="sine",vol=.035,slide=0){if(muted)return;initAudio();if(!audio)return;try{let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),audio.currentTime+dur);g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch(e){}}
function begin(){initAudio();screen="play";year=1;month=1;day=1;minute=8*60;weekday=0;speed=1;dayFraction=0;forgeAnimTime=0;gold=70;rep=0;score=0;ordersDone=0;temperature=28;quality=0;stage="heat";strikes=0;accuracy=0;grind=0;orderAge=0;market=1;oreArrivals=0;deadline=0;newOrder()}
function newOrder(){const list=[["旅人の短剣","軽くて鋭い刃を",42],["衛兵の剣","頑丈な仕上がりを",58],["坑夫のつるはし","硬い岩にも負けぬ品を",64],["騎士の長剣","美しい刃紋を",82],["狩人の小刀","軽く、切れ味よく",50]];let o=list[Math.floor(Math.random()*list.length)];orderTitle=o[0];orderValue=Math.round((o[2]+rep*.25)*market);wantQuality=62+Math.min(20,rep*.2);needStrikes=5+Math.floor(Math.random()*2);strikes=0;accuracy=0;quality=0;metal=[{name:"鉄",target:650,melt:1030},{name:"鋼",target:770,melt:1190},{name:"ミスリル",target:900,melt:1370}][Math.random()<.68?0:(rep>10&&Math.random()<.3?2:1)];stage="heat";grind=0;forgeProgress=0;temperature=Math.max(75,temperature);deadline=3+Math.floor(Math.random()*4);eventText=`新しい依頼：「${orderTitle}」— ${o[1]}`}
function spark(x,y,n=14){for(let i=0;i<n;i++)particles.push({x,y,vx:rand(-180,180),vy:rand(-250,-30),life:rand(.35,.8),max:.8,size:rand(2,4),color:Math.random()<.5?"#ffe99a":"#ff7035"})}
function stageAction(){if(screen!=="play")return;initAudio();if(stage==="heat"){if(temperature<metal.target-100){eventText="まだ冷たい！炉を熱しよう。";tone(130,.1,"square");return}stage="forge";eventText="赤熱のうちに正確に打とう。"}else if(stage==="forge"){if(temperature>metal.melt){quality-=12;eventText="過熱で金属が傷んだ！少し冷まして。";tone(100,.15,"sawtooth");return}let good=clamp(1-Math.abs(temperature-metal.target)/330,0,1);strikes++;accuracy+=good;forgeProgress=strikes/needStrikes;temperature-=rand(28,53);shake=.18;spark(W*.51,H*.58,17);tone(220+good*400,.2,"triangle",.05,150);if(strikes>=needStrikes){quality=clamp(45+accuracy/needStrikes*42,35,95);stage="quench";eventText="鍛造完了。焼き入れをしよう！"}else eventText=good>.72?"冴えた一打！":"少しずれた。温度を見極めよう。"}else if(stage==="quench"){let diff=Math.abs(temperature-metal.target);quality+=diff<150?10:diff<320?1:-14;temperature=35;stage="grind";eventText=diff<150?"見事な焼き入れ！":"研磨で仕上げよう。";spark(W*.82,H*.63,25);tone(350,.25,"sine",.04)}else if(stage==="grind"){grind+=.34;quality+=4;tone(360,.07,"sawtooth",.02);if(grind>=1){quality=clamp(quality,0,100);stage="deliver";eventText="完成！納品しよう。"}}else deliver()}
function deliver(){let q=clamp(quality,0,100),pay=Math.round(orderValue*(.62+q/100*.78));if(q<wantQuality)pay=Math.round(pay*.7);gold+=pay;score+=pay;ordersDone++;rep=Math.max(0,rep+(q>=wantQuality?3:q>50?1:-1));tone(620,.15,"triangle",.04,240);eventText=(q>=wantQuality?"「素晴らしい仕事だ！」":"「悪くない出来だな。」")+` +${pay}G`;if(ordersDone>=8||rep>=25){screen="win";saveBest();return}newOrder()}
function saveBest(){if(score>best){best=score;try{localStorage.setItem("ironEmberBest",best)}catch(e){}}}
function buy(kind){if(kind==="ore"&&gold>=18){gold-=18;oreArrivals++;eventText="鉱石を発注。翌日0時に到着します。"}else if(kind==="furnace"&&gold>=55){gold-=55;metal.target-=35;eventText="炉を改良！必要温度が下がった。"}else if(kind==="anvil"&&gold>=48){gold-=48;accuracy+=.4;eventText="金床を強化！打撃が安定する。"}else eventText="資金が足りない。依頼をこなそう。"}
function togglePause(){if(screen==="play")screen="paused";else if(screen==="paused")screen="play"}
function daysInMonth(m){return months[m-1]}
function midnight(){day++;weekday=(weekday+1)%7;if(day>daysInMonth(month)){day=1;month++;if(month>12){month=1;year++}}if(oreArrivals){temperature=Math.min(metal.melt,temperature+oreArrivals*45);eventText=`鉱石が到着しました（${oreArrivals}箱）。相場更新。`;oreArrivals=0}else eventText="深夜0時。新しい一日が始まりました。";market=rand(.88,1.14);worldMood=["穏やか","街道が賑わう","鉱石不足","祭りの季節"][Math.floor(Math.random()*4)];if(deadline>0){deadline--;if(deadline===0){rep=Math.max(0,rep-1);eventText="納期を過ぎた。評判が下がった。";newOrder()}}}
function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke()}}
function text(t,x,y,size=15,color="#f3e6cb",align="left",weight=500){ctx.fillStyle=color;ctx.font=`${weight} ${size}px system-ui,"Yu Gothic",sans-serif`;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(t,x,y)}
function path(a,fill,stroke="#19171b"){ctx.beginPath();ctx.moveTo(...a[0]);for(let p of a.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function drawScene(t){
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(1.28,1.28);ctx.translate(-W/2,-H/2);
 const hour=minute/60,night=Math.max(0,(hour<6?(6-hour)/6:hour>18?(hour-18)/6:0)),daylight=1-night;
 const floor=H*.70;
 // Deep, warm workshop atmosphere.
 let bg=ctx.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,night?"#171b29":"#493b3a");bg.addColorStop(.55,"#342b30");bg.addColorStop(1,"#17171d");
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 // Brick wall with alternating joints and soft depth.
 const brickH=Math.max(25,Math.min(39,H*.058)),brickW=brickH*1.9;
 for(let row=0;row<Math.ceil(floor/brickH);row++){
  const offset=row%2?brickW/2:0;
  for(let x=-brickW+offset;x<W+brickW;x+=brickW){
   const y=row*brickH;
   let shade=(row%3===0?"#60494a":row%3===1?"#503e43":"#594448");
   ctx.fillStyle="rgba(0,0,0,.34)";ctx.fillRect(x,y,brickW-2,brickH-2);
   let stone=ctx.createLinearGradient(x,y,x,y+brickH);
   stone.addColorStop(0,shade);stone.addColorStop(1,"#382f35");
   ctx.fillStyle=stone;ctx.fillRect(x+1,y+1,brickW-4,brickH-5);
   ctx.fillStyle="rgba(255,214,175,.10)";ctx.fillRect(x+3,y+2,brickW-10,2);
  }
 }
 // Heavy timber framing.
 for(const x of [W*.045,W*.34,W*.69,W*.965]){
  const bw=Math.max(13,W*.014),beam=ctx.createLinearGradient(x-bw/2,0,x+bw/2,0);
  beam.addColorStop(0,"#38271f");beam.addColorStop(.35,"#80583b");beam.addColorStop(.7,"#62412f");beam.addColorStop(1,"#30231f");
  ctx.fillStyle=beam;ctx.fillRect(x-bw/2,0,bw,floor);
  ctx.fillStyle="rgba(255,213,157,.18)";ctx.fillRect(x-bw/2+3,0,2,floor);
  for(let y=H*.13;y<floor;y+=H*.24){ctx.fillStyle="#34251f";ctx.fillRect(x-bw/2-3,y,bw+6,7);ctx.fillStyle="#a47a53";ctx.fillRect(x-bw/2-1,y,2,3)}
 }
 // Window, panes and daylight spill.
 const wx=W*.70,wy=H*.17,ww=Math.min(W*.19,210),wh=Math.min(H*.23,150);
 rounded(wx-9,wy-9,ww+18,wh+18,3,"#211c20","#9b7652");
 const sky=ctx.createLinearGradient(wx,wy,wx,wy+wh);
 if(night){sky.addColorStop(0,"#172642");sky.addColorStop(1,"#8c5a54")}
 else{sky.addColorStop(0,hour<9?"#d88f70":hour>16?"#c96f54":"#79b9c5");sky.addColorStop(1,hour>16?"#f0b56f":"#e8d3a3")}
 ctx.fillStyle=sky;ctx.fillRect(wx,wy,ww,wh);
 ctx.fillStyle="#3b2925";ctx.fillRect(wx+ww*.48-4,wy,8,wh);ctx.fillRect(wx,wy+wh*.57-4,ww,8);
 ctx.fillStyle="rgba(255,222,174,.18)";ctx.fillRect(wx+8,wy+8,ww*.42,3);
 // Floor, planks and perspective.
 let fg=ctx.createLinearGradient(0,floor,0,H);fg.addColorStop(0,"#30262a");fg.addColorStop(1,"#11131a");
 ctx.fillStyle=fg;ctx.fillRect(0,floor,W,H-floor);
 ctx.fillStyle="#80604b";ctx.fillRect(0,floor-5,W,6);ctx.fillStyle="rgba(255,211,158,.22)";ctx.fillRect(0,floor-5,W,1);
 for(let i=1;i<9;i++){let y=floor+(H-floor)*i/9;ctx.strokeStyle="rgba(193,151,111,.07)";ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 // Furnace glow.
 const fx=W*.18,fy=H*.57,ax=W*.52,glowR=Math.min(W,H)*.34;
 const glow=ctx.createRadialGradient(fx,fy,4,fx,fy,glowR);
 glow.addColorStop(0,"rgba(255,112,34,.34)");glow.addColorStop(.45,"rgba(190,62,24,.16)");glow.addColorStop(1,"rgba(255,60,20,0)");
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 // DolaAI furnace asset. Keep the animated fire overlay separate.
 drawWorkshopAsset(workshopAssets.furnace,fx,floor+2,Math.min(W*.23,300),Math.min(H*.43,360));
 // High-visual forge fire: layered tongues, hot core, embers and heat distortion.
 const flameW=Math.min(W*.23,300)*.62,flameH=Math.min(H*.43,360)*.43;
 const flameX=fx,flameY=fy+H*.025,phase=t*5.2;
 // Broad, pulsing light cast by the furnace.
 const pulse=.92+Math.sin(t*3.1)*.08;
 ctx.save();ctx.globalCompositeOperation="screen";
 const halo=ctx.createRadialGradient(flameX,flameY+flameH*.63,2,flameX,flameY+flameH*.55,flameW*1.75);
 halo.addColorStop(0,"rgba(255,221,112,"+(.52*pulse)+")");halo.addColorStop(.28,"rgba(255,112,25,.28)");halo.addColorStop(.68,"rgba(222,54,13,.10)");halo.addColorStop(1,"rgba(255,50,0,0)");
 ctx.fillStyle=halo;ctx.beginPath();ctx.ellipse(flameX,flameY+flameH*.58,flameW*1.7,flameH*1.22,0,0,Math.PI*2);ctx.fill();
 // Deep red base with multiple independently moving flame peaks.
 const outer=ctx.createLinearGradient(0,flameY,0,flameY+flameH);outer.addColorStop(0,"#ffb33b");outer.addColorStop(.24,"#ff681b");outer.addColorStop(.72,"#c92d12");outer.addColorStop(1,"#651b12");
 ctx.fillStyle=outer;ctx.beginPath();
 ctx.moveTo(flameX-flameW*.55,flameY+flameH);
 ctx.bezierCurveTo(flameX-flameW*.72,flameY+flameH*.72,flameX-flameW*.52,flameY+flameH*.48,flameX-flameW*.43+Math.sin(phase*.91)*flameW*.12,flameY+flameH*.22);
 ctx.bezierCurveTo(flameX-flameW*.25,flameY+flameH*.34,flameX-flameW*.27,flameY+flameH*.56,flameX-flameW*.12+Math.sin(phase*1.13+1)*flameW*.11,flameY+flameH*.04);
 ctx.bezierCurveTo(flameX+flameW*.04,flameY+flameH*.27,flameX+flameW*.04,flameY+flameH*.48,flameX+flameW*.18+Math.sin(phase*1.07+2)*flameW*.10,flameY+flameH*.14);
 ctx.bezierCurveTo(flameX+flameW*.36,flameY+flameH*.34,flameX+flameW*.32,flameY+flameH*.59,flameX+flameW*.43+Math.sin(phase*.87+3)*flameW*.09,flameY+flameH*.27);
 ctx.bezierCurveTo(flameX+flameW*.64,flameY+flameH*.55,flameX+flameW*.67,flameY+flameH*.82,flameX+flameW*.55,flameY+flameH);
 ctx.closePath();ctx.fill();
 // Golden middle layer, offset from the outer silhouette.
 const gold=ctx.createLinearGradient(0,flameY+flameH*.12,0,flameY+flameH);gold.addColorStop(0,"#fff2a0");gold.addColorStop(.2,"#ffc13b");gold.addColorStop(.66,"#ff7418");gold.addColorStop(1,"#e33c12");
 ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(flameX-flameW*.39,flameY+flameH);
 ctx.bezierCurveTo(flameX-flameW*.48,flameY+flameH*.69,flameX-flameW*.22,flameY+flameH*.55,flameX-flameW*.24+Math.sin(phase+1)*flameW*.08,flameY+flameH*.28);
 ctx.bezierCurveTo(flameX-flameW*.04,flameY+flameH*.39,flameX+flameW*.01,flameY+flameH*.55,flameX+flameW*.08+Math.sin(phase*1.2+2)*flameW*.07,flameY+flameH*.24);
 ctx.bezierCurveTo(flameX+flameW*.30,flameY+flameH*.48,flameX+flameW*.17,flameY+flameH*.72,flameX+flameW*.36,flameY+flameH);
 ctx.closePath();ctx.fill();
 // White-hot central core.
 const core=ctx.createLinearGradient(0,flameY+flameH*.42,0,flameY+flameH);core.addColorStop(0,"#fff9cf");core.addColorStop(.38,"#ffe77b");core.addColorStop(1,"#ff9b25");
 ctx.fillStyle=core;ctx.beginPath();ctx.moveTo(flameX-flameW*.19,flameY+flameH*.96);
 ctx.bezierCurveTo(flameX-flameW*.29,flameY+flameH*.72,flameX-flameW*.09,flameY+flameH*.65,flameX+Math.sin(phase*1.4)*flameW*.035,flameY+flameH*.43);
 ctx.bezierCurveTo(flameX+flameW*.19,flameY+flameH*.64,flameX+flameW*.24,flameY+flameH*.79,flameX+flameW*.19,flameY+flameH*.96);ctx.closePath();ctx.fill();
 // Thin, fast tongues lick above the main body.
 for(let i=0;i<4;i++){const x=flameX+(i-1.5)*flameW*.24,lean=Math.sin(phase*1.35+i*2.1)*flameW*.10,h=flameH*(.23+.07*Math.sin(phase+i*1.7));
 const tongue=ctx.createLinearGradient(0,flameY+flameH-h,0,flameY+flameH*.82);tongue.addColorStop(0,"rgba(255,246,174,0)");tongue.addColorStop(.25,"rgba(255,205,71,.88)");tongue.addColorStop(1,"rgba(255,90,15,.12)");
 ctx.fillStyle=tongue;ctx.beginPath();ctx.moveTo(x-flameW*.075,flameY+flameH*.84);ctx.quadraticCurveTo(x-flameW*.10+lean*.2,flameY+flameH-h*.45,x+lean,flameY+flameH-h);ctx.quadraticCurveTo(x+flameW*.13+lean,flameY+flameH-h*.38,x+flameW*.075,flameY+flameH*.84);ctx.closePath();ctx.fill()}
 // Glowing embers rise, drift and fade. Time-derived motion keeps both views deterministic.
 for(let i=0;i<18;i++){const seed=i*17.31,life=((t*.72+i*.173)%1),rise=life*(flameH*1.7+H*.08);
 const ex=flameX+Math.sin(seed+life*5)*flameW*(.25+life*.45),ey=flameY+flameH*.82-rise;
 const radius=1.1+(i%4)*.55,alpha=(1-life)*(.35+(i%3)*.16);
 ctx.fillStyle="rgba(255,"+(125+i%4*28)+",45,"+alpha+")";ctx.beginPath();ctx.arc(ex,ey,radius,0,Math.PI*2);ctx.fill()}
 // Wavy heat refraction above the fire.
 ctx.globalCompositeOperation="source-over";ctx.lineWidth=2;
 for(let i=0;i<5;i++){const hx=flameX+(i-2)*flameW*.24+Math.sin(phase*.55+i)*5,hy=flameY-flameH*.08-i*4;
 ctx.strokeStyle="rgba(255,190,105,"+(.08+(i%2)*.045)+")";ctx.beginPath();ctx.moveTo(hx,hy+13);ctx.bezierCurveTo(hx-8,hy+4,hx+9,hy-2,hx+Math.sin(phase+i)*6,hy-16);ctx.stroke()}
 ctx.restore();
 // Smoke wisps rise above the DolaAI furnace asset.
 for(let i=0;i<5;i++){const sy=fy-H*.22-i*H*.045,sx=fx+Math.sin(t*.45+i)*12;ctx.fillStyle="rgba(155,150,151,"+(.055-i*.007)+")";ctx.beginPath();ctx.ellipse(sx,sy,12+i*5,18+i*5,.1,0,Math.PI*2);ctx.fill()}
 // DolaAI anvil asset, bottom-aligned on its work surface.
 drawWorkshopAsset(workshopAssets.anvil,ax,floor-H*.045,Math.min(W*.24,310),Math.min(H*.25,190));
 // Water trough with wooden staves and reflective water.
 const tx=W*.81,ty=floor-H*.12,tw=Math.min(W*.06,80),th=H*.12;
 let tub=ctx.createLinearGradient(tx-tw/2,ty,tx+tw/2,ty);tub.addColorStop(0,"#38261e");tub.addColorStop(.25,"#9a6845");tub.addColorStop(1,"#543728");
 ctx.fillStyle=tub;ctx.fillRect(tx-tw/2,ty,tw,th);
 ctx.fillStyle="#54b9c6";ctx.beginPath();ctx.ellipse(tx,ty+4,tw*.47,7,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="rgba(222,190,142,.5)";ctx.strokeRect(tx-tw/2,ty,tw,th);
 // Tool rack / shelves.
 ctx.fillStyle="#38251e";ctx.fillRect(W*.43,H*.28,W*.2,8);
 for(let i=0;i<4;i++){let x=W*.45+i*W*.045;ctx.fillStyle="#a5b3b6";ctx.fillRect(x,H*.22,8,45);ctx.fillStyle="#49352a";ctx.fillRect(x-4,H*.22+37,16,7)}
 // Smith: rounded pixel-art anatomy, visible arms and detailed face.
 const sx=W*.36,sy=floor-H*.12,swing=Math.sin(forgeAnimTime*5)*.36;
 ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(sx,sy+48,34,9,0,0,Math.PI*2);ctx.fill();
 // Legs and boots.
 rounded(sx-19,sy+5,16,43,7,"#292a30","#17171b");rounded(sx+3,sy+5,16,43,7,"#292a30","#17171b");
 rounded(sx-22,sy+39,20,13,5,"#493329","#211b1b");rounded(sx+1,sy+39,21,13,5,"#493329","#211b1b");
 ctx.fillStyle="rgba(210,183,151,.22)";ctx.fillRect(sx-16,sy+12,2,25);ctx.fillRect(sx+7,sy+12,2,25);
 // Resting arm, drawn behind the coat.
 ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#392820";ctx.lineWidth=13;
 ctx.beginPath();ctx.moveTo(sx-17,sy-34);ctx.quadraticCurveTo(sx-34,sy-21,sx-29,sy-4);ctx.stroke();
 ctx.strokeStyle="#80513b";ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(sx-29,sy-5);ctx.quadraticCurveTo(sx-30,sy+1,sx-23,sy+4);ctx.stroke();
 ctx.fillStyle="#d59b73";ctx.beginPath();ctx.ellipse(sx-22,sy+5,5,6,-.3,0,Math.PI*2);ctx.fill();
 // Coat with rounded shoulders and waist.
 let coat=ctx.createLinearGradient(sx-24,sy-40,sx+24,sy+12);coat.addColorStop(0,"#8b6045");coat.addColorStop(.48,"#684632");coat.addColorStop(1,"#493027");
 ctx.fillStyle="#30221f";ctx.beginPath();ctx.moveTo(sx-18,sy-43);ctx.quadraticCurveTo(sx-29,sy-42,sx-30,sy-27);ctx.lineTo(sx-25,sy+13);ctx.quadraticCurveTo(sx,sy+22,sx+25,sy+13);ctx.lineTo(sx+29,sy-27);ctx.quadraticCurveTo(sx+26,sy-42,sx+16,sy-43);ctx.closePath();ctx.fill();
 ctx.fillStyle=coat;ctx.beginPath();ctx.moveTo(sx-17,sy-39);ctx.quadraticCurveTo(sx-25,sy-38,sx-25,sy-25);ctx.lineTo(sx-21,sy+9);ctx.quadraticCurveTo(sx,sy+16,sx+21,sy+9);ctx.lineTo(sx+25,sy-25);ctx.quadraticCurveTo(sx+24,sy-38,sx+15,sy-39);ctx.closePath();ctx.fill();
 // Apron, seams and pocket.
 rounded(sx-16,sy-27,32,34,5,"#a17453","#4c3328");ctx.strokeStyle="rgba(235,194,148,.35)";ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(sx-11,sy-22);ctx.lineTo(sx-11,sy+2);ctx.quadraticCurveTo(sx,sy+7,sx+11,sy+2);ctx.lineTo(sx+11,sy-22);ctx.stroke();
 rounded(sx-7,sy-2,14,8,2,"#80583f","#4a332a");
 // Neck, ears, face.
 rounded(sx-7,sy-51,14,13,5,"#bd805d",null);
 ctx.fillStyle="#211b1d";ctx.beginPath();ctx.ellipse(sx,sy-66,21,23,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#d9a078";ctx.beginPath();ctx.ellipse(sx,sy-63,18,20,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#c98b67";ctx.beginPath();ctx.ellipse(sx-17,sy-62,4,6,0,0,Math.PI*2);ctx.ellipse(sx+17,sy-62,4,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="rgba(190,91,72,.22)";ctx.beginPath();ctx.ellipse(sx-10,sy-55,5,2,0,0,Math.PI*2);ctx.ellipse(sx+10,sy-55,5,2,0,0,Math.PI*2);ctx.fill();
 // Curved pompadour, separate locks rather than a square block.
 ctx.fillStyle="#292126";ctx.beginPath();ctx.moveTo(sx-19,sy-67);ctx.bezierCurveTo(sx-27,sy-91,sx-7,sy-101,sx+8,sy-91);ctx.bezierCurveTo(sx+23,sy-86,sx+23,sy-76,sx+17,sy-68);ctx.quadraticCurveTo(sx+4,sy-73,sx-4,sy-69);ctx.closePath();ctx.fill();
 ctx.strokeStyle="#4b3434";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(sx-13,sy-82);ctx.quadraticCurveTo(sx-1,sy-94,sx+10,sy-83);ctx.moveTo(sx-17,sy-73);ctx.quadraticCurveTo(sx-7,sy-81,sx+2,sy-76);ctx.stroke();
 // Rounded brass goggles with lens shine, bridge and strap.
 ctx.strokeStyle="#5b392b";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx-19,sy-68);ctx.lineTo(sx+19,sy-68);ctx.stroke();
 rounded(sx-16,sy-68,15,11,4,"#a6e5e4","#b77d48");rounded(sx+1,sy-68,15,11,4,"#a6e5e4","#b77d48");
 ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.ellipse(sx-11,sy-65,2,1.5,-.4,0,Math.PI*2);ctx.ellipse(sx+6,sy-65,2,1.5,-.4,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#b77d48";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx-1,sy-63);ctx.lineTo(sx+1,sy-63);ctx.stroke();
 // Nose and fine curved mouth.
 ctx.strokeStyle="#9b604b";ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(sx,sy-56);ctx.quadraticCurveTo(sx-2,sy-52,sx+2,sy-52);ctx.stroke();
 ctx.strokeStyle="#57332e";ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(sx-3,sy-48);ctx.quadraticCurveTo(sx+2,sy-45,sx+7,sy-48);ctx.stroke();
 // Raised arm and hammer rotate as one assembly; pause freezes forgeAnimTime.
 ctx.save();ctx.translate(sx+17,sy-34);ctx.rotate(swing);
 ctx.strokeStyle="#493027";ctx.lineWidth=13;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-1,1);ctx.quadraticCurveTo(7,-8,11,-18);ctx.stroke();
 ctx.strokeStyle="#8b6045";ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(7,-9);ctx.quadraticCurveTo(12,-19,12,-28);ctx.stroke();
 ctx.strokeStyle="#d49a70";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(12,-25);ctx.lineTo(7,-32);ctx.stroke();
 ctx.fillStyle="#68442d";rounded(3,-65,7,49,3,"#68442d","#35251f");
 let head=ctx.createLinearGradient(-12,-73,24,-57);head.addColorStop(0,"#d8dfdc");head.addColorStop(.5,"#9eafb0");head.addColorStop(1,"#596b73");
 rounded(-10,-76,34,17,4,head,"#52616a");
 ctx.strokeStyle="#e1aa7e";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(6,-33);ctx.quadraticCurveTo(1,-29,7,-27);ctx.moveTo(9,-31);ctx.quadraticCurveTo(4,-26,10,-24);ctx.stroke();
 ctx.restore();
 // Atmospheric shading and edge vignette.
 const vignette=ctx.createRadialGradient(W/2,H*.45,Math.min(W,H)*.2,W/2,H*.45,Math.max(W,H)*.78);
 vignette.addColorStop(0,"rgba(0,0,0,0)");vignette.addColorStop(1,"rgba(0,0,0,.44)");
 ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
 ctx.restore();
}
function button(x,y,w,h,label,action,sub="",disabled=false){
 buttons.push({x,y,w,h,label,action,sub,disabled});
 const fill=disabled?"rgba(35,35,39,.72)":"rgba(34,27,25,.94)";
 const stroke=disabled?"#514b46":"#9a7652";
 rounded(x,y,w,h,7,fill,stroke);
 const grad=ctx.createLinearGradient(x,y,x,y+h);grad.addColorStop(0,"rgba(255,220,164,.10)");grad.addColorStop(1,"rgba(0,0,0,.12)");
 rounded(x+1,y+1,w-2,h-2,6,grad,null);
 text(label,x+w/2,y+(sub?h*.43:h/2),Math.min(13,Math.max(10,w*.105)),disabled?"#82796d":"#f4dfb9","center",700);
 if(sub)text(sub,x+w/2,y+h*.76,9,"#b7a38a","center",500);
}
function drawHUD(){
 buttons=[];
 const compact=W<760,small=H<570;
 function panel(x,y,w,h){rounded(x+3,y+4,w,h,10,"rgba(0,0,0,.30)",null);rounded(x,y,w,h,10,"rgba(13,17,25,.94)","#8c7052");ctx.fillStyle="rgba(231,190,132,.13)";ctx.fillRect(x+12,y+1,w-24,1)}
 // Top-left ledger.
 const leftW=Math.min(compact?W*.48:360,W-24);
 panel(12,12,leftW,compact?66:76);
 text("IRON & EMBER",25,30,compact?13:15,"#f4c88e","left",800);
 text("WORKSHOP LEDGER",25,47,8,"#9d8d7a","left",600);
 text(`金貨 ${gold}G   評判 ${rep}   売上 ${score}G`,25,compact?65:70,compact?10:12,"#e5dccb","left",600);
 // Date and time controls.
 const clockW=Math.min(compact?W*.47:365,W-24),cx=W-clockW-12,cy=12;
 panel(cx,cy,clockW,compact?66:76);
 const hh=Math.floor(minute/60),mm=Math.floor(minute%60);
 text(`第${year}年 ${month}月${day}日（${weekdays[weekday]}）`,cx+12,cy+19,compact?10:13,"#f4d9a7","left",700);
 text(`${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")} · ${worldMood}`,cx+clockW-12,cy+19,compact?9:11,"#b8d4d3","right");
 const speedLabel=speed===0?"停止":`×${speed}`;
 button(cx+12,cy+34,clockW-24,compact?23:27,speedLabel,()=>{speed=speed===0?1:speed===3?0:speed+1;},"速度切替");
 // Current commission card.
 const pw=Math.min(compact?W*.59:365,W-24),px=W-pw-12,py=compact?88:100;
 panel(px,py,pw,compact?104:116);
 text("CURRENT COMMISSION",px+13,py+17,8,"#a9977d","left",700);
 text(orderTitle,px+13,py+37,compact?12:15,"#f4c88e","left",700);
 text(`素材 ${metal.name}  ·  品質目標 ${wantQuality}  ·  ${orderValue}G`,px+13,py+58,compact?9:11,"#c8d4d2");
 text(`納期 残り ${deadline}日  ·  相場 ×${market.toFixed(2)}`,px+13,py+76,compact?9:11,"#b3c1c1");
 text(eventText,px+13,py+(compact?94:99),compact?9:10,"#e9a77c");
 // Equipment strip, left side.
 const equipY=H-(small?92:104),equipW=compact?Math.min(W-24,330):350;
 const bx=12;
 panel(bx,equipY-26,equipW,small?88:96);
 text("WORKSHOP · EQUIPMENT",bx+12,equipY-10,8,"#b7a184","left",700);
 const gap=7,each=(equipW-24-gap*2)/3;
 button(bx+12,equipY+5,each,small?32:38,"鉱石 18G",()=>buy("ore"),"補充");
 button(bx+12+each+gap,equipY+5,each,small?32:38,"炉改良 55G",()=>buy("furnace"),"強化");
 button(bx+12+(each+gap)*2,equipY+5,each,small?32:38,"金床 48G",()=>buy("anvil"),"強化");
 // Main work console, centered along the lower edge.
 const w=Math.min(compact?W-24:560,W-24),x=(W-w)/2,y=H-(small?78:91);
 panel(x,y,w,small?66:78);
 const names={heat:"加熱",forge:"鍛造",quench:"焼き入れ",grind:"研磨",deliver:"納品"};
 const labels={heat:"炉を熱する",forge:"ハンマーで打つ",quench:"水槽で焼き入れ",grind:"刃を研ぐ",deliver:"完成品を納品"};
 text("WORK STAGE",x+14,y+15,8,"#a8957c","left",700);
 text(names[stage],x+14,y+36,compact?13:15,"#f5d6a1","left",700);
 // Temperature / quality meter.
 const meterX=x+Math.min(112,w*.25),meterW=Math.max(70,w*.32),meterY=y+(small?43:52);
 const value=stage==="grind"?clamp(grind,0,1):clamp(temperature/metal.melt,0,1);
 rounded(meterX,meterY,meterW,7,4,"#292a30",null);
 const mg=ctx.createLinearGradient(meterX,0,meterX+meterW,0);mg.addColorStop(0,"#c45a32");mg.addColorStop(1,"#ffd27b");
 rounded(meterX,meterY,meterW*value,7,4,mg,null);
 text(stage==="grind"?"仕上げ":`温度 ${Math.round(temperature)}°`,meterX,meterY-10,8,"#b8aaa0","left");
 button(x+w-150,y+10,136,small?46:56,labels[stage],()=>stage==="heat"?(temperature=Math.min(metal.melt+80,temperature+115),tone(180,.13,"sawtooth")):stageAction(),"SPACE / TAP");
}
function drawParticles(dt){for(let p of particles){p.life-=dt;p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size)}ctx.globalAlpha=1;particles=particles.filter(p=>p.life>0)}
function overlay(title,subtitle,lines=[]){ctx.fillStyle="rgba(5,7,13,.77)";ctx.fillRect(0,0,W,H);let bw=Math.min(570,W-30),bh=Math.min(410,H-30),x=(W-bw)/2,y=(H-bh)/2;rounded(x,y,bw,bh,18,"#191923","#a27a53");text(title,W/2,y+55,Math.min(36,W*.08),"#ffc27e","center",800);text(subtitle,W/2,y+100,15,"#e2d9c9","center");lines.forEach((s,i)=>text(s,W/2,y+145+i*28,Math.min(14,W*.04),i===0?"#8bdde4":"#d4c9b5","center"));button(W/2-110,y+bh-65,220,48,screen==="title"?"工房を開く":"もう一度",()=>screen==="paused"?togglePause():begin());}
function draw(t,dt){ctx.save();if(shake>0)ctx.translate(rand(-3,3)*shake*6,rand(-3,3)*shake*6);drawScene(t);drawParticles(dt);ctx.restore();if(screen==="play"||screen==="paused")drawHUD();if(screen==="title")overlay("IRON & EMBER","灰燼の鍛冶屋 — 8つの依頼を仕上げ、名工を目指せ。",["加熱 → 鍛造 → 焼き入れ → 研磨 → 納品","クリック / タップで操作、Spaceで工程を進める","右上で時間停止・1×・2×・3×を切替","1日＝実時間15分（1×）　P / Esc：一時停止　M：音","最高売上 "+best+"G"]);if(screen==="paused")overlay("ひと休み","工房の時間が止まりました。",["P / Esc で再開"]);if(screen==="over")overlay("工房を閉じた","売上 "+score+"G　 · 最高 "+best+"G",["また挑戦しよう。"]);if(screen==="win")overlay("名工の称号！","8つの依頼を完遂。売上 "+score+"G",["評判 "+rep+"　 · 最高 "+best+"G"])}
function update(dt){if(screen!=="play")return;if(speed>0){forgeAnimTime+=dt*speed;let advance=dt*96*speed;minute+=advance;while(minute>=1440){minute-=1440;midnight()}dayFraction+=advance/1440;orderAge+=dt*speed;
if(stage==="heat")temperature=Math.max(25,temperature-dt*5.2*speed);else if(stage==="forge")temperature=Math.max(25,temperature-dt*10*speed);
if(temperature>metal.melt)quality-=dt*1.8*speed;if(rep<=0&&ordersDone>=3){screen="over";saveBest()}}
}
function loop(now){let dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);shake=Math.max(0,shake-dt*2.3);draw(now/1000,dt);requestAnimationFrame(loop)}
function pointer(e){let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;initAudio();for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){if(!b.disabled)b.action();return}}if(screen==="title"||screen==="over"||screen==="win"){begin();return}if(screen==="paused"){togglePause();return}if(screen==="play"){if(stage==="heat"){temperature=Math.min(metal.melt+80,temperature+115);tone(180,.13,"sawtooth")}else stageAction()}}
canvas.addEventListener("pointerdown",e=>{e.preventDefault();pointer(e)});
addEventListener("keydown",e=>{if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==="KeyM"){muted=!muted;initAudio();return}if(e.code==="KeyP"||e.code==="Escape"){if(screen==="play"||screen==="paused")togglePause();return}if(screen==="title"){if(e.code==="Space"||e.code==="Enter")begin();return}if(screen==="paused"){if(e.code==="Space"||e.code==="Enter")togglePause();return}if(screen==="over"||screen==="win"){if(e.code==="Space"||e.code==="Enter"||e.code==="KeyR")begin();return}if(screen==="play"&&(e.code==="Space"||e.code==="Enter")){if(stage==="heat")temperature=Math.min(metal.melt+80,temperature+115);else stageAction()}});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&screen==="play")togglePause()});
requestAnimationFrame(loop);
})();
