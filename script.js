(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const lowPower = matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

  const menuToggle=$("#menuToggle"), nav=$("#nav");
  menuToggle?.addEventListener("click",()=>{
    const open=nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded",String(open));
  });
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
    nav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded","false");
  }));

  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}
    });
  },{threshold:.1});
  $$(".reveal").forEach((el,i)=>{
    el.style.transitionDelay=`${Math.min(i%3,2)*55}ms`;
    revealObserver.observe(el);
  });
  const sectionObserver=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in-view");sectionObserver.unobserve(e.target);}});
  },{threshold:.08});
  $$(".section-pad").forEach(s=>sectionObserver.observe(s));

  const year=$("#year"); if(year) year.textContent=new Date().getFullYear();
  const progress=$("#scrollProgress");
  let scrollQueued=false;
  const updateScroll=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    if(progress) progress.style.width=`${max>0?(scrollY/max)*100:0}%`;
    scrollQueued=false;
  };
  addEventListener("scroll",()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateScroll);}},{passive:true});

  // One low-density canvas loop, capped at 30fps and paused when the tab is hidden.
  (() => {
    const canvas=$("#particleCanvas"), ctx=canvas?.getContext("2d",{alpha:true});
    if(!canvas||!ctx||reduceMotion||lowPower){canvas?.classList.add("particles-static");return;}
    let w=0,h=0,dpr=1,particles=[],raf=0,last=0,running=false;
    const pointer={x:-9999,y:-9999};
    const resize=()=>{
      dpr=Math.min(devicePixelRatio||1,1.25);w=innerWidth;h=innerHeight;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      canvas.style.width=w+"px";canvas.style.height=h+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count=Math.min(38,Math.max(20,Math.floor(w*h/30000)));
      particles=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,r:Math.random()*1.2+.6}));
    };
    const frame=now=>{
      if(!running)return;
      raf=requestAnimationFrame(frame);
      if(now-last<33)return; // 30fps background ambience; page interactions remain native 60fps.
      last=now;ctx.clearRect(0,0,w,h);
      for(let i=0;i<particles.length;i++){
        const a=particles[i];a.x+=a.vx;a.y+=a.vy;
        if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;
        ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);
        ctx.fillStyle="rgba(69,126,160,.38)";ctx.fill();
        for(let j=i+1;j<particles.length;j++){
          const b=particles[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
          if(d2<10000){const d=Math.sqrt(d2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(76,139,174,${(1-d/100)*.13})`;ctx.lineWidth=.65;ctx.stroke();}
        }
      }
    };
    const start=()=>{if(!running&&!document.hidden){running=true;raf=requestAnimationFrame(frame);}};
    const stop=()=>{running=false;cancelAnimationFrame(raf);};
    addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    resize();start();
  })();

  // Single custom-cursor animation loop. Disabled on touch and reduced-motion devices.
  if(finePointer&&!reduceMotion){
    const core=$(".cursor-core"),ring=$(".cursor-ring"),label=$(".cursor-label"),glow=$(".cursor-glow");
    let x=-100,y=-100,rx=-100,ry=-100,raf=0,active=false;
    addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;if(!active){active=true;raf=requestAnimationFrame(tick);}},{passive:true});
    function tick(){
      rx+=(x-rx)*.24;ry+=(y-ry)*.24;
      if(core){core.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;}
      if(ring){ring.style.transform=`translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;}
      if(label){label.style.transform=`translate3d(${rx+28}px,${ry+27}px,0)`;}
      if(glow){glow.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;}
      raf=requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);active=false;}});
    $$(".button,.nav-contact,a,button").forEach(el=>{
      el.addEventListener("pointerenter",()=>{document.body.classList.add("cursor-hover");if(label)label.textContent="OPEN";});
      el.addEventListener("pointerleave",()=>document.body.classList.remove("cursor-hover"));
    });
  } else {
    document.body.classList.add("native-cursor");
  }

  // Subtle scene parallax only on capable desktop devices; update once per frame.
  if(finePointer&&!reduceMotion&&!lowPower){
    const hero=$(".hero-visual"),campus=$(".campus-scene"),map=$(".project-art");
    let px=.5,py=.5,queued=false;
    addEventListener("pointermove",e=>{
      px=e.clientX/innerWidth;py=e.clientY/innerHeight;
      if(queued)return;queued=true;
      requestAnimationFrame(()=>{
        if(hero&&scrollY<innerHeight)hero.style.setProperty("--px",`${(px-.5)*5}px`);
        if(campus){campus.style.setProperty("--campus-x",`${(px-.5)*4}px`);campus.style.setProperty("--campus-y",`${(py-.5)*3}px`);}
        if(map)map.style.setProperty("--map-x",`${(px-.5)*3}px`);
        queued=false;
      });
    },{passive:true});
  }

  // Magnetic hover is intentionally limited to buttons; avoid per-card pointer work.
  if(finePointer&&!reduceMotion&&!lowPower){
    $$(".button,.nav-contact").forEach(el=>{
      el.addEventListener("pointermove",e=>{
        const r=el.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
        el.style.transform=`translate3d(${dx*.055}px,${dy*.075}px,0)`;
      });
      el.addEventListener("pointerleave",()=>el.style.transform="");
    });
  }

  // Delay heavy intro effects briefly, but never block page interaction.
  const loader=$(".intro-loader");
  const finish=()=>{loader?.classList.add("is-gone");document.body.classList.add("cursor-active");};
  if(reduceMotion)loader?.remove();
  else {if(document.readyState==="complete")setTimeout(finish,350);else addEventListener("load",()=>setTimeout(finish,350),{once:true});setTimeout(finish,1200);}
})();
