/* Clinique Neo Morpha • persistent patient contact actions */
(()=>{
"use strict";
function mount(){
  if(!document.body||document.getElementById("neo-contact-bar"))return;
  const css=document.createElement("style");
  css.id="neo-contact-bar-style";
  css.textContent=`
#neo-contact-bar{position:fixed;z-index:1000;right:20px;bottom:calc(18px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:438px;max-width:calc(100vw - 28px);padding:5px;box-sizing:border-box;color:#64253c;background:#fffaf4;border:1px solid #c9a980;border-radius:15px;box-shadow:0 5px 26px #2916213d;font:500 12px/1.25 Jost,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;isolation:isolate}
#neo-contact-bar a{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;min-width:0;min-height:53px;padding:5px 3px;box-sizing:border-box;border:1px solid transparent;border-radius:10px;text-align:center;text-decoration:none!important;color:#64253c;background:transparent;white-space:normal;line-height:1.18;transition:color .15s,background .15s,border-color .15s}
#neo-contact-bar a svg{display:block;width:21px;height:21px;flex:none;color:#8b6443;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#neo-contact-bar a.neo-contact-chat{color:#fff;background:#456a54;border-color:#456a54}
#neo-contact-bar a.neo-contact-chat svg{color:#fff}
#neo-contact-bar a:hover{background:#f0e2d3;border-color:#d4b895;color:#64253c}
#neo-contact-bar a.neo-contact-chat:hover{background:#365640;color:#fff;border-color:#365640}
#neo-contact-bar a:focus-visible{outline:2px solid #946a43;outline-offset:2px}
body.neo-contact-ready{padding-bottom:calc(90px + env(safe-area-inset-bottom,0px))}
body.neo-contact-ready .wa-float{display:none!important}
body.neo-contact-ready #neo-analytics-choice{bottom:calc(98px + env(safe-area-inset-bottom,0px))!important}
@media(max-width:700px){
 #neo-contact-bar{left:10px;right:10px;bottom:calc(9px + env(safe-area-inset-bottom,0px));width:auto;max-width:none;padding:4px;gap:3px;border-radius:13px}
 #neo-contact-bar a{min-height:52px;font-size:11px;padding:5px 1px}
 #neo-contact-bar a svg{width:20px;height:20px}
 body.neo-contact-ready{padding-bottom:calc(79px + env(safe-area-inset-bottom,0px))}
 body.neo-contact-ready #neo-analytics-choice{bottom:calc(83px + env(safe-area-inset-bottom,0px))!important}
}
@media(prefers-reduced-motion:reduce){#neo-contact-bar a{transition:none}}
@media print{#neo-contact-bar{display:none!important}body.neo-contact-ready{padding-bottom:0!important}}
`;
  document.head.appendChild(css);
  const bar=document.createElement("nav");
  bar.id="neo-contact-bar";
  bar.setAttribute("aria-label","Clinique Neo Morpha: reviews, call, WhatsApp and booking");
  const icons={
    review:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3 2.8 5.7 6.3.9-4.55 4.45 1.08 6.28L12 17.35l-5.63 2.98 1.08-6.28L2.9 9.6l6.3-.9L12 3Z"/></svg>',
    chat:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 11.4a8.6 8.6 0 0 1-12.8 7.5l-4.3 1.2 1.2-4.3a8.65 8.65 0 1 1 15.9-4.4Z"/><path d="M9.1 8.1c.3-.2.65 0 .8.3l1 2c.13.25.05.52-.15.72l-.55.55c.7 1.3 1.67 2.25 3 2.95l.55-.55c.2-.2.48-.27.72-.15l2 1c.3.15.48.5.3.8-.35.65-1.05 1.05-1.8.95-3.75-.48-6.65-3.38-7.12-7.12-.1-.75.3-1.45.95-1.8Z"/></svg>',
    book:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15h2M14 15h2"/></svg>',call:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 4h3l2 5-2 2c1 2.2 2.8 4 5 5l2-2 5 2v3c0 1.1-.9 2-2 2C10 20 4 14 3 6c0-1.1.9-2 2-2Z"/></svg>'
  };
  const phone="918292682859";
  const options=[
    {key:"review",label:"Leave a review",href:"https://search.google.com/local/writereview?placeid=ChIJ0zt6RwDh9DkRTzczdYNcD7s",aria:"Write a Google review for Clinique Neo Morpha (opens in a new tab)",external:true},
    {key:"chat",label:"Chat with us",href:"https://wa.me/"+phone+"?text="+encodeURIComponent("Hello Clinique Neo Morpha, I would like to enquire about a consultation."),aria:"Chat with Clinique Neo Morpha on WhatsApp (opens in a new tab)",external:true},
    {key:"call",label:"Call us",href:"tel:+"+phone,aria:"Call Clinique Neo Morpha",external:false},
    {key:"book",label:"Book",href:"/appointments/",aria:"Book a consultation",external:false}
  ];
  options.forEach(o=>{
    const a=document.createElement("a");a.className="neo-contact-"+o.key;a.href=o.href;a.setAttribute("aria-label",o.aria);
    if(o.external){a.target="_blank";a.rel="noopener noreferrer"}
    a.innerHTML=icons[o.key]+"<span>"+o.label+"</span>";bar.appendChild(a);
  });
  document.body.appendChild(bar);
  document.body.classList.add("neo-contact-ready");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
