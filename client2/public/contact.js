(() => {
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function phone(value){
const display=String(value??'').trim().replace(/\s+/g,' '),digits=display.replace(/\D/g,'');
if(!/^\+?[0-9 ()-]+$/.test(display)||digits.length<7||digits.length>15)return null;
return {display,href:'tel:'+(display.startsWith('+')?'+':'')+digits};
}
const valid=value=>!String(value??'').trim()||!!phone(value);
function markup(value){const contact=phone(value);if(!contact)return '';return `<div class="contact-phone"><span class="contact-phone-icon"><i data-lucide="phone"></i></span><div><span>Telefon opiekuna</span><a href="${escape(contact.href)}" aria-label="Zadzwoń: ${escape(contact.display)}">${escape(contact.display)}</a></div></div>`;}
window.RafRafContact={phone,valid,markup};
})();
