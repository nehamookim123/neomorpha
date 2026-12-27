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
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});
function adsConsent(on){const v=on?"granted":"denied";gtag("consent","update",{ad_storage:v,ad_user_data:v,ad_personalization:"denied",analytics_storage:v})}
if(consented())adsConsent(true);
(()=>{const sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+ADS_ID;document.head.appendChild(sc);gtag("js",new Date());gtag("config",ADS_ID)})();
/* Meta Pixel: loads with consent revoked; cookies and events only after the visitor allows. No personal or medical details are sent. */
const META_PIXEL="1449614477378872";
(()=>{if(window.fbq)return;const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];const sc=document.createElement("script");sc.async=true;sc.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(sc)})();
fbq("consent",consented()?"grant":"revoke");fbq("init",META_PIXEL);fbq("track","PageView");
function metaConsent(on){try{fbq("consent",on?"grant":"revoke");if(on)fbq("track","PageView")}catch{}}
function conversion(kind){try{gtag("event","conversion",{send_to:CONV[kind]})}catch{}try{fbq("track",kind==="appointment"?"Lead":"Contact")}catch{}}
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
 conversion("appointment");return r;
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
const megaContents=["<a class=\"nl-menu-title\" href=\"/facial-aesthetics/\">Explore Facial Aesthetics →</a><div class=\"nl-menu-group\"><a href=\"/procedures/dermal-fillers/\">Dermal Fillers</a><a href=\"/procedures/lip-enhancement/\">Lip enhancement</a><a href=\"/procedures/cheek-enhancement/\">Cheek enhancement</a><a href=\"/procedures/chin-enhancement/\">Chin enhancement</a><a href=\"/procedures/jawline-contouring/\">Jawline contouring</a><a href=\"/procedures/facial-volume-restoration/\">Facial volume restoration</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/wrinkle-relaxation/\">Anti-Wrinkle Injections</a><a href=\"/procedures/forehead-lines/\">Forehead lines</a><a href=\"/procedures/frown-lines/\">Frown lines</a><a href=\"/procedures/crows-feet/\">Crow’s feet</a><a href=\"/procedures/masseter-treatment/\">Masseter treatment</a><a href=\"/procedures/wrinkle-relaxation/\">Selected facial rejuvenation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/threads/\">Threads</a><a href=\"/procedures/aptos-threads/\">APTOS® threads</a><a href=\"/procedures/thread-lift/\">Thread lift</a><a href=\"/procedures/facial-lifting/\">Facial lifting</a><a href=\"/procedures/jawline-definition/\">Jawline definition</a><a href=\"/procedures/collagen-stimulating-threads/\">Collagen-stimulating threads</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/skin-boosters-biostimulators/\">Skin Boosters &amp; Biostimulators</a><a href=\"/procedures/teoxane-babyglow/\">TEOXANE babyGLOW™</a><a href=\"/procedures/skin-boosters/\">Skin boosters</a><a href=\"/procedures/polynucleotides-pdrn/\">Polynucleotides &amp; PDRN</a><a href=\"/procedures/sculptra-plla/\">Sculptra &amp; PLLA biostimulators</a><a href=\"/procedures/calcium-hydroxyapatite/\">Calcium hydroxyapatite biostimulators</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/permanent-makeup/\">Permanent Makeup (PMU/SPMU)</a><a href=\"/procedures/microblading/\">Eyebrow microblading</a><a href=\"/procedures/lip-blush/\">Permanent lip blush</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/skin-rejuvenation/\">Skin Rejuvenation</a><a href=\"/procedures/chemical-peels/\">Chemical peels</a><a href=\"/procedures/microneedling/\">Microneedling</a><a href=\"/procedures/hydra-facial/\">Hydra Facial</a><a href=\"/procedures/skin-rejuvenation-protocols/\">Skin rejuvenation protocols</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/prp/\">Platelet-Rich Plasma (PRP)</a><a href=\"/procedures/facial-prp/\">Facial PRP</a><a href=\"/procedures/prp-skin-rejuvenation/\">PRP for skin rejuvenation</a><a href=\"/procedures/prp-scars/\">PRP and selected scar treatments</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hair-restoration/\">Hair Restoration</a><a href=\"/procedures/hair-fillers/\">Hair fillers</a><a href=\"/procedures/prp-hair/\">PRP for hair</a><a href=\"/procedures/gfc/\">Growth Factor Concentrate (GFC)</a><a href=\"/procedures/hair-transplantation/\">Hair transplantation</a></div>","<a class=\"nl-menu-title\" href=\"/skin-hair/\">Explore Skin &amp; Hair →</a><div class=\"nl-menu-group\"><a href=\"/procedures/skin-rejuvenation/\">Skin Rejuvenation</a><a href=\"/procedures/chemical-peels/\">Chemical peels</a><a href=\"/procedures/microneedling/\">Microneedling</a><a href=\"/procedures/hydra-facial/\">Hydra Facial</a><a href=\"/procedures/skin-rejuvenation-protocols/\">Skin rejuvenation protocols</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hair-restoration/\">Hair Restoration</a><a href=\"/procedures/hair-fillers/\">Hair fillers</a><a href=\"/procedures/prp-hair/\">PRP for hair</a><a href=\"/procedures/gfc/\">Growth Factor Concentrate (GFC)</a><a href=\"/procedures/hair-transplantation/\">Hair transplantation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/q-switch-laser/\">Q-Switch laser</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/fractional-co2/\">Fractional CO₂ resurfacing</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/laser-hair-reduction/\">Laser hair reduction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hifu/\">HIFU skin tightening</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/intralesional-steroid/\">Intralesional corticosteroid treatment</a></div>","<a class=\"nl-menu-title\" href=\"/plastic-surgery/\">Explore Plastic Surgery →</a><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#face\">Face</a><a href=\"/procedures/rhinoplasty/\">Rhinoplasty</a><a href=\"/procedures/facelift/\">Facelift</a><a href=\"/procedures/blepharoplasty/\">Blepharoplasty</a><a href=\"/procedures/facial-fat-grafting/\">Facial fat grafting</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#breast\">Breast</a><a href=\"/procedures/breast-reduction/\">Breast reduction</a><a href=\"/procedures/breast-augmentation/\">Breast augmentation</a><a href=\"/procedures/breast-lift/\">Breast lift</a><a href=\"/procedures/gynaecomastia/\">Gynaecomastia surgery</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#body\">Body</a><a href=\"/procedures/liposuction/\">Liposuction</a><a href=\"/procedures/tummy-tuck/\">Tummy tuck (abdominoplasty)</a><a href=\"/procedures/body-contouring-surgery/\">Body contouring surgery</a><a href=\"/procedures/arm-lift/\">Arm lift</a><a href=\"/procedures/thigh-lift/\">Thigh lift</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#reconstructive\">Reconstructive surgery</a><a href=\"/procedures/scar-revision/\">Scar revision</a><a href=\"/procedures/burn-reconstruction/\">Burns &amp; post-burn reconstruction</a><a href=\"/procedures/hand-surgery/\">Hand surgery</a><a href=\"/procedures/microsurgery/\">Microsurgery</a><a href=\"/procedures/reconstructive-procedures/\">Reconstructive procedures</a></div>","<a class=\"nl-menu-title\" href=\"/body-sculpting/\">Explore Body Sculpting &amp; Weight Management →</a><div class=\"nl-menu-group\"><a href=\"/procedures/weight-management/\">Medical weight management</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/jordi-shape/\">Jordi Shape body sculpting</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/jordi-facial/\">Jordi Shape facial contouring</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/ems/\">EMS or electromagnetic stimulation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/body-hifu/\">Body HIFU</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/liposuction/\">Liposuction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/vaser-liposuction/\">VASER-assisted liposuction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/tummy-tuck/\">Tummy tuck (abdominoplasty)</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/endolift/\">Endolift consultation</a></div>","<a class=\"nl-menu-title\" href=\"/concerns/\">Explore by Concern →</a><div class=\"nl-menu-group\"><a href=\"/concerns/#plastic-surgery\">Plastic Surgery</a><a href=\"/concerns/pigmentation/\">Pigmentation &amp; uneven skin tone</a><a href=\"/concerns/anti-ageing/\">Anti-ageing &amp; facial rejuvenation</a><a href=\"/concerns/acne-scars/\">Acne scars</a><a href=\"/concerns/other-scars/\">Surgical, traumatic &amp; burn scars</a><a href=\"/concerns/facial-fullness/\">Facial fullness &amp; contouring</a><a href=\"/concerns/body-fat/\">Body fat &amp; contouring</a><a href=\"/concerns/hair-loss/\">Hair loss &amp; thinning</a><a href=\"/concerns/unwanted-hair/\">Unwanted facial &amp; body hair</a><a href=\"/concerns/enlarged-breasts/\">Enlarged breasts</a><a href=\"/concerns/breast-volume/\">Loss of breast volume</a><a href=\"/concerns/male-breast/\">Gynaecomastia</a><a href=\"/concerns/loose-abdominal-skin/\">Loose abdominal skin</a><a href=\"/concerns/intimate-concerns/\">Intimate health concerns</a></div>","<a class=\"nl-menu-title\" href=\"/intimate-health/\">Explore Intimate Health →</a><div class=\"nl-menu-group\"><a href=\"/procedures/vaginal-tightening/\">Vaginal tightening consultation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/intimate-reconstruction/\">Intimate aesthetic &amp; reconstructive consultation</a></div>","<a class=\"nl-menu-title\" href=\"/technology/\">Explore Know Your Lasers →</a><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-co2-fractional-ultra/\">TESORO CO₂ Fractional Ultra</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-hifu-advanced/\">TESORO HIFU Advanced</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-q-switch/\">TESORO Q-Switch</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-laser-hair-removal/\">TESORO Laser Hair Removal</a></div><div class=\"nl-menu-group\"><a href=\"/technology/hydra-facial/\">Hydra Facial</a></div><div class=\"nl-menu-group\"><a href=\"/technology/jordi-shape/\">Jordi Shape Body Sculpt</a></div>"];
document.querySelectorAll(".nl-menu").forEach((m,i)=>{m.innerHTML=megaContents[i]||m.innerHTML});
"use strict";const CLINIC_PHONE="918292682859";const nav=document.querySelector(".nl-nav"),toggle=document.querySelector(".nl-menu-toggle"),menus=[...document.querySelectorAll("[data-mega]")];toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open))});menus.forEach(m=>{m.addEventListener("toggle",()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)});m.addEventListener("mouseenter",()=>{if(matchMedia("(hover:hover) and (min-width:851px)").matches)m.open=true});m.addEventListener("mouseleave",()=>{if(matchMedia("(hover:hover) and (min-width:851px)").matches)m.open=false})});document.addEventListener("keydown",e=>{if(e.key==="Escape"){menus.forEach(x=>x.open=false);nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false")}});document.addEventListener("click",e=>{if(!e.target.closest(".nl-header"))menus.forEach(x=>x.open=false)});document.querySelectorAll('[role="tablist"]').forEach(bar=>{const tabs=[...bar.querySelectorAll('[role="tab"]')];const select=tab=>{tabs.forEach(t=>{const active=t===tab;t.setAttribute("aria-selected",String(active));t.tabIndex=active?0:-1;document.getElementById(t.getAttribute("aria-controls")).hidden=!active})};tabs.forEach((t,i)=>{t.addEventListener("click",()=>select(t));t.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?tabs.length-1:(i+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;select(tabs[n]);tabs[n].focus()}})});select(tabs[0])});document.querySelectorAll("[data-print]").forEach(b=>b.addEventListener("click",()=>window.print()));const search=document.querySelector("#directory-search");if(search){const cards=[...document.querySelectorAll("[data-search-item]")];const filter=()=>{let count=0;const term=search.value.trim().toLowerCase();cards.forEach(x=>{x.hidden=!x.textContent.toLowerCase().includes(term);if(!x.hidden)count++});document.querySelector("#directory-count").textContent=count+" results"};search.addEventListener("input",filter);filter()}if(document.getElementById("booking-form")){const service=document.getElementById("service"), doctor=document.getElementById("doctor"), date=document.getElementById("date"), time=document.getElementById("time");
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
  time.replaceChildren(new Option(!doctor.value||!date.value?"Select a doctor and date":slots.length?"Select a time":"No remaining slots; choose another date",""));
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

const initial=new URLSearchParams(location.search).get("service");if(initial&&[...service.options].some(o=>o.value===initial)){service.value=initial;setDoctor();}}
document.querySelectorAll("[data-product]").forEach(button=>button.addEventListener("click",()=>{
  const message="Hello Clinique Neo Morpha, I would like to enquire about "+button.dataset.product+". Could you please confirm suitable products, availability and pricing?";
  window.open("https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
}));

// Manufacturer imagery degrades to a text-only panel if an external source is unavailable.
document.querySelectorAll(".equipment-figure img").forEach(img=>{const loaded=()=>{if(img.naturalWidth>0)img.dataset.loaded="true";};img.addEventListener("load",loaded);img.addEventListener("error",()=>img.remove());if(img.complete){if(img.naturalWidth>0)loaded();else img.remove();}});

const stage=document.querySelector(".star-stage");if(stage){const slides=[...stage.querySelectorAll("[data-slide]")], dots=[...stage.querySelectorAll("[data-star-dot]")], pause=stage.querySelector("[data-star-pause]");let active=0,timer=null,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;function draw(n){active=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.hidden=i!==active;s.classList.toggle("active",i===active)});dots.forEach((d,i)=>d.setAttribute("aria-current",String(i===active)))}function stop(){if(timer)clearInterval(timer);timer=null}function start(){stop();if(!paused&&!document.hidden)timer=setInterval(()=>draw(active+1),6200)}function reset(n){draw(n);start()}function togglePause(){paused=!paused;pause.textContent=paused?"Play":"Pause";pause.setAttribute("aria-label",paused?"Play carousel":"Pause carousel");start()}stage.querySelector("[data-star-prev]").addEventListener("click",()=>reset(active-1));stage.querySelector("[data-star-next]").addEventListener("click",()=>reset(active+1));dots.forEach((d,i)=>d.addEventListener("click",()=>reset(i)));pause.addEventListener("click",togglePause);stage.addEventListener("mouseenter",()=>{if(!stage.classList.contains("ed-stage"))stop()});stage.addEventListener("mouseleave",start);stage.addEventListener("focusin",stop);stage.addEventListener("focusout",e=>{if(!stage.contains(e.relatedTarget))start()});stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();reset(active+(e.key==="ArrowLeft"?-1:1))}});document.addEventListener("visibilitychange",start);if(paused){pause.textContent="Play";pause.setAttribute("aria-label","Play carousel")}start()}

/* Put the doctors directory before Facial Aesthetics in the shared main navigation. */
document.querySelectorAll(".nl-secondary a[href='/doctors/'],.nl-mobile-secondary a[href='/doctors/']").forEach(link=>link.remove());
document.querySelectorAll(".nl-nav > .nl-wrap").forEach(group=>{let link=group.querySelector(".nl-nav-doctors");if(!link){link=document.createElement("a");link.className="nl-nav-doctors";link.href="/doctors/";link.textContent="Know Your Doctors";}group.prepend(link);if(location.pathname.startsWith("/doctors/"))link.setAttribute("aria-current","page")});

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


/* Patient-initiated contact: direct official clinic number, no extra trackers. */
(()=>{
  if(!document.querySelector(".nl-header")||document.querySelector(".neo-direct-contact,.mobile-bar,.wa-float"))return;
  const phone="tel:+918292682859";
  const whatsapp="https://wa.me/918292682859?text="+encodeURIComponent("Hello Clinique Neo Morpha, I would like to speak with Dr. Neha Mookim or request a consultation.");
  const path=location.pathname.toLowerCase();
  const services=[
    [/^\/(hair-fall-consultation)\//,"Hair restoration"],
    [/^\/concerns\/hair-loss\//,"Hair restoration"],
    [/^\/procedures\/(prp-hair|gfc|hair-fillers|hair-restoration)\//,"Hair restoration"],
    [/^\/procedures\/(thread-lift|aptos-threads|threads)\//,"Thread lifts"],
    [/^\/procedures\/(dermal-fillers|lip-enhancement|cheek-enhancement|jawline-contouring)\//,"Dermal fillers"],
    [/^\/procedures\/(wrinkle-relaxation|forehead-lines|frown-lines|crows-feet)\//,"Anti-wrinkle injections"],
    [/^\/(body-sculpting|concerns\/body-fat|procedures\/(jordi-shape|body-hifu|ems))\//,"Body contouring"],
    [/^\/(concerns\/(acne-scars|other-scars)|procedures\/(fractional-co2|keloid-treatment|q-switch-laser|carbon-peel))\//,"Laser & skin"],
    [/^\/facial-aesthetics\//,"Facial aesthetics"]
  ];
  const selected=services.find(([pattern])=>pattern.test(path))?.[1];
  const booking="/appointments/"+(selected?"?service="+encodeURIComponent(selected):"");
  const bar=document.createElement("nav");
  bar.className="neo-direct-contact";
  bar.setAttribute("aria-label","Contact Clinique Neo Morpha");
  const destinations=[["Call",phone,"Call the clinic"],["WhatsApp",whatsapp,"Message the clinic on WhatsApp"],["Book visit",booking,"Request a clinic appointment"]];
  for(const [label,url,accessible] of destinations){
    const a=document.createElement("a");a.href=url;a.textContent=label;a.setAttribute("aria-label",accessible);bar.append(a);
  }
  const style=document.createElement("style");
  style.textContent=`
.neo-direct-contact{display:none}
@media(max-width:850px){
  .neo-direct-contact{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:8px;position:fixed;bottom:0;left:0;right:0;z-index:31;padding:8px 10px max(8px,env(safe-area-inset-bottom));background:#fffaf6;border-top:1px solid #d8bdaf;box-shadow:0 -4px 16px #47223514}
  .neo-direct-contact a{display:grid;place-items:center;min-height:44px;padding:5px;color:#632b3c;border:1px solid #895568;border-radius:4px;font:600 14px/1.2 system-ui,sans-serif;text-decoration:none;text-align:center}
  .neo-direct-contact a:nth-child(2){background:#632b3c;color:#fff}
  body.neo-contact-enabled{padding-bottom:calc(66px + env(safe-area-inset-bottom))}
  body.neo-contact-enabled #neo-analytics-choice{bottom:calc(80px + env(safe-area-inset-bottom))}
  .neo-direct-contact a:focus-visible{outline:3px solid #b17b44;outline-offset:2px}
  body.neo-contact-enabled:has(input:focus,textarea:focus,select:focus) .neo-direct-contact{visibility:hidden}
}
@media print{.neo-direct-contact{display:none!important}}
`;
  document.head.append(style);document.body.append(bar);document.body.classList.add("neo-contact-enabled");
  const top=document.querySelector(".top-hours")?.parentElement;
  if(top&&!top.querySelector('[href^="https://wa.me/"]')){
    const link=document.createElement("a");link.href=whatsapp;link.textContent="WhatsApp";top.append(link);
  }
})();
