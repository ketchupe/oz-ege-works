/* Drop-in element. Keep this script and its seven WebPs together. */
(() => {
  if (customElements.get('hostel-axo')) return;
  const base = new URL('.', document.currentScript.src || document.baseURI);
  const asset = name => new URL(name + '.webp', base).href;
  const siteRoot = new URL('../',base);
  const still = name => {
    const path=window.portfolioImages?.floorStills?.[name]?.trim();
    return path ? new URL(path,siteRoot).href : asset(name);
  };
  const cuts = [0,1810,3720,5700,7750,9920,11811];
  // Registration of the front slab corner, in the two original drawings.
  // During separation crop to each floor outline. At rest reveal the full
  // rectangular strips so the original dotted projection lines join up.
  const levels = [
    ['roof','R','Roof',278,521,'20,172 120,101 120,63 240,0 304,31 304,65 450,140 450,175 246,286 151,261 20,190'],
    ['third','03','Third floor',580,642,'15,437 125,361 174,356 174,333 240,296 456,411 470,458 470,489 331,563 244,586 192,558 158,568 14,489'],
    ['second','02','Second floor',887,763,'26,717 242,599 266,599 450,709 450,778 250,897 26,788'],
    ['first','01','First floor',1206,884,'25,1039 110,987 114,963 168,963 240,919 356,977 391,971 470,1040 470,1120 393,1138 245,1213 25,1112'],
    ['ground','G','Ground floor',1562,1004,'0,1395 29,1380 27,1334 110,1298 147,1289 240,1250 470,1365 470,1385 403,1467 246,1578 23,1467 0,1429'],
    ['basement','B','Basement',1869,1125,'38,1681 119,1615 239,1580 318,1607 457,1683 457,1764 245,1880 39,1763']
  ];
  const clamp = n => Math.max(0, Math.min(n,1));
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(n) {
    n = clamp(n);
    return n*n*(3-2*n);
  }
  const styles = `
    :host { display:block; width:100%; height:100vh; height:var(--axo-height,100svh);
      color:#191715; background:white; font:12px/1.3 var(--font-text,Consolas,monospace);
      --ink:#b62022; }
    * { box-sizing:border-box }
    button { color:inherit; background:none; font:inherit; border:0; margin:0; padding:0;
      cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent }
    button:focus-visible { outline:2px solid var(--ink); outline-offset:-2px }
    button:hover, button[aria-pressed=true] { color:var(--ink) }
    .viewer { width:100%; height:100%; position:relative; overflow:hidden; isolation:isolate;
      container-type:size; user-select:none; text-align:left }
    .art { position:absolute; inset:0; pointer-events:none }
    .layer,.street,.guides { position:absolute; top:50%; left:50%; transform-origin:0 0;
      pointer-events:none; display:block; max-width:none; max-height:none }
    .layer { width:910px }
    .street,.building { width:850px; height:1004px }
    .people { position:absolute; width:1490px; height:550px; left:-320px; top:625px }
    .guides { width:850px; height:2000px; overflow:hidden }
    .hit { position:absolute; inset:0; width:100%; height:100%; cursor:pointer }
    .hit:focus-visible { outline-offset:-6px }
    .play { position:absolute; left:50%; transform:translateX(-50%); bottom:calc(52px + 2.2cqh);
      padding:0 20px; height:38px; border:1px solid var(--ink); color:var(--ink); background:white; font:14px var(--font-text,Consolas,monospace) }
    .play:hover,.play:focus-visible { color:white; background:var(--ink) }
    @container(max-aspect-ratio:6/5){ .play { bottom:calc(96px + 2.2cqh) } }
    .controls { position:absolute; bottom:clamp(6px,2.2cqh,28px); left:50%;
      transform:translateX(-50%); display:flex; gap:26px; white-space:nowrap }
    .controls button { height:44px; align-items:center; gap:10px; display:flex; padding:0 6px }
    .controls button span { border-bottom:1px solid currentColor; padding:3px 0 }
    .controls svg { width:20px; height:24px; stroke:var(--ink); stroke-width:1.4; fill:none }
    [hidden] { display:none !important }
    .rail { position:absolute; right:clamp(5px,2.5cqw,42px); top:50%; transform:translateY(-50%);
      display:flex; flex-direction:column }
    .rail button { display:flex; gap:10px; align-items:center; justify-content:flex-end;
      min-width:48px; height:clamp(34px,7.5cqh,70px); font-size:11px; padding:0 6px }
    .rail button::after { content:""; width:12px; height:1px; background:currentColor; transition:width .25s }
    .rail button:is(:hover,[aria-pressed=true])::after { width:26px }
    .pause { position:absolute; top:clamp(4px,calc(3.5cqh - 14px),26px);
      right:clamp(8px,calc(3cqw - 12px),52px); width:44px; height:44px; display:grid; place-items:center }
    .pause svg { width:14px; height:14px; fill:currentColor }
    @container (max-aspect-ratio: 6/5) {
      .rail { top:auto; bottom:calc(48px + 2.2cqh); right:50%; transform:translateX(50%); flex-direction:row }
      .rail button { justify-content:center; min-width:0; width:min(14cqw,52px); height:42px;
        flex-direction:column; gap:5px }
      .rail button::after { width:0 }
      .rail button:is(:hover,[aria-pressed=true])::after { width:16px }
      .controls { gap:14px; font-size:11px }
    }
    @container (max-height: 450px) {
      .controls { bottom:0; font-size:11px }
      .rail button { height:32px }
    }
    @media (prefers-reduced-motion:reduce) { .rail button::after { transition:none } }
  `;

  // A walking cycle in ground-plane coordinates. Each leg plants for half
  // a stride and lifts on the return. The two street axes are mirrored.
  function pedestrians(canvas) {
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    if (!ctx) return () => {};
    const walkers = [
      // direction, entrance, cycle offset, scale, silhouette
      [1,55,779,.69,1.00,0], [1,57,780,.25,.95,1],
      [-1,638,882,.52,1.04,2], [-1,622,891,.14,.94,3],
      [-1,655,872,.09,1.00,1]
    ];
    const tau = Math.PI*2;
    function oval(x,y,rx,ry,angle=0) {
      ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,tau); ctx.fill();
    }
    function limb(x,y,u,v,r,s) {
      const a=Math.atan2(v-y,u-x), dx=Math.sin(a), dy=-Math.cos(a);
      ctx.beginPath();
      ctx.moveTo(x+dx*r,y+dy*r); ctx.lineTo(u+dx*s,v+dy*s);
      ctx.lineTo(u-dx*s,v-dy*s); ctx.lineTo(x-dx*r,y-dy*r);
      ctx.fill(); oval(x,y,r,r); oval(u,v,s,s);
    }
    return time => {
      ctx.setTransform(2,0,0,2,640,-1250);
      ctx.clearRect(-320,625,1490,550);
      for (const [dir,x,y,offset,size,style] of walkers) {
        const t=(offset+time/9)%1;
        const d=345-420*t;
        const phase=(420*t/(46*size))%1;
        const stride=Math.cos(tau*phase), bob=1.3*Math.cos(tau*phase*2);
        ctx.save();
        ctx.globalAlpha=ease(t/.1)*(dir===1?ease((d+3)/23):ease((d+33)/35));
        ctx.translate(x-dir*d,y+.577*d);
        ctx.scale(dir*size,size);
        ctx.fillStyle='rgba(57,37,33,.12)';
        oval(-10,3,22,4.5,-.26);
        const body=style===1?'#ad2021':'#252120';
        const dark='#1c1919';
        function leg(side) {
          const p=(phase+(side>0 ? .5 : 0))%1;
          const swing=clamp(2*p-1);
          const reach=p<.5?11.5-46*p:-11.5-46*(p-.5)+46*ease(swing);
          const lift=6*Math.sin(Math.PI*swing);
          const footX=reach+side*3.2, footY=side*1.7-reach*.577-lift-1.6;
          const kneeX=(footX+side*3)*.5+1+lift*.86;
          const kneeY=(footY-24+bob)*.5;
          ctx.fillStyle=side>0?'#302a29':dark;
          limb(side*3,-25+bob,kneeX,kneeY,3.25,2.35);
          limb(kneeX,kneeY,footX,footY,2.5,1.65);
          limb(footX-1,footY+.4,footX+4,footY-1.7,1.6,1.1);
        }
        function arm(side) {
          const swing=side*stride;
          const ex=side*7+4*swing, ey=-31+bob-2*swing;
          const hx=side*7+8*swing+2, hy=-22+bob-4*swing-Math.abs(swing)*2;
          ctx.fillStyle=dark;
          limb(ex,ey,hx,hy,1.9,1.3);
          oval(hx,hy,1.35,2);
          ctx.fillStyle=body;
          limb(side*5,-41+bob+side,ex,ey,2.8,2.15);
        }
        leg(-1); leg(1); arm(-1);
        ctx.translate(0,bob);
        ctx.fillStyle=body;
        limb(1,-41,0,style===3?-21:-26,6.7,style===3?7.9:6.2);
        ctx.fillStyle=dark;
        limb(1,-44,2,-49,2.8,2.5);
        oval(2.7,-51,4.5,5.25,.28);
        if(style===1||style===3) oval(-.8,-49,3.3,style===1?5:3,.25);
        if(style===2) {
          ctx.fillStyle='#ac2020';
          limb(-4,-40,-4,-32,4.8,5.4);
        }
        ctx.translate(0,-bob);
        arm(1);
        ctx.restore();
      }
    };
  }

  class HostelAxo extends HTMLElement {
    constructor() {
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
        <style>${styles}</style>
        <div class="viewer" role="group" aria-label="Kadıköy hostel axonometric">
          <div class="art" aria-hidden="true">
            <svg class="guides" viewBox="0 0 850 2000" fill="none" stroke="#512f29"
              stroke-width="1.3" stroke-dasharray="7 8">
              <path d="M46 0V2000 M425 0V2000 M804 0V2000"/>
            </svg>
            ${levels.map(([name])=>`<img class="layer" fetchpriority="low" alt="" src="${still(name)}">`).reverse().join('')}
            <div class="street">
              <img class="building" fetchpriority="high" src="${asset('facade')}" alt="">
              <canvas class="people" width="2980" height="1100"></canvas>
            </div>
          </div>
          <button class="hit" type="button" aria-label="Explode the building into six levels"></button>
          <button class="pause" type="button"></button>
          <button class="play" type="button" hidden>Play video</button>
          <div class="rail" role="group" aria-label="Inspect a level" hidden>
            ${levels.map(([,code,title])=>`<button type="button" aria-label="${title}" title="${title}">${code}</button>`).join('')}
          </div>
          <div class="controls">
            <button type="button" class="all" hidden><span>All levels</span></button>
            <button type="button" class="toggle" aria-expanded="false">
              <svg viewBox="0 0 20 24" aria-hidden="true">
                <path d="M1 12 10 8 19 12 10 16Z"/><path class="arrows"/>
              </svg>
              <span>Explode floors</span>
            </button>
          </div>
        </div>`;
      const get=s=>root.querySelector(s);
      this.viewer=get('.viewer');
      this.layers=[...root.querySelectorAll('.layer')].reverse();
      this.layers.forEach((img,i)=>{
        img.onerror=()=>{ img.onerror=null; img.src=asset(levels[i][0]); };
      });
      this.masks=levels.map((level,i)=>{
        const points=level[5].split(' ').map(pair=>{
          const [x,y]=pair.split(',').map(Number);
          return (x*910/470)+'px '+(y*910/470-cuts[i]*910/2953)+'px';
        });
        return 'polygon('+points.join(',')+')';
      });
      this.tabs=[...root.querySelectorAll('.rail button')];
      this.street=get('.street');
      this.canvas=get('.people');
      this.guides=get('.guides');
      this.hit=get('.hit');
      this.playButton=get('.play');
      this.playButton.onclick=()=>{
        const video=this.media;
        if (!video || this.current[this.focused]!==1 || !video.paused) return;
        if(video.ended)video.currentTime=0;
        video.play().catch(()=>{video.hidden=true});
      };
      this.pause=get('.pause');
      this.toggle=get('.toggle');
      this.all=get('.all');
      this.paint = () => {};
      this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
      this.paused=this.reduced.matches;
      this.motionChange=()=>{ this.paused=this.reduced.matches; this.syncMedia(); this.update(); this.schedule(); };
      this.open=false;
      this.focused=-1;
      this.progress=0;
      this.time=0;
      this.paintedAt=0;
      this.current=levels.map(()=>0);
      this.frame=0;
      this.tick=this.tick.bind(this);
      this.resize=new ResizeObserver(()=>this.draw());
      this.visibility=new IntersectionObserver(([entry])=>{
        this.visible=entry.isIntersecting;
        this.syncMedia();
        this.last=0;
        this.schedule();
      });
      this.hit.onclick=e=>{
        if (!this.open) return this.show(true);
        if (this.focused!==-1) return this.show(true);
        const at=(e.clientY-this.viewer.getBoundingClientRect().top-this.overviewTop)/this.overviewHeight;
        const i=cuts.findIndex(y=>y>at*11811)-1;
        this.show(true,e.detail && i>=0 ? i : 0);
      };
      this.pause.onclick=()=>{ this.paused=!this.paused; this.update(); this.schedule(); };
      this.toggle.onclick=()=>this.show(!this.open);
      this.all.onclick=()=>{this.show(true); this.hit.focus({preventScroll:true});};
      this.tabs.forEach((tab,i)=>tab.onclick=()=>this.show(true,this.focused===i?-1:i));
      this.viewer.addEventListener('keydown',e=>{
        if(!this.open) return;
        if(e.key==='Escape'){
          e.stopPropagation();
          this.show(this.focused!==-1);
          this.toggle.focus({preventScroll:true});
        } else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
          e.preventDefault();
          const forward=['ArrowDown','ArrowRight'].includes(e.key);
          const i=this.focused===-1 ? (forward?0:5) : (this.focused+(forward?1:5))%6;
          this.show(true,i);
          this.tabs[i].focus({preventScroll:true});
        }
      });
    }
    connectedCallback() {
      this.onVisibility=()=>this.syncMedia();
      document.addEventListener('visibilitychange',this.onVisibility);
      this.resize.observe(this.viewer);
      this.visibility.observe(this.viewer);
      this.reduced.addEventListener('change',this.motionChange);
      this.update();
      this.draw();
      // The architectural drawing remains usable even without canvas support.
      this.startWalkers = requestAnimationFrame(() => {
        if (!this.isConnected) return;
        this.paint=pedestrians(this.canvas);
        this.paint(this.time);
      });
    }
    disconnectedCallback() {
      cancelAnimationFrame(this.startWalkers);
      this.clearMedia();
      document.removeEventListener('visibilitychange',this.onVisibility);
      this.resize.disconnect(); this.visibility.disconnect();
      this.reduced.removeEventListener('change',this.motionChange);
      cancelAnimationFrame(this.frame);
      this.frame=0; this.visible=false;
    }
    clearMedia() {
      const node=this.media;
      if (!node) return;
      this.media=null;
      node.onload=node.onloadeddata=node.onerror=null;
      node.remove();
      if (node.tagName==='VIDEO') { node.pause(); node.removeAttribute('src'); node.load(); }
    }
    syncMedia() {
      const node=this.media;
      if (!node) return;
      const visible=this.visible && !document.hidden && this.current[this.focused]===1;
      if (!visible && node.tagName==='VIDEO' && !node.paused) node.pause();
      node.hidden=!visible || node.dataset.ready!=='yes';
    }
    loadMedia(i) {
      const path=window.portfolioImages?.floorMedia?.[levels[i][0]]?.trim();
      if (!path) return;
      const movie=/\.(mp4|webm|m4v)(?:[?#]|$)/i.test(path);
      const node=document.createElement(movie?'video':'img');
      this.media=node;
      node.hidden=true;
      node.className='layer';
      node.style.cssText='object-fit:contain;background:white;filter:none';
      if (movie) {
        node.muted=true;
        node.playsInline=true;
        node.preload='auto';
        node.onplaying=()=>{
          if (node.paused || this.media!==node) return;
          node.dataset.ready='yes';
          this.syncMedia();
        };
        node.onwaiting=node.onseeking=node.onpause=node.onended=()=>{
          node.dataset.ready='no';
          node.hidden=true;
        };
        // The supplied first-floor movie has extra white margins on both sides.
        if (path==='images/floors/first.mp4') {
          node.onloadedmetadata=()=>{
            if (node.videoWidth/node.videoHeight>1.7) {
              node.style.objectFit='fill';
              node.dataset.reframe='yes';
              this.draw();
            }
          };
        }
      } else {
        node.alt='';
        node.onload=()=>{ node.dataset.ready='yes'; this.draw(); };
      }
      node.onerror=()=>{ if (this.media===node) { this.clearMedia(); this.update(); } };
      this.street.before(node);
      node.src=new URL(path,siteRoot).href;
    }
    show(open,level=-1) {
      this.open=open;
      this.clearMedia();
      this.focused=level;
      if (open && level>=0) this.loadMedia(level);
      this.update();
      this.schedule();
    }
    update() {
      const root=this.shadowRoot;
      const detail=this.focused>=0;
      root.querySelector('.rail').hidden=!this.open;
      this.all.hidden=!detail;
      this.toggle.querySelector('span').textContent=this.open?'Reassemble':'Explode floors';
      this.toggle.setAttribute('aria-expanded',this.open);
      this.toggle.querySelector('.arrows').setAttribute('d',this.open?
        'M6 1l4 4 4-4M6 23l4-4 4 4':'M6 5l4-4 4 4M6 19l4 4 4-4');
      const playable=this.media?.tagName==='VIDEO';
      this.playButton.hidden=!playable;
      this.hit.setAttribute('aria-label',!this.open?'Explode the building into six levels':detail?'Return to all levels':'Inspect floor. Use arrow keys to move between levels.');
      this.hit.style.cursor=this.open?(detail?'zoom-out':'zoom-in'):'pointer';
      this.tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===this.focused));
      this.pause.hidden=this.open;
      this.pause.setAttribute('aria-label',this.paused?'Play pedestrians':'Pause pedestrians');
      this.pause.innerHTML=`<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${
        this.paused?'M3 1L13 7 3 13Z':'M3 1H5V13H3ZM9 1H11V13H9Z'}"/></svg>`;
    }
    schedule() {
      if(this.visible && !this.frame) this.frame=requestAnimationFrame(this.tick);
    }
    tick(now) {
      this.frame=0;
      if(!this.visible) return;
      const dt=this.last?Math.min((now-this.last)/1000,.06):0;
      this.last=now;
      let moving=false;
      const approach=(v,target,duration)=>{
        if(this.reduced.matches || Math.abs(v-target)<=dt/duration) return target;
        moving=true;
        return v+Math.sign(target-v)*dt/duration;
      };
      const before=this.progress, wasZoomed=this.current.some(Boolean);
      this.current=this.current.map((v,i)=>approach(v,+(i===this.focused && this.progress===1),.56));
      this.progress=approach(this.progress,+(this.open || this.current.some(Boolean)),1.62);
      if(before!==this.progress || wasZoomed || this.current.some(Boolean)) this.draw();
      const walking=!this.paused && this.progress<.5;
      if(walking) {
        this.time+=dt;
        if(now-this.paintedAt>=1000/30) {
          this.paint(this.time);
          this.paintedAt=now;
        }
      }
      if(moving || walking || this.open!==(this.progress===1) ||
          (this.focused!==-1 && this.current[this.focused]!==1)) this.schedule();
      else this.last=0;
    }
    draw() {
      const w=this.viewer.clientWidth, h=this.viewer.clientHeight;
      if(!w || !h) return;
      const portrait=w/h<=1.2;
      const top=h<=450?34:Math.max(52,h*.072);
      const bottom=h<=450?46:Math.max(65,h*.093);
      const available=Math.max(1,h-top-bottom);

      const openHeight=Math.max(1,Math.min(available-(portrait?49:0)-(this.focused>=0?52:0),w*3.76));
      const openScale=openHeight/(11811*910/2953);
      const cy=top+available/2-h/2;
      const targetY=top+openHeight/2-h/2;
      this.overviewTop=top;
      this.overviewHeight=openHeight;
      const p=this.progress;
      const split=ease((p-.08)/.92);

      // Fit the changing physical extent, keeping the roof and basement
      // inside the viewport even midway through the separation.
      const basement=ease((p-.20)/.18)*(1-split);
      const extent=mix(1040,11811*910/2953,split)+134*basement;
      const scale=Math.min(mix(w/1110,w/910,split),mix(available,openHeight,split)/extent);
      const center=mix(cy,targetY,split)-62*basement*scale;
      const place=(el,x,y,s,alpha)=>{
        el.style.opacity=alpha;
        el.style.visibility=alpha<=0?'hidden':'visible';
        el.style.transform=`translate3d(${x}px,${y}px,0) scale(${s})`;
      };
      place(this.street,-425*scale,center-502*scale,scale,1-ease((p-.20)/.22));
      this.canvas.style.opacity=1-ease(p/.2);
      const guideLength=1004+900*ease(p/.38);
      this.guides.style.height=guideLength+'px';
      this.guides.setAttribute('viewBox',`0 0 850 ${guideLength}`);
      place(this.guides,-425*scale,center-guideLength*scale/2,scale,
        .68*ease(p/.14)*(1-ease((p-.36)/.24)));
      const focused=this.current.map(ease);
      const zoom=focused.reduce((a,b)=>a+b,0);
      this.layers.forEach((img,i)=>{
        const [, , ,corner,slab]=levels[i];
        const height=(cuts[i+1]-cuts[i])*910/2953;
        img.style.height=height+'px';
        const registered=slab-502-(corner*910/470-cuts[i]*910/2953);
        const exploded=(cuts[i]-11811/2)*910/2953;
        const fit=Math.min((w-(portrait?18:154))/910,openHeight/height);
        const s=mix(scale,Math.max(.03,fit),focused[i]);
        const x=mix(-473,-455,split)*s;
        const y=center+mix(mix(registered,exploded,split)*scale,-height*Math.max(.03,fit)/2,focused[i]);
        const alpha=ease((p-.16)/.20)*ease((1-zoom+focused[i]-.16)/.84);
        place(img,x,y,s,alpha);
        img.style.clipPath=p<.9?this.masks[i]:'none';
      });
      if (this.media) {
        const layer=this.layers[this.focused];
        this.playButton.disabled=this.current[this.focused]!==1;
        this.media.style.height=layer.style.height;
        this.media.style.transform=layer.style.transform;
        if (this.media.dataset.reframe) {
          this.media.style.height='511.875px';
          this.media.style.transform+=' translate(-33px,27px) scale(1.155)';
        }
        this.syncMedia();
      }
      const overview=this.open && this.focused===-1;
      const hitWidth=overview?Math.min(w,Math.max(openScale*910,120)):w;
      this.hit.style.width=hitWidth+'px';
      this.hit.style.left=(w-hitWidth)/2+'px';
      this.hit.style.height=overview?openHeight+'px':'100%';
      this.hit.style.top=overview?top+'px':'0';
    }
  }
  customElements.define('hostel-axo',HostelAxo);
})();
