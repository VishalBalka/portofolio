(() => {
  "use strict";
  const $=(s,r=document)=>r.querySelector(s);
  const nav=$("#nav"),toggle=$("#menuToggle");
  toggle?.addEventListener("click",()=>{
    const open=nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded",String(open));
  });
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
    nav.classList.remove("open");toggle?.setAttribute("aria-expanded","false");
  }));
  const year=$("#year");if(year)year.textContent=new Date().getFullYear();

  // Scroll reveals are disabled for maximum scrolling responsiveness.
  document.querySelectorAll(".reveal").forEach(el=>el.classList.add("visible"));
  document.querySelectorAll(".section-pad").forEach(el=>el.classList.add("in-view"));

  // No scroll-event animation or progress tracking.

  // Do not delay content behind a decorative intro overlay.
  const loader=$(".intro-loader");
  if(loader){loader.classList.add("is-gone");setTimeout(()=>loader.remove(),450);}
  document.body.classList.add("native-cursor");
})();
