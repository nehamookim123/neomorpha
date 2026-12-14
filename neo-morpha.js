"use strict";
const CLINIC_PHONE = "918292682859";
const menu = document.getElementById("menu"), nav = document.getElementById("nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded","false");
  menu.setAttribute("aria-label","Open navigation");
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open"); menu.setAttribute("aria-expanded","false"); menu.setAttribute("aria-label","Open navigation"); menu.focus();
  }
});
const sections = Array.from(document.querySelectorAll("main section[id]")).filter(s => s.id !== "privacy");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      nav.querySelectorAll("a").forEach(a => {
        if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current","page");
        else a.removeAttribute("aria-current");
      });
    }
  }, {rootMargin:"-20% 0px -55% 0px"});
  sections.forEach(s => observer.observe(s));
}
let filter="all";
const buttons=[...document.querySelectorAll("[data-filter]")],cards=[...document.querySelectorAll(".service-card, .procedure-card")], search=document.getElementById("service-search");
function applyFilter() {
  const term=search.value.trim().toLowerCase().replace(/[–—-]/g," ");
  let visible=0;
  cards.forEach(card=>{
    const matches=(filter==="all" || card.dataset.category.split(" ").includes(filter)) && (card.textContent.toLowerCase()+" "+card.dataset.keywords).replace(/[–—-]/g," ").includes(term);
    card.hidden=!matches; if(matches) visible++;
  });
  const specific=document.getElementById("specific-treatments");
  const groupList=Array.from(specific.querySelectorAll("[data-procedure-group]"));
  groupList.forEach(group=>group.hidden=!group.querySelector(".procedure-card:not([hidden])"));
  specific.hidden=groupList.every(group=>group.hidden);
  const overview=document.getElementById("service-grid");
  overview.hidden=!overview.querySelector(".service-card:not([hidden])");
  document.getElementById("empty-services").hidden=visible!==0;
}
buttons.forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;buttons.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));applyFilter()}));
search.addEventListener("input",applyFilter);
const service=document.getElementById("service"), doctor=document.getElementById("doctor"), date=document.getElementById("date"), time=document.getElementById("time");
const CONSULTATION_MINUTES=30;
const CONSULTATION_HOURS={
  "Dr. Neha Mookim":[[9*60,10*60],[16*60,20*60]],
  "Dr. Anubhav Jain":[[18*60,20*60]]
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
  if(service.value==="Orthopaedics & sports medicine") doctor.value="Dr. Anubhav Jain";
  else if(service.value && service.value!=="General consultation") doctor.value="Dr. Neha Mookim";
  else if(service.value==="General consultation") doctor.value="No preference";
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
bookingForm.addEventListener("submit",e=>{
  e.preventDefault();
  const data=new FormData(bookingForm), mobile=String(data.get("patient-phone")).trim(), name=String(data.get("name")).trim(), phoneDigits=mobile.replace(/\D/g,"");
  if(phoneDigits.length<10||phoneDigits.length>15){document.getElementById("patient-phone").setCustomValidity("Please enter a valid mobile number.");document.getElementById("patient-phone").reportValidity();return}
  if(name.length<2){document.getElementById("patient-name").setCustomValidity("Please enter your full name.");document.getElementById("patient-name").reportValidity();return}
  if(date.value<indianDate() || date.value>indianDate(90)){date.setCustomValidity("Choose a date within the next 90 days.");date.reportValidity();return}
  const validTimes=preferredSlots(doctor.value,date.value).map(minute=>formatTime(minute)+" – "+formatTime(minute+CONSULTATION_MINUTES));
  if(!validTimes.includes(time.value)){refreshSlots();const result=document.getElementById("form-result");result.hidden=false;result.textContent="Please choose an available preferred time on your selected date. Reception confirms the final appointment.";return}
  const formattedDate=new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(date.value+"T12:00:00+05:30"));
  const message=["Hello Clinique Neo Morpha, I would like to request a consultation.","Name: "+name,"Mobile: "+mobile,"Service: "+service.value,"Doctor: "+doctor.value,"Preferred date: "+formattedDate,"Preferred time: "+time.value,"Please confirm availability and appointment details. Thank you."].join("\n");
  const result=document.getElementById("form-result");result.hidden=false;result.textContent="WhatsApp will open with your request. Please send the message and wait for the clinic to confirm your appointment.";
  window.open("https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
});
["patient-phone","patient-name","date"].forEach(id=>document.getElementById(id).addEventListener("input",e=>e.target.setCustomValidity("")));
document.querySelectorAll("[data-product]").forEach(button=>button.addEventListener("click",()=>{
  const message="Hello Clinique Neo Morpha, I would like to enquire about "+button.dataset.product+". Could you please confirm suitable products, availability and pricing?";
  window.open("https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
}));

// Manufacturer imagery degrades to a text-only panel if an external source is unavailable.
document.querySelectorAll(".equipment-figure img").forEach(img=>{const loaded=()=>{if(img.naturalWidth>0)img.dataset.loaded="true";};img.addEventListener("load",loaded);img.addEventListener("error",()=>img.remove());if(img.complete){if(img.naturalWidth>0)loaded();else img.remove();}});
