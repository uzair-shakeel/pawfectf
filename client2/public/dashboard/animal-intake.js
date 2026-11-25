(() => {
const C=window.RafRafIntakeCore;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<i data-lucide="${name}"></i>`;
const icons=()=>window.lucide?.createIcons({attrs:{'aria-hidden':'true'}});
const safeImage=value=>typeof value==='string'&&(/^https?:\/\//.test(value)||/^\/api\/uploads\/[a-f0-9-]{36}$/.test(value)||/^(?:\/)?assets\/[\w.-]+$/.test(value)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value))?value:'';
const species=Object.entries(C.speciesNames);
const loadScript=src=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('script'));};document.head.append(script);});
let modelPromise;
async function vision(){
if(!modelPromise)modelPromise=(async()=>{
if(!window.tf)await loadScript('/assets/vision/tf.min.js');
await window.tf.ready();
const [model,response]=await Promise.all([window.tf.loadLayersModel('/assets/vision/model.json'),fetch('/assets/vision/pet-labels.json')]);
if(!response.ok)throw new Error('labels');
return {model,labels:await response.json()};
})().catch(error=>{modelPromise=null;throw error;});
return modelPromise;
}
function withTimeout(promise,ms){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('timeout')),ms);promise.then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});}
function decodeImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});}
async function compressPhoto(file){
if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Wybierz zdjęcie JPG, PNG lub WebP.');
if(file.size>10*1024*1024)throw new Error('Zdjęcie może mieć maksymalnie 10 MB.');
const url=URL.createObjectURL(file);
try{
const image=await decodeImage(url),ratio=Math.min(1,1400/Math.max(image.width,image.height));
const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));
const context=canvas.getContext('2d');context.fillStyle='#ffffff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);
let result=canvas.toDataURL('image/jpeg',.84);
if(result.length>750000)result=canvas.toDataURL('image/jpeg',.64);
if(result.length>1100000)throw new Error('To zdjęcie jest zbyt duże. Wybierz mniejszy plik.');
return result;
}finally{URL.revokeObjectURL(url);}
}
function optionMarkup(options,value){return options.map(([id,text])=>`<button type="button" role="option" aria-selected="${id===value}" data-value="${esc(id)}" tabindex="-1">${esc(text)}${icon('check')}</button>`).join('');}
function customSelect(name,label,options,value,extra='',searchable=false,disabled=false){
const current=options.find(x=>x[0]===value);
return `<div class="intake-field ${extra}" data-field="${name}"><label id="${name}-label" for="${name}-trigger">${label}</label><div class="intake-select"><input type="hidden" id="${name}" name="${name}" value="${esc(value)}"><button type="button" class="intake-select-trigger" id="${name}-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${name}-label ${name}-value" aria-controls="${name}-options" ${disabled?'disabled':''}><span id="${name}-value">${esc(current?.[1]||'Wybierz')}</span>${icon('chevron-down')}</button><div class="intake-select-menu" hidden>${searchable?`<div class="intake-select-search">${icon('search')}<input type="search" autocomplete="off" placeholder="Szukaj rasy lub typu" aria-label="Szukaj rasy lub typu" aria-controls="${name}-options"></div>`:''}<div class="intake-options" id="${name}-options" role="listbox" aria-labelledby="${name}-label">${optionMarkup(options,value)}</div><p class="intake-select-empty" hidden>Brak wyników</p></div></div><span class="intake-field-error" id="${name}-error" hidden></span>${name==='intake-breed'?'<p class="intake-auto-status" id="intake-breed-status" role="status" aria-live="polite"></p>':''}</div>`;
}
let disposePrevious=()=>{};
function mount({root,profile={},editing,save,onSaved}){
disposePrevious();
const q=selector=>root.querySelector(selector);
const controller=new AbortController(),signal=controller.signal;
const initialImages=(Array.isArray(editing?.images)?editing.images:editing?.photo?[editing.photo]:[]).filter(safeImage);
let data={...C.initialData(profile,editing),images:initialImages};
let {years:ageYears,months:ageMonths}=C.splitAge(data.age);
let customLocation=data.locationSource!=='profile'||!data.city;
let phase='edit',errors={},busy=false,recognitionState='idle',recognitionText='',suggestion=null,recognitionToken=0;
const autoFields=new Set((Array.isArray(editing?.autoDetected)?editing.autoDetected:[]).filter(key=>['species','breed'].includes(key)));
const dirty=new Set(editing?['species','breed'].filter(key=>data[key]&&!autoFields.has(key)):[]);
let speech=null,listening=false,starting=false,speechError=false,speechTimer,noticeTimer;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(target,type,fn){target?.addEventListener(type,fn,{signal});}
function notice(text){const el=q('#intake-notice');if(!el)return;el.textContent=text;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,6500);}
function collect(){
if(phase!=='edit')return;
for(const name of ['name','species','breed','sex','city','description']){const el=q('#intake-'+name);if(el)data[name]=el.value.trim();}
ageYears=q('#intake-age-years')?.value??ageYears;ageMonths=q('#intake-age-months')?.value??ageMonths;
data.age=C.ageFromParts(ageYears,ageMonths);data.autoDetected=[...autoFields];
}
function field(name,label,placeholder='',required=false){return `<div class="intake-field" data-field="intake-${name}"><label for="intake-${name}">${label}${required?' <span aria-hidden="true">*</span>':''}</label><input id="intake-${name}" name="${name}" value="${esc(data[name])}" placeholder="${placeholder}" type="${name==='phone'?'tel':'text'}" ${name==='phone'?'autocomplete="tel" inputmode="tel"':''} maxlength="${name==='phone'?30:name==='name'?60:80}" aria-describedby="intake-${name}-error" ${required?'required':''}><span class="intake-field-error" id="intake-${name}-error" hidden></span></div>`;}
function render(){
root.classList.add('quick-intake');
root.innerHTML=`<div class="page-heading intake-heading"><div><h1>${editing?'Edytuj ogłoszenie':'Dodaj zwierzaka'}</h1><p>Dodaj zdjęcia, uzupełnij dane i opis.</p></div><a class="quiet-btn" href="/dashboard/listings/">${icon('arrow-left')}Moje ogłoszenia</a></div>
<div class="intake-progress" aria-label="Przygotowanie ogłoszenia"><span class="${data.images.length>=3?'done':'current'}">${icon(data.images.length>=3?'check':'camera')}<span>Zdjęcia</span></span><i></i><span class="${phase==='preview'?'done':data.images.length>=3?'current':''}">${icon(phase==='preview'?'check':'sliders-horizontal')}<span>Szczegóły i opis</span></span><i></i><span class="${phase==='preview'?'current':''}">${icon('eye')}<span>Podgląd</span></span></div>
<div class="intake-layout"><aside class="intake-photo-column"><section class="panel intake-photo-panel"><div class="intake-section-title"><div><h2>Zdjęcia</h2></div><span class="intake-count" id="intake-photo-count">${data.images.length}</span></div><p class="intake-photo-auto-note">${icon('sparkles')}Dodaj zdjęcie — rozpoznamy gatunek oraz rasę lub typ zwierzaka.</p><div id="intake-photo-area"></div><div class="intake-recognition" id="intake-recognition" role="status" aria-live="polite"></div></section></aside>
<div class="intake-details-column">${phase==='preview'?previewMarkup():editMarkup()}</div></div><p class="intake-notice" id="intake-notice" role="status" hidden></p>`;
renderPhotos();renderRecognition();icons();
if(phase==='edit')bindForm();else bindPreview();
}
function breedChoices(){return [['',data.species?'Wybierz rasę lub typ':'Najpierw wybierz gatunek'],...C.breedOptions(data.species,data.breed).map(name=>[name,name])];}
function numberChoices(max){return [['','Wybierz'],...Array.from({length:max+1},(_,i)=>[String(i),String(i)])];}
function locationHelp(){
if(data.locationSource==='profile')return 'Domyślnie używamy lokalizacji z Twojego profilu. Możesz ją zmienić dla tego ogłoszenia.';
return profile.city?'Wpisz lokalizację zwierzaka lub użyj lokalizacji z profilu.':'Uzupełnij lokalizację w profilu lub wpisz ją tutaj.';
}
function locationMarkup(){return `<label for="${customLocation?'intake-city':'intake-change-location'}">Lokalizacja zwierzaka <span aria-hidden="true">*</span></label>${customLocation?`<input type="text" id="intake-city" name="city" value="${esc(data.city)}" placeholder="Miejscowość lub adres" autocomplete="address-level2" maxlength="160" required aria-describedby="intake-city-error intake-location-help">${profile.city?`<button type="button" class="quiet-btn intake-use-profile" id="intake-use-profile">${icon('map-pin')}Użyj lokalizacji z profilu</button>`:''}`:`<input type="hidden" id="intake-city" name="city" value="${esc(data.city)}"><div class="intake-location-summary">${icon('map-pin')}<div><strong>${esc(data.city)}</strong><span>Lokalizacja z Twojego profilu</span></div><button type="button" class="quiet-btn" id="intake-change-location" aria-label="Zmień lokalizację zwierzaka">${icon('pencil')}Zmień</button></div>`}<span class="intake-field-error" id="intake-city-error" hidden></span><p class="intake-auto-status" id="intake-location-help" role="status" aria-live="polite">${esc(locationHelp())}</p>`;}
function renderLocation(){const box=q('#intake-location');if(!box)return;box.innerHTML=locationMarkup();bindLocation();icons();}
function bindLocation(){
q('#intake-change-location')?.addEventListener('click',()=>{collect();data.locationSource='manual';customLocation=true;renderLocation();q('#intake-city').focus();});
q('#intake-use-profile')?.addEventListener('click',()=>{collect();data.city=profile.city;data.locationSource='profile';customLocation=false;clearError('city');renderLocation();q('#intake-change-location').focus();});
}
function editMarkup(){return `<form id="quick-animal-form" novalidate><section class="panel intake-details-panel"><div class="intake-section-title"><div><h2>Szczegóły zwierzaka</h2></div>${icon('paw-print')}</div><div class="intake-suggestion" id="intake-suggestion" hidden></div><div class="intake-field-grid">${customSelect('intake-species','Gatunek *',[['','Wybierz gatunek'],...species],data.species)}${customSelect('intake-breed','Rasa lub typ',breedChoices(),data.breed,'',true,!data.species)}${field('name','Imię · opcjonalnie','Jak ma na imię?')}${customSelect('intake-sex','Płeć *',[['','Wybierz płeć'],['Samica','Samica'],['Samiec','Samiec']],data.sex)}<fieldset class="intake-age-field" data-field="intake-age"><legend>Wiek</legend><div class="intake-age-parts">${customSelect('intake-age-years','Lata',numberChoices(50),ageYears)}${customSelect('intake-age-months','Miesiące',numberChoices(ageYears==='50'?0:11),ageMonths)}</div><span class="intake-field-error" id="intake-age-error" hidden></span></fieldset><div class="intake-field intake-location-field" data-field="intake-city" id="intake-location">${locationMarkup()}</div></div></section>
<section class="panel intake-story-panel"><div class="intake-section-title intake-story-heading"><h2>Opis zwierzaka</h2><button type="button" class="intake-mic" id="intake-mic" aria-pressed="false" aria-controls="intake-description" title="Dyktuj po polsku" ${SpeechRecognition?'':'disabled'}>${icon('mic')}<span>Dyktuj opis</span></button></div><p class="intake-voice-status" id="intake-voice-status" role="status" ${SpeechRecognition?'hidden':''}>${SpeechRecognition?'':'Dyktowanie niedostępne. Wpisz opis.'}</p><div class="intake-field" data-field="intake-description"><label class="sr-only" for="intake-description">Opis zwierzaka</label><textarea id="intake-description" required minlength="20" maxlength="3000" rows="6" placeholder="Opisz charakter i potrzeby zwierzaka.">${esc(data.description)}</textarea><p class="intake-interim" id="intake-interim" aria-live="polite" hidden></p><div class="intake-textarea-footer"><span id="intake-char-count">${data.description.length}/3000</span></div><span class="intake-field-error" id="intake-description-error" hidden></span></div></section><div class="intake-actions"><button class="quiet-btn" type="button" id="intake-save-draft">${icon('save')}Zapisz szkic</button><button class="btn btn-primary" type="submit">Podgląd ogłoszenia${icon('arrow-right')}</button></div></form>`;}
function previewMarkup(){return `<section class="panel intake-review-panel"><div class="intake-section-title"><div><h2>Podgląd ogłoszenia</h2></div><button class="quiet-btn" id="intake-edit" type="button">${icon('pencil')}Edytuj</button></div><article class="intake-review"><div class="intake-review-heading"><div><span class="intake-kicker">Do adopcji</span><h3>${esc(data.name||C.speciesNames[data.species]+' do adopcji')}</h3><p>${esc(data.breed||C.speciesNames[data.species])}</p></div>${icon(data.species==='cat'?'cat':'paw-print')}</div><div class="intake-review-facts"><span>${icon('calendar-days')}${C.ageLabel(data.age)}</span><span>${icon('paw-print')}${esc(data.sex)}</span><span>${icon('map-pin')}${esc(data.city)}</span></div><p class="intake-review-description">${esc(data.description)}</p></article><div class="intake-review-notice">${icon('file-check-2')}<p>Po publikacji ogłoszenie będzie widoczne dla wszystkich.</p></div><div class="intake-actions"><button class="quiet-btn" type="button" id="intake-back">${icon('arrow-left')}Wróć do edycji</button><button class="btn btn-primary" type="button" id="intake-save">Opublikuj ogłoszenie${icon('check')}</button></div></section>`;}
function renderPhotos(){
const area=q('#intake-photo-area');if(!area)return;
q('#intake-photo-count').textContent=`${data.images.length}`;
area.innerHTML=`${data.images.length?`<div class="intake-cover"><img src="${esc(safeImage(data.images[0]))}" alt="Główne zdjęcie zwierzaka"><span>Zdjęcie główne</span>${phase==='edit'?`<button type="button" class="intake-photo-remove" data-intake-remove="0" aria-label="Usuń zdjęcie główne" title="Usuń zdjęcie">${icon('x')}</button>`:''}</div><div class="intake-thumbnails">${data.images.slice(1).map((src,index)=>`<div><img src="${esc(safeImage(src))}" alt="Zdjęcie zwierzaka ${index+2}" loading="lazy">${phase==='edit'?`<button type="button" class="intake-photo-remove" data-intake-remove="${index+1}" aria-label="Usuń zdjęcie ${index+2}" title="Usuń zdjęcie">${icon('x')}</button>`:''}</div>`).join('')}</div>`:''}${phase==='edit'?`<div class="intake-dropzone ${data.images.length?'has-photos':''}" id="intake-dropzone"><span class="intake-upload-symbol">${icon('image-plus')}</span>${data.images.length?'':'<h3>Przeciągnij zdjęcia tutaj</h3>'}<button type="button" class="btn btn-primary" id="intake-pick-photos">${icon('plus')}Wybierz zdjęcia</button><small>Minimum 1 zdjęcie · JPG, PNG, WebP · 10 MB/zdjęcie</small><input id="intake-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></div>`:''}<span class="intake-field-error" id="intake-photos-error" ${errors.photos?'':'hidden'}>${esc(errors.photos||'')}</span>`;
q('#intake-pick-photos')?.addEventListener('click',()=>q('#intake-photos').click());
q('#intake-photos')?.addEventListener('change',event=>addPhotos([...event.target.files]));
const drop=q('#intake-dropzone');
if(drop){for(const eventName of ['dragenter','dragover'])drop.addEventListener(eventName,event=>{event.preventDefault();drop.classList.add('is-dragging');});for(const eventName of ['dragleave','drop'])drop.addEventListener(eventName,event=>{event.preventDefault();drop.classList.remove('is-dragging');});drop.addEventListener('drop',event=>addPhotos([...event.dataTransfer.files]));}
area.querySelectorAll('[data-intake-remove]').forEach(button=>button.addEventListener('click',()=>{
collect();const index=Number(button.dataset.intakeRemove);data.images.splice(index,1);
if(index===0){recognitionToken++;recognitionState='idle';suggestion=null;for(const key of ['species','breed'])if(!dirty.has(key)){data[key]='';autoFields.delete(key);}}
renderPhotos();updateProgress();syncSuggestedFields();renderRecognition();if(index===0&&data.images.length)recognize();
}));
icons();
}
async function addPhotos(files){
if(busy||!files.length)return;
collect();busy=true;const button=q('#intake-pick-photos');if(button){button.disabled=true;button.textContent='Przygotowujemy zdjęcia…';}
try{for(const file of files){
try{
const photo=await compressPhoto(file);
if(signal.aborted)return;
const first=!data.images.length;data.images.push(photo);
if(first){renderPhotos();recognize();}
}catch(error){notice(error.message);}
}}
finally{busy=false;if(signal.aborted)return;if(data.images.length>=3)delete errors.photos;renderPhotos();updateProgress();}
}
function updateProgress(){const steps=root.querySelectorAll('.intake-progress>span');if(!steps.length)return;steps[0].className=data.images.length>=3?'done':'current';steps[1].className=data.images.length>=3?'current':'';}
function syncSuggestedFields(){const input=q('#intake-species');if(input)input.value=data.species;updateSelect('intake-species');refreshBreeds();}
function refreshBreeds(){const input=q('#intake-breed'),menu=q('#intake-breed-options');if(!input||!menu)return;input.value=data.breed;menu.innerHTML=optionMarkup(breedChoices(),data.breed);q('#intake-breed-trigger').disabled=!data.species;updateSelect('intake-breed');icons();}
async function recognize(){
if(!data.images.length||phase!=='edit')return;
const token=++recognitionToken,src=data.images[0];recognitionState='loading';recognitionText='Rozpoznajemy zwierzaka…';renderRecognition();
try{
const result=await withTimeout((async()=>{const [{model,labels},image]=await Promise.all([vision(),decodeImage(src)]);const output=window.tf.tidy(()=>{const pixels=window.tf.browser.fromPixels(image);const resized=window.tf.image.resizeBilinear(pixels,[224,224],true);const normalized=resized.toFloat().div(127.5).sub(1).expandDims(0);return model.predict(normalized);});try{const values=await output.data();return C.suggest(Array.from(values,(probability,id)=>({id,probability})),labels);}finally{output.dispose();}})(),45000);
if(token!==recognitionToken||signal.aborted)return;
suggestion=result;
if(result){recognitionState='success';recognitionText='Podpowiedź ze zdjęcia jest gotowa.';for(const key of ['species','breed'])if(!dirty.has(key)&&!(key==='breed'&&dirty.has('species')&&data.species!==result.species)){data[key]=result[key];if(result[key])autoFields.add(key);else autoFields.delete(key);}data.autoDetected=[...autoFields];syncSuggestedFields();}
else{recognitionState='uncertain';recognitionText='Nie rozpoznano zdjęcia. Wybierz gatunek.';}
}catch{if(token!==recognitionToken||signal.aborted)return;recognitionState='error';recognitionText='Rozpoznawanie niedostępne. Wpisz dane.';}
renderRecognition();
}
function renderRecognition(){
const el=q('#intake-recognition');if(!el)return;
const loading=recognitionState==='loading';
el.className='intake-recognition '+recognitionState;
el.hidden=recognitionState==='idle'&&!data.images.length||phase==='preview';
el.innerHTML=`<div>${recognitionState==='idle'?'':`<p class="intake-recognition-status">${loading?`<span class="intake-spinner">${icon('loader-circle')}</span>`:''}${esc(loading?'Rozpoznajemy rasę lub typ…':recognitionText)}</p>`}${!loading&&phase==='edit'?`<button type="button" class="quiet-btn" id="intake-recognize-retry">${icon('scan-line')}<span>Rozpoznaj ponownie</span></button>`:''}</div>`;
const differs=suggestion&&(data.species!==suggestion.species||(suggestion.breed&&data.breed!==suggestion.breed));
const summary=q('#intake-suggestion');if(summary){summary.hidden=!suggestion;summary.innerHTML=suggestion?`${icon('sparkles')}<div><strong>${differs?'Podpowiedź ze zdjęcia':'Uzupełniono ze zdjęcia'}: ${esc(C.speciesNames[suggestion.species])}${suggestion.breed?' · '+esc(suggestion.breed):''}</strong><span>${suggestion.breed?'Sprawdź rozpoznaną rasę lub typ. Możesz poprawić wybór.':'Gatunek rozpoznany. Wybierz rasę lub typ z listy.'}</span>${differs?'<button type="button" class="quiet-btn" id="intake-apply-suggestion">Użyj podpowiedzi</button>':''}</div>`:'';}
const hint=q('#intake-breed-status');if(hint){hint.textContent=loading?'Rozpoznajemy zdjęcie…':autoFields.has('breed')&&data.breed?'Uzupełniono ze zdjęcia · możesz zmienić.':dirty.has('breed')&&data.breed?'Wybrano ręcznie · możesz zmienić.':!data.images.length?'Uzupełnimy automatycznie po dodaniu zdjęcia.':suggestion&&!suggestion.breed?'Rasa nie jest pewna. Wybierz ją z listy.':recognitionState==='uncertain'||recognitionState==='error'?'Wybierz rasę lub typ z listy.':'';hint.hidden=!hint.textContent;}
q('#intake-apply-suggestion')?.addEventListener('click',()=>{if(!suggestion)return;for(const key of ['species','breed']){data[key]=suggestion[key];dirty.delete(key);if(suggestion[key])autoFields.add(key);else autoFields.delete(key);}data.autoDetected=[...autoFields];syncSuggestedFields();renderRecognition();});
q('#intake-recognize-retry')?.addEventListener('click',recognize);icons();
}
function updateSelect(id){const input=q('#'+id),options=q('#'+id+'-options');if(!input||!options)return;for(const option of options.children){const selected=option.dataset.value===input.value;option.setAttribute('aria-selected',String(selected));if(selected)q('#'+id+'-value').textContent=option.textContent;}}
function closeSelects(){root.querySelectorAll('.intake-select-menu').forEach(el=>{el.hidden=true;});root.querySelectorAll('.intake-select-trigger').forEach(el=>el.setAttribute('aria-expanded','false'));}
function bindSelects(){
root.querySelectorAll('.intake-select').forEach(select=>{
const trigger=select.querySelector('.intake-select-trigger'),panel=select.querySelector('.intake-select-menu'),menu=select.querySelector('.intake-options'),input=select.querySelector('input[type=hidden]'),search=select.querySelector('input[type=search]');
const visibleOptions=()=>[...menu.children].filter(option=>!option.hidden);
function filter(){const value=(search?.value||'').toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');for(const option of menu.children){const text=option.textContent.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');option.hidden=!!value&&!text.includes(value)&&option.dataset.value!=='Inna rasa / typ';}panel.querySelector('.intake-select-empty').hidden=visibleOptions().length>0;}
function open(){if(!panel.hidden){closeSelects();return;}closeSelects();if(search)search.value='';filter();panel.hidden=false;trigger.setAttribute('aria-expanded','true');(search||menu.querySelector('[aria-selected=true]')||menu.firstElementChild)?.focus();}
trigger.addEventListener('click',open);
trigger.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();if(panel.hidden)open();if(event.key==='Home')visibleOptions()[0]?.focus();if(event.key==='End')visibleOptions().at(-1)?.focus();}});
search?.addEventListener('input',filter);
search?.addEventListener('keydown',event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();(event.key==='ArrowDown'?visibleOptions()[0]:visibleOptions().at(-1))?.focus();}else if(event.key==='Enter'){event.preventDefault();visibleOptions()[0]?.click();}});
menu.addEventListener('click',event=>{
const option=event.target.closest('[role=option]');if(!option)return;
input.value=option.dataset.value;updateSelect(input.id);closeSelects();trigger.focus();
const key=input.id.replace('intake-','');
if(key==='age-years'||key==='age-months'){
ageYears=q('#intake-age-years').value;ageMonths=q('#intake-age-months').value;
if(ageYears!==''&&ageMonths==='')ageMonths='0';if(ageMonths!==''&&ageYears==='')ageYears='0';if(ageYears==='50')ageMonths='0';
q('#intake-age-years').value=ageYears;q('#intake-age-months').value=ageMonths;q('#intake-age-months-options').innerHTML=optionMarkup(numberChoices(ageYears==='50'?0:11),ageMonths);
updateSelect('intake-age-years');updateSelect('intake-age-months');data.age=C.ageFromParts(ageYears,ageMonths);clearError('age');icons();return;
}
if(key==='species'&&data.species!==input.value){data.breed='';dirty.delete('breed');}
data[key]=input.value;dirty.add(key);autoFields.delete(key);if(key==='species')autoFields.delete('breed');data.autoDetected=[...autoFields];clearError(key);if(key==='species')refreshBreeds();renderRecognition();
});
menu.addEventListener('keydown',event=>{const options=visibleOptions(),index=options.indexOf(document.activeElement);let next;if(event.key==='ArrowDown')next=(index+1)%options.length;if(event.key==='ArrowUp')next=(index-1+options.length)%options.length;if(event.key==='Home')next=0;if(event.key==='End')next=options.length-1;if(next!==undefined){event.preventDefault();options[next]?.focus();}else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&event.key!==' '){event.preventDefault();const found=options.find((option,i)=>i>index&&option.textContent.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()))||options.find(option=>option.textContent.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));found?.focus();}});
select.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();closeSelects();trigger.focus();}});
select.addEventListener('focusout',event=>{if(!select.contains(event.relatedTarget)){panel.hidden=true;trigger.setAttribute('aria-expanded','false');}});
});
}
function clearError(name){const el=q('#intake-'+name+'-error');if(el)el.hidden=true;q('[data-field="intake-'+name+'"]')?.classList.remove('invalid');q('#intake-'+name)?.removeAttribute('aria-invalid');delete errors[name];}
function showErrors(){
for(const [key,message] of Object.entries(errors)){const el=q('#intake-'+key+'-error');if(el){el.textContent=message;el.hidden=false;}q('[data-field="intake-'+key+'"]')?.classList.add('invalid');q('#intake-'+key)?.setAttribute('aria-invalid','true');}
const first=Object.keys(errors)[0],target=first==='photos'?q('#intake-pick-photos'):first==='age'?q('#intake-age-years-trigger'):q('#intake-'+first+'-trigger')||q('#intake-'+first);target?.focus();target?.scrollIntoView({block:'center',behavior:'smooth'});
}
function bindForm(){
bindSelects();bindLocation();renderRecognition();
q('#quick-animal-form').addEventListener('submit',event=>{event.preventDefault();collect();if(busy){notice('Poczekaj, aż zdjęcia będą gotowe.');return;}if(listening||starting){stopSpeech();notice('Zatrzymujemy dyktowanie. Sprawdź opis i otwórz podgląd.');return;}errors=C.validate(data);if(Object.keys(errors).length){showErrors();return;}recognitionToken++;if(recognitionState==='loading'){recognitionState='idle';recognitionText='';}phase='preview';render();root.scrollIntoView({block:'start',behavior:'smooth'});});
q('#intake-save-draft').addEventListener('click',()=>{collect();if(busy){notice('Poczekaj, aż zdjęcia będą gotowe.');return;}if(listening||starting){stopSpeech();notice('Sprawdź zapisany opis, a potem zapisz szkic.');return;}persistDraft(false);});
q('#quick-animal-form').addEventListener('input',event=>{const key=event.target.id?.replace('intake-','');if(key)clearError(key);if(key==='city'){data.city=event.target.value;data.locationSource='manual';q('#intake-location-help').textContent=locationHelp();}if(key==='description')q('#intake-char-count').textContent=`${event.target.value.length}/3000`;});
q('#intake-mic').addEventListener('click',()=>{if(listening||starting)stopSpeech();else startSpeech();});
}
function bindPreview(){for(const id of ['#intake-edit','#intake-back'])q(id).addEventListener('click',()=>{phase='edit';render();root.scrollIntoView({block:'start',behavior:'smooth'});});q('#intake-save').addEventListener('click',()=>persistDraft(true));}
async function persistDraft(complete){
if(busy)return;
if(!data.images.length&&!data.name&&!data.description&&!data.species){notice('Dodaj zdjęcie lub kilka informacji, zanim zapiszesz szkic.');return;}
busy=true;const buttons=[q('#intake-save'),q('#intake-save-draft')].filter(Boolean);buttons.forEach(b=>b.disabled=true);try{const saved=await save({...data,age:data.age===null?'':data.age},complete);if(!saved)return;data={...saved};editing=saved;recognitionToken++;onSaved(saved,complete);}catch(error){notice(error.message);}finally{busy=false;buttons.forEach(b=>b.disabled=false);}
}
function speechUI(message){const button=q('#intake-mic');if(!button)return;button.classList.toggle('is-listening',listening||starting);button.setAttribute('aria-pressed',String(listening||starting));button.innerHTML=icon(listening||starting?'square':'mic')+`<span>${listening?'Zatrzymaj':starting?'Łączymy…':'Dyktuj opis'}</span>`;q('#intake-voice-status').textContent=message;q('#intake-voice-status').hidden=!message;icons();}
function stopSpeech(){if(!speech)return;clearTimeout(speechTimer);try{speech.stop();}catch{}if(starting){try{speech.abort();}catch{}starting=false;}}
function startSpeech(){
if(!SpeechRecognition||speech||listening||starting)return;
const textarea=q('#intake-description');if(textarea.value.length>=3000){speechUI('Limit 3000 znaków. Skróć opis.');return;}
speech=new SpeechRecognition();const active=speech;active.lang='pl-PL';active.continuous=true;active.interimResults=true;active.maxAlternatives=1;
let processed=new Set();starting=true;speechError=false;speechUI('Zezwól na użycie mikrofonu.');
active.onstart=()=>{if(active!==speech)return;starting=false;listening=true;speechUI('Słucham…');speechTimer=setTimeout(stopSpeech,120000);};
active.onresult=event=>{if(active!==speech||phase!=='edit')return;const result=C.speechResult(textarea.value,event.results,processed),interim=result.interim;textarea.value=result.text;data.description=textarea.value;clearError('description');q('#intake-char-count').textContent=`${textarea.value.length}/3000`;q('#intake-interim').textContent=interim.trim();q('#intake-interim').hidden=!interim.trim();if(textarea.value.length>=3000)stopSpeech();};
active.onerror=event=>{speechError=true;const messages={'not-allowed':'Zezwól na mikrofon w ustawieniach przeglądarki.','service-not-allowed':'Dyktowanie niedostępne. Wpisz opis.','audio-capture':'Podłącz mikrofon i spróbuj ponownie.','no-speech':'Nie usłyszano mowy. Spróbuj ponownie.','network':'Błąd połączenia. Spróbuj ponownie.','language-not-supported':'Dyktowanie po polsku niedostępne. Wpisz opis.'};listening=false;starting=false;speechUI(messages[event.error]||'Dyktowanie przerwane. Tekst zachowano.');};
active.onend=()=>{if(active!==speech)return;speech=null;listening=false;starting=false;clearTimeout(speechTimer);if(q('#intake-interim'))q('#intake-interim').hidden=true;if(!speechError)speechUI('');else speechUI(q('#intake-voice-status')?.textContent||'Spróbuj ponownie.');};
try{active.start();}catch{speech=null;listening=false;starting=false;speechUI('Nie można uruchomić mikrofonu. Wpisz opis.');}
}
listen(document,'click',event=>{if(!event.target.closest('.intake-select'))closeSelects();});
listen(document,'visibilitychange',()=>{if(document.hidden)stopSpeech();});
listen(window,'pagehide',stopSpeech);
disposePrevious=()=>{recognitionToken++;controller.abort();clearTimeout(speechTimer);clearTimeout(noticeTimer);if(speech){speech.onend=null;speech.onerror=null;speech.onresult=null;try{speech.abort();}catch{}}};
render();if(data.images.length&&(!data.species||!data.breed))recognize();
}
window.RafRafIntake={mount};
})();
