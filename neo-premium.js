/* Patient-first navigation: legacy price bookmarks lead to the dedicated guide. */
if(location.pathname.replace(/\/+$/,"")==="/treatments-directory"&&location.hash==="#treatment-pricing")location.replace("/price-guide/"+location.search);
/* Load the same contact bar on every premium patient-facing page. */
(()=>{if(document.getElementById("neo-contact-bar-loader"))return;const script=document.createElement("script");script.id="neo-contact-bar-loader";script.src="/neo-contact-bar.js?v=patient-first-20261228";script.async=true;document.head.appendChild(script)})();
/* Clinic Desk: consent-based, minimal anonymous analytics and enquiry recording. */
(()=>{
"use strict";
const API="https://neo-morpha-clinic-desk.chummydisc256.chatgpt.site/api/intake";
const key="neo-analytics-choice-v1", sessionKey="neo-analytics-session-v1", sourceKey="neo-source-category-v1";
function get(store,k){try{return window[store].getItem(k)||""}catch{return ""}}
function set(store,k,v){try{window[store].setItem(k,v)}catch{}}
function remove(store,k){try{window[store].removeItem(k)}catch{}}
function source(){
 const prev=get("sessionStorage",sourceKey);
 const p=new URLSearchParams(location.search), u=(p.get("utm_source")||"").toLowerCase(), m=(p.get("utm_medium")||"").toLowerCase();
 let host="";try{host=new URL(document.referrer).hostname.toLowerCase()}catch{}
 if(p.has("gclid")||p.has("gbraid")||p.has("wbraid")||(u.includes("google")&&/cpc|ppc|paid/.test(m)))return "Google Ads";
 if(u.includes("instagram")||host.endsWith("instagram.com"))return "Instagram";
 if(u.includes("facebook")||host.endsWith("facebook.com")||host==="fb.com")return "Facebook";
 if(u.includes("whatsapp")||host.endsWith("whatsapp.com")||host==="wa.me")return "WhatsApp";
 if(u.includes("google")||/(^|\.)google\.[a-z.]+$/.test(host))return "Google Search";
 if(!host||host===location.hostname||host==="neomorpha.com"||host==="www.neomorpha.com")return prev||"Direct";
 return "Referral";
}
let currentSource=source();
function consented(){return get("localStorage",key)==="allow"&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1"}
/* Google Ads conversion measurement with Consent Mode v2: storage stays denied until the visitor allows it. */
const ADS_ID="AW-17531020447",CONV={"appointment":"AW-17531020447/IpP7CKjWss8dEJ_JuKdB","whatsapp":"AW-17531020447/rWgHCP-mus8dEJ_JuKdB","call":"AW-17531020447/Yn1TCNyqus8dEJ_JuKdB"};
window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}window.gtag=window.gtag||gtag;
if(!window.neoBookingTag)gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});
function adsConsent(on){const v=on?"granted":"denied";gtag("consent","update",{ad_storage:v,ad_user_data:v,ad_personalization:"denied",analytics_storage:v})}
if(consented())adsConsent(true);
if(!window.neoBookingTag)(()=>{const sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+ADS_ID;document.head.appendChild(sc);gtag("js",new Date());gtag("config",ADS_ID)})();
/* Meta Pixel: loads with consent revoked; cookies and events only after the visitor allows. No personal or medical details are sent. */
const META_PIXEL="1449614477378872";
(()=>{if(window.fbq)return;const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];const sc=document.createElement("script");sc.async=true;sc.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(sc)})();
fbq("consent",consented()?"grant":"revoke");fbq("init",META_PIXEL);fbq("track","PageView");
function metaConsent(on){try{fbq("consent",on?"grant":"revoke");if(on)fbq("track","PageView")}catch{}}
const sentBookings=new Set();
function conversion(kind,record){
 try{
  if(kind!=="appointment")gtag("event","conversion",{send_to:CONV[kind]});
  else if(record?.kind==="Appointment"&&record.consent===true&&consented()&&!sentBookings.has(record.requestId)){
   window.neoConversionState="Event queued";
   gtag("event","conversion",{send_to:CONV.appointment,transaction_id:record.requestId,value:1,currency:"INR",event_callback:()=>{window.neoConversionState="Event callback received"}});
   sentBookings.add(record.requestId);
  }
 }catch{}
 try{fbq("track",kind==="appointment"?"Lead":"Contact")}catch{}
}
window.NeoMorphaConversion=conversion;
async function send(payload){
 const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),mode:"cors",credentials:"omit",keepalive:true,referrerPolicy:"no-referrer",signal:controller.signal});
  if(!r.ok)throw new Error("Request not saved");
  const j=await r.json();if(j.ok!==true)throw new Error("Request not saved");
  return j;
 }finally{clearTimeout(timeout)}
}
async function submitLead(payload){
 const record={...payload,type:"lead",requestId:payload.requestId||crypto.randomUUID(),source:currentSource};
 let r;try{r=await send(record)}catch{await new Promise(resolve=>setTimeout(resolve,600));r=await send(record)}
 conversion("appointment",record);return r;
}
window.NeoMorphaCRM={submitLead};
let viewed=false,started=false;
function traffic(event){if(!consented())return;send({type:"traffic",analyticsConsent:true,source:currentSource,event}).catch(()=>{})}
function record(){
 if(!consented())return;
 set("sessionStorage",sourceKey,currentSource);
 if(!started&&!get("sessionStorage",sessionKey)){started=true;set("sessionStorage",sessionKey,"1");traffic("session")}
 if(!viewed){viewed=true;traffic("pageview")}
}
const css=document.createElement("style");css.textContent="#neo-analytics-preferences{border:0;background:none;color:inherit;padding:0;font:inherit;text-decoration:underline;cursor:pointer}#neo-analytics-choice{position:fixed;z-index:10000;bottom:18px;right:18px;width:min(380px,calc(100% - 36px));background:#fdf8f2;color:#40262c;border:1px solid #bfa193;padding:16px 18px;border-radius:8px;box-shadow:0 5px 26px #40262c22;font:14px/1.5 system-ui,sans-serif}#neo-analytics-choice p{margin:0 0 12px}#neo-analytics-choice .neo-analytic-actions{display:flex;flex-wrap:wrap;gap:8px}#neo-analytics-choice button{cursor:pointer;font:inherit;padding:8px 14px;border-radius:4px;border:1px solid #69313e;background:#69313e;color:white}#neo-analytics-choice button+button{color:#69313e;background:transparent}@media(max-width:700px){#neo-analytics-choice{bottom:calc(72px + env(safe-area-inset-bottom));right:12px;width:calc(100% - 24px);padding:12px}}";
document.head.appendChild(css);
function openChoices(){
 if(document.getElementById("neo-analytics-choice"))return;
 const panel=document.createElement("aside");panel.id="neo-analytics-choice";panel.setAttribute("aria-label","Anonymous analytics preferences");panel.setAttribute("role","region");
 panel.innerHTML='<p>Allow cookies for visit counts and to measure which of our Google, Facebook and Instagram ads bring enquiries? No patient details or medical information are shared.</p><div class="neo-analytic-actions"><button type="button" data-allow>Allow</button><button type="button" data-decline>No thanks</button></div>';
 panel.querySelector("[data-allow]").addEventListener("click",()=>{set("localStorage",key,"allow");adsConsent(true);metaConsent(true);record();panel.remove()});
 panel.querySelector("[data-decline]").addEventListener("click",()=>{set("localStorage",key,"decline");adsConsent(false);metaConsent(false);remove("sessionStorage",sessionKey);remove("sessionStorage",sourceKey);panel.remove()});
 document.body.appendChild(panel);
}
const footer=document.querySelector("footer");
if(footer){const b=document.createElement("button");b.id="neo-analytics-preferences";b.type="button";b.textContent="Analytics preferences";b.addEventListener("click",openChoices);const row=document.createElement("div");row.style.cssText="text-align:center;padding:6px 12px 14px;font-size:12px";row.appendChild(b);footer.appendChild(row)}
if(consented())record();else if(!get("localStorage",key)&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1")openChoices();
document.addEventListener("click",e=>{const a=e.target instanceof Element?e.target.closest("a[href]"):null;if(a&&(/^(tel:|https:\/\/(?:wa\.me|api\.whatsapp\.com)\/)/i.test(a.href))){traffic("contact_click");conversion(/^tel:/i.test(a.href)?"call":"whatsapp")}});
const callback=document.getElementById("neo-callback-form");
if(callback)callback.addEventListener("submit",async e=>{
 e.preventDefault();
 const d=new FormData(callback),name=String(d.get("name")||"").trim(),phone=String(d.get("phone")||"").trim(),result=document.getElementById("neo-callback-result"), button=callback.querySelector("button[type=submit]");
 result.hidden=false;
 if(name.length<2||phone.replace(/\D/g,"").length<10||phone.replace(/\D/g,"").length>15){result.textContent="Please enter a valid name and mobile number.";return}
 if(!callback.querySelector("[data-crm-consent]")?.checked){result.textContent="Please confirm consent for the clinic to contact you.";return}
 button.disabled=true;result.textContent="Sending your request…";
 try{await submitLead({kind:"Enquiry",name,phone,service:String(d.get("service")||"General consultation"),doctor:"Dr. Neha Mookim",date:"",time:"",consent:true,website:String(d.get("website")||"")});result.textContent="Thank you. Your callback request has been received. The clinic will contact you.";callback.reset()}
 catch{result.textContent="We couldn't save your request. Please call +91 82926 82859 or contact us on WhatsApp."}
 finally{button.disabled=false}
});
})();

"use strict";const CLINIC_PHONE="918292682859";const nav=document.querySelector(".nl-nav"),toggle=document.querySelector(".nl-menu-toggle"),menus=[...document.querySelectorAll("[data-mega]")];toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open))});menus.forEach(m=>{m.addEventListener("toggle",()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)});/* Native details support click, tap and keyboard; menu remains open until dismissed. */});document.addEventListener("keydown",e=>{if(e.key==="Escape"){menus.forEach(x=>x.open=false);nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false")}});document.addEventListener("click",e=>{if(!e.target.closest(".nl-header"))menus.forEach(x=>x.open=false)});document.querySelectorAll('[role="tablist"]').forEach(bar=>{const tabs=[...bar.querySelectorAll('[role="tab"]')];const select=tab=>{tabs.forEach(t=>{const active=t===tab;t.setAttribute("aria-selected",String(active));t.tabIndex=active?0:-1;document.getElementById(t.getAttribute("aria-controls")).hidden=!active})};tabs.forEach((t,i)=>{t.addEventListener("click",()=>select(t));t.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?tabs.length-1:(i+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;select(tabs[n]);tabs[n].focus()}})});select(tabs[0])});document.querySelectorAll("[data-print]").forEach(b=>b.addEventListener("click",()=>window.print()));const search=document.querySelector("#directory-search");if(search){const cards=[...document.querySelectorAll("[data-search-item]")],groups=[...document.querySelectorAll(".clean-treatment-group")],countLabel=document.querySelector("#directory-count");let searching=false;const prior=new Map();const filter=()=>{let count=0;const term=search.value.trim().toLowerCase();if(term&&!searching){groups.forEach(g=>prior.set(g,g.open));searching=true}cards.forEach(x=>{const label=x.textContent.toLowerCase().replace(/&/g,"and");const synonyms=(label.includes("hair loss")||label.includes("hair restoration")||label.includes("hair thinning")?" hair fall hair thinning":"")+(label.includes("anti-ageing")?" wrinkles ageing aging":"");x.hidden=!(label+synonyms).includes(term.replace(/&/g,"and"));if(!x.hidden)count++});groups.forEach(g=>{g.hidden=!g.querySelector("[data-search-item]:not([hidden])");if(term)g.open=!g.hidden;else if(searching)g.open=prior.get(g)||false});if(!term)searching=false;countLabel.textContent=term?count+" results":""};search.addEventListener("input",filter);filter()}if(document.getElementById("booking-form")){const service=document.getElementById("service"), doctor=document.getElementById("doctor"), date=document.getElementById("date"), time=document.getElementById("time");
const CONSULTATION_MINUTES=30;
const CONSULTATION_HOURS={
  "Dr. Neha Mookim":[[9*60,10*60],[16*60,20*60]]
};
function formatTime(minutes) {
  const h=Math.floor(minutes/60), m=minutes%60;
  return (h%12||12)+":"+String(m).padStart(2,"0")+" "+(h>=12?"PM":"AM");
}
function preferredSlots(selectedDoctor, selectedDate, now=Date.now()) {
  if(!selectedDoctor||!selectedDate) return [];
  const windows=selectedDoctor==="No preference"?Object.values(CONSULTATION_HOURS).flat():CONSULTATION_HOURS[selectedDoctor]||[];
  const starts=new Set();
  for(const [start,end] of windows) for(let minute=start;minute+CONSULTATION_MINUTES<=end;minute+=CONSULTATION_MINUTES) {
    const iso=String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");
    if(new Date(selectedDate+"T"+iso+":00+05:30").getTime()>now) starts.add(minute);
  }
  return [...starts].sort((a,b)=>a-b);
}
function refreshSlots(){
  const previous=time.value, slots=preferredSlots(doctor.value,date.value);
  time.replaceChildren(new Option(!doctor.value||!date.value?"Select a date":slots.length?"Select a time":"No remaining slots; choose another date",""));
  for(const minute of slots) {
    const slot=formatTime(minute)+" – "+formatTime(minute+CONSULTATION_MINUTES);
    time.add(new Option(slot,slot));
  }
  time.disabled=!slots.length;
  if([...time.options].some(option=>option.value===previous))time.value=previous;
  time.setCustomValidity("");
}
function setDoctor() {
  if(service.value) doctor.value="Dr. Neha Mookim";
  refreshSlots();
}
service.addEventListener("change",setDoctor);
document.querySelectorAll("[data-book]").forEach(b=>b.addEventListener("click",()=>{service.value=b.dataset.book;setDoctor();location.hash="booking";}));
function indianDate(offset=0) {
  const now=new Date(Date.now()+offset*86400000);
  return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
}
date.min=indianDate();date.max=indianDate(90);
doctor.addEventListener("change",refreshSlots);date.addEventListener("change",refreshSlots);refreshSlots();
const bookingForm=document.getElementById("booking-form");
let bookingRequestId="", bookingFingerprint="", bookingSaved=false, bookingSending=false;
bookingForm.addEventListener("input",()=>{if(bookingSending)return;bookingSaved=false;const button=bookingForm.querySelector("button[type=submit]");button.disabled=false;button.textContent="Submit appointment request";const result=document.getElementById("form-result");result.hidden=true;result.replaceChildren()});
bookingForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(bookingSending||bookingSaved)return;
  const data=new FormData(bookingForm), mobile=String(data.get("patient-phone")).trim(), name=String(data.get("name")).trim(), phoneDigits=mobile.replace(/\D/g,"");
  if(phoneDigits.length<10||phoneDigits.length>15){document.getElementById("patient-phone").setCustomValidity("Please enter a valid mobile number.");document.getElementById("patient-phone").reportValidity();return}
  if(name.length<2){document.getElementById("patient-name").setCustomValidity("Please enter your full name.");document.getElementById("patient-name").reportValidity();return}
  if(date.value<indianDate() || date.value>indianDate(90)){date.setCustomValidity("Choose a date within the next 90 days.");date.reportValidity();return}
  const validTimes=preferredSlots(doctor.value,date.value).map(minute=>formatTime(minute)+" – "+formatTime(minute+CONSULTATION_MINUTES));
  if(!validTimes.includes(time.value)){refreshSlots();const result=document.getElementById("form-result");result.hidden=false;result.textContent="Please choose an available preferred time on your selected date. Reception confirms the final appointment.";return}
  const formattedDate=new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(date.value+"T12:00:00+05:30"));
  const message=["Hello Clinique Neo Morpha, I would like to request a consultation.","Name: "+name,"Mobile: "+mobile,"Service: "+service.value,"Doctor: "+doctor.value,"Preferred date: "+formattedDate,"Preferred time: "+time.value,"Please confirm availability and appointment details. Thank you."].join("\n");
  const result=document.getElementById("form-result"),submitButton=bookingForm.querySelector("button[type=submit]");
  const whatsApp="https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message);
  result.hidden=false;
  const showWhatsApp=(notice,label)=>{
    result.replaceChildren(document.createTextNode(notice+" "));
    const link=document.createElement("a");link.href=whatsApp;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;link.className="button";link.style.cssText="display:inline-flex;margin:12px 0 0";result.appendChild(document.createElement("br"));result.appendChild(link);
  };
  if(bookingForm.querySelector('input[name="consent"][data-crm-consent]')?.checked!==true){
    showWhatsApp("Your browser has an older booking form. Please refresh this page to submit your request to our clinic; alternatively you can contact reception directly.","Contact reception on WhatsApp");
    return;
  }
  const payload={kind:"Appointment",name,phone:mobile,service:service.value,doctor:doctor.value,date:date.value,time:time.value.split(/\s+[–-]\s+/)[0],consent:true,website:String(data.get("website")||"")};
  const fingerprint=JSON.stringify(payload);
  if(fingerprint!==bookingFingerprint){bookingFingerprint=fingerprint;bookingRequestId=crypto.randomUUID()}
  bookingSending=true;submitButton.disabled=true;submitButton.textContent="Saving request…";result.textContent="Saving your request. Please wait before opening WhatsApp.";
  const controls=[...bookingForm.querySelectorAll("input, select")].filter(el=>!el.disabled);controls.forEach(el=>el.disabled=true);
  try{
    await window.NeoMorphaCRM.submitLead({...payload,requestId:bookingRequestId});
    bookingSaved=true;submitButton.textContent="Request saved";
    showWhatsApp("Your appointment request has been saved successfully. Reception will confirm your appointment. You may also send your request to reception on WhatsApp.","Open WhatsApp");
  }catch{
    submitButton.textContent="Retry appointment request";
    showWhatsApp("We could not verify that your request was saved. Please retry before leaving this page, or contact reception directly.","Contact reception on WhatsApp");
  }finally{
    controls.forEach(el=>el.disabled=false);bookingSending=false;submitButton.disabled=bookingSaved;
  }
});
["patient-phone","patient-name","date"].forEach(id=>document.getElementById(id).addEventListener("input",e=>e.target.setCustomValidity("")));

const initial=new URLSearchParams(location.search).get("service");const approvedServices=["Sculptra","APTOS threads","TEOXANE babyGLOW","HIFU consultation","General consultation","Facial aesthetics","Laser & skin","Body contouring","Hair restoration","Plastic surgery","Dermal fillers","Anti-wrinkle injections","Thread lifts","Chemical peels","Microneedling","Anti-ageing & facial rejuvenation","Microblading","Permanent lip blush","Breast reduction","Breast augmentation","Tummy tuck (abdominoplasty)","Liposuction","Gynaecomastia","Intimate health consultation","Weight management consultation","Dermal Fillers","Lip enhancement","Cheek enhancement","Chin enhancement","Jawline contouring","Facial volume restoration","Forehead lines","Frown lines","Crow’s feet","Masseter treatment","Selected facial rejuvenation","Threads","Thread lift","Facial lifting","Jawline definition","Collagen-stimulating threads","Skin Boosters & Biostimulators","Skin boosters","Permanent Makeup (PMU/SPMU)","Eyebrow microblading","Skin Rejuvenation","Hydra Facial","Skin rejuvenation protocols","Platelet-Rich Plasma (PRP)","Facial PRP","PRP for skin rejuvenation","PRP and selected scar treatments","Hair Restoration","PRP for hair","Hair transplantation","Q-Switch laser","Fractional CO₂ resurfacing","Laser hair reduction","HIFU skin tightening","Intralesional corticosteroid treatment","Rhinoplasty","Facelift","Blepharoplasty","Facial fat grafting","Breast lift","Gynaecomastia surgery","Body contouring surgery","Arm lift","Thigh lift","Scar revision","Burns & post-burn reconstruction","Hand surgery","Microsurgery","Reconstructive procedures","Medical weight management","Jordi Shape body sculpting","Jordi Shape facial contouring","Botulinum Toxin","Earlobe repair","Keloid treatment"];if(initial){const existing=[...service.options].find(o=>o.value.toLowerCase()===initial.toLowerCase());const approved=approvedServices.find(o=>o.toLowerCase()===initial.toLowerCase());if(existing)service.value=existing.value;else if(approved){const opt=new Option(approved,approved);service.add(opt,1);service.value=approved}else service.value="General consultation";setDoctor();}}
document.querySelectorAll("[data-product]").forEach(button=>button.addEventListener("click",()=>{
  const message="Hello Clinique Neo Morpha, I would like to enquire about "+button.dataset.product+". Could you please confirm suitable products, availability and pricing?";
  window.open("https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
}));

// Manufacturer imagery degrades to a text-only panel if an external source is unavailable.
document.querySelectorAll(".equipment-figure img").forEach(img=>{const loaded=()=>{if(img.naturalWidth>0)img.dataset.loaded="true";};img.addEventListener("load",loaded);img.addEventListener("error",()=>img.remove());if(img.complete){if(img.naturalWidth>0)loaded();else img.remove();}});

const stage=document.querySelector(".star-stage");if(stage){const slides=[...stage.querySelectorAll("[data-slide]")], dots=[...stage.querySelectorAll("[data-star-dot]")], pause=stage.querySelector("[data-star-pause]");let active=0,timer=null,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;function draw(n){active=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.hidden=i!==active;s.classList.toggle("active",i===active)});dots.forEach((d,i)=>d.setAttribute("aria-current",String(i===active)))}function stop(){if(timer)clearInterval(timer);timer=null}function start(){stop();if(!paused&&!document.hidden)timer=setInterval(()=>draw(active+1),6200)}function reset(n){draw(n);start()}function togglePause(){paused=!paused;pause.textContent=paused?"Play":"Pause";pause.setAttribute("aria-label",paused?"Play carousel":"Pause carousel");start()}stage.querySelector("[data-star-prev]").addEventListener("click",()=>reset(active-1));stage.querySelector("[data-star-next]").addEventListener("click",()=>reset(active+1));dots.forEach((d,i)=>d.addEventListener("click",()=>reset(i)));pause.addEventListener("click",togglePause);stage.addEventListener("mouseenter",()=>{if(!stage.classList.contains("ed-stage"))stop()});stage.addEventListener("mouseleave",start);stage.addEventListener("focusin",stop);stage.addEventListener("focusout",e=>{if(!stage.contains(e.relatedTarget))start()});stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();reset(active+(e.key==="ArrowLeft"?-1:1))}});document.addEventListener("visibilitychange",start);if(paused){pause.textContent="Play";pause.setAttribute("aria-label","Play carousel")}start()}

/* Keep a single, discreet media disclosure instead of repeating visible
   captions under every photograph and explainer. Preserve the original
   semantic captions and functional links for screen readers. */
(()=>{
 const captions=[...document.querySelectorAll("main figure figcaption:not(#clinic-film-caption), main .nl-img-note, main video + .nl-microcopy, main .star-video-embed + .nl-microcopy, main .ed-disclaimer")];
 const text=captions.map(node=>node.textContent.trim()).join(" ");
 const hasIllustrations=/illustrat|editorial|not a patient|not patient footage/i.test(text);
 const hasManufacturer=/catalogue|manufacturer/i.test(text);
 const footer=document.querySelector(".nl-footer > .nl-wrap");
 if(!footer||(!hasIllustrations&&!hasManufacturer)||footer.querySelector(".media-information"))return;
 const details=document.createElement("details");details.className="media-information";
 const summary=document.createElement("summary");summary.textContent="Media information";
 const note=document.createElement("p");
 note.textContent=[hasIllustrations?"Editorial images and animations are illustrative, not clinic patient results.":"",hasManufacturer?"Some equipment images and videos are manufacturer reference material.":""].filter(Boolean).join(" ");
 details.append(summary,note);footer.append(details);
})()

;document.addEventListener("click",function(event){
 const link=event.target.closest("a[data-nl-video][data-nl-provider]");
 if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 const id=link.dataset.nlVideo,provider=link.dataset.nlProvider;
 const player=link.closest(".nl-authentic-player");if(!player)return;
 let src;if(provider==="youtube"&&/^[A-Za-z0-9_-]{11}$/.test(id))src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&playsinline=1&rel=0";
 else if(provider==="vimeo"&&/^\d+$/.test(id))src="https://player.vimeo.com/video/"+id+"?autoplay=1&dnt=1";
 else return;
 const frame=document.createElement("iframe");frame.src=src;
 frame.title=link.getAttribute("aria-label").replace(/^Play /,"");frame.allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";frame.setAttribute("tabindex","0");
 event.preventDefault();player.replaceChildren(frame);frame.focus();
});

/* Mark the current primary navigation page and close the mobile menu on selection. */
(()=>{const nav=document.querySelector(".clean-header .nl-nav"),menu=document.querySelector(".clean-header .nl-menu-toggle");if(!nav||!menu)return;const path=location.pathname;for(const a of nav.querySelectorAll("a")){const target=new URL(a.href).pathname;if(path===target||target==="/doctors/"&&path.startsWith(target)||target==="/treatments-directory/"&&/^(\/procedures\/|\/concerns\/|\/technology\/|\/skin-hair\/|\/facial-aesthetics\/|\/plastic-surgery\/|\/body-sculpting\/|\/intimate-health\/)/.test(path))a.setAttribute("aria-current","page");a.addEventListener("click",()=>{nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false")})}document.addEventListener("click",e=>{if(e.target instanceof Element&&!e.target.closest(".clean-header")){nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false")}})})();
