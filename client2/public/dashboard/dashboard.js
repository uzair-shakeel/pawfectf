(async () => {
const q=(s,root=document)=>root.querySelector(s);
const qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
const main=q('#dashboard-main');
const view=document.body.dataset.view;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<i data-lucide="${name}"></i>`;
const icons=()=>window.lucide?.createIcons({attrs:{'aria-hidden':'true'}});
const API=window.RafRafAPI;
let state;try{state=await API.request('/dashboard');}catch(error){if(error.status===401){API.login();return;}main.innerHTML='<div class="empty-panel"><h2>Nie udało się wczytać panelu</h2><p>Sprawdź połączenie i odśwież stronę.</p><button class="btn btn-primary" onclick="location.reload()">Spróbuj ponownie</button></div>';return;}
let profile=state.profile;
const read=(key,fallback)=>key==='rafraf-favorites-v2'?state.favorites:fallback;
const list=key=>key==='rafraf-drafts-v2'?state.listings:key==='rafraf-missing-drafts-v1'?state.reports:[];
const persist=async()=>{try{for(const item of state.donations)await API.request('/donations',{method:'POST',body:item});return true;}catch(error){toast(error.message);return false;}};
async function saveItem(item,complete=true,report=false){const items=report?state.reports:state.listings;const exists=items.some(x=>x.id===item.id);const images=await API.images(item.images||[]);const {listing}=await API.request('/listings'+(exists?'/'+encodeURIComponent(item.id):''),{method:exists?'PATCH':'POST',body:{...item,images,status:complete?'active':'draft'}});if(report)state.reports=[listing,...items.filter(x=>x.id!==listing.id)];else state.listings=[listing,...items.filter(x=>x.id!==listing.id)];return listing;}
const uid=()=>crypto.randomUUID?.()||'item-'+Date.now().toString(36);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const date=value=>value?new Date(value+'T12:00:00').toLocaleDateString('pl-PL',{day:'numeric',month:'short',year:'numeric'}):'—';
const safePhoto=value=>typeof value==='string'&&(/^https?:\/\//.test(value)||/^\/api\/uploads\/[a-f0-9-]{36}$/.test(value)||/^(?:\/)?assets\/[\w.-]+$/.test(value)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value))?value:'';
const photo=(item,cls='')=>{const src=safePhoto(item.images?.[0]||item.photo);return src?`<img class="${cls}" src="${esc(src)}" alt="${esc(item.name||'Zwierzę')}" loading="lazy">`:`<div class="photo-fallback ${cls}">${icon('paw-print')}</div>`;};
const initials=(name='')=>String(name).trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toLocaleUpperCase('pl');
const profileName=()=>typeof profile.name==='string'?profile.name.trim():'';
const profileAvatar=()=>safePhoto(profile.avatar)?`<img src="${esc(profile.avatar)}" alt="">`:profileName()?esc(initials(profileName())):icon('user-round');
const badge=item=>{const status=item.status||'draft';return `<span class="badge ${esc(status)}">${icon(status==='active'?'circle-check':status==='pending'?'clock-3':status==='paused'?'pause':status==='complete'?'check':'file-pen-line')}${({active:'Aktywne',pending:'Oczekuje',draft:'Szkic',paused:'Wstrzymane',complete:'Zakończone'})[status]||'Szkic'}</span>`;};
const ownListings=()=>list('rafraf-drafts-v2').filter(item=>!item.sample).map(item=>({...item,status:item.status||'draft'}));
const listings=()=>ownListings();
const reports=()=>list('rafraf-missing-drafts-v1').filter(x=>!x.sample).map(x=>({...x,status:x.status||'draft'}));
const conversations=state.conversations;
q('.sidebar-bottom').insertAdjacentHTML('afterbegin',`<button type="button" class="site-return quiet-btn" id="account-logout">${icon('log-out')}Wyloguj się</button>`);q('#account-logout').addEventListener('click',async()=>{try{await API.request('/auth/logout',{method:'POST'});location.assign('/login/');}catch(error){toast(error.message);}});
let toastTimer;
function toast(message){q('#dash-toast').textContent=message;q('#dash-toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>q('#dash-toast').hidden=true,4200);}
function heading(title,description,action='',eyebrow='TWOJE MIEJSCE W RAFRAF'){return `<div class="page-heading"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${description}</p></div>${action}</div>`;}
const addLink=`<a class="btn btn-primary" id="primary-add" href="/dashboard/new/">${icon('plus')}Dodaj zwierzaka</a>`;
function empty(title,description,action='',symbol='paw-print'){return `<div class="empty-panel"><span>${icon(symbol)}</span><h2>${title}</h2><p>${description}</p>${action}</div>`;}
function stat(label,value,foot,symbol,href){return `<a class="stat-card" href="${href}"><div class="stat-top"><span>${label}</span>${icon(symbol)}</div><div class="stat-value">${value}</div><div class="stat-foot">${foot}${icon('arrow-up-right')}</div></a>`;}
function syncShell(){
const name=profileName();
const avatar=profileAvatar();
const label=name||'Twój profil';
q('#message-count').textContent=conversations.reduce((sum,c)=>sum+c.unread,0)||'';
q('#topbar-avatar').innerHTML=avatar;
q('#sidebar-avatar').innerHTML=avatar;
q('#sidebar-name').textContent=label;
q('#sidebar-meta').textContent=name?(profile.type||'Edytuj profil'):'Uzupełnij profil';
for(const target of [q('.workspace-name'),q('#topbar-profile')]){
target.setAttribute('aria-label',name?`Mój profil: ${name}`:'Uzupełnij swój profil');
target.title=name?`${name} — Mój profil`:'Uzupełnij swój profil';
}
}
function overview(){
const items=listings();
const active=items.filter(x=>x.status==='active').length;
const drafts=items.filter(x=>x.status==='draft').length;
const saved=read('rafraf-favorites-v2',[]);
const favorites=Array.isArray(saved)?new Set(saved.filter(x=>typeof x==='string')).size:0;
const setup=[!!profile.name&&!!profile.city,items.length>0,!!profile.bio];
const done=setup.filter(Boolean).length;
const greeting=profile.name?`Dobrze Cię widzieć, ${esc(profile.name.trim().split(' ')[0])}.`:'Dobrze Cię widzieć w RafRaf.';
main.innerHTML=heading('Mój panel',greeting+' Tutaj zadbasz o swoje ogłoszenia i profil.',addLink,'PANEL OPIEKUNA')+`
<section class="welcome-banner" id="welcome-banner">
<div><span class="eyebrow">${icon('heart')}BLISKO ZWIERZĄT. BLISKO CIEBIE.</span><h2>Mały krok. Wielka zmiana.</h2><p>Pomóż zwierzakowi znaleźć swój dom.<br>Zacznij od ogłoszenia — przeprowadzimy Cię przez kolejne kroki.</p><button class="quiet-btn" data-tour>${icon('compass')}Poznaj swój panel${icon('arrow-right')}</button></div>
<img src="assets/hero-companions.png" alt="Pies i kot siedzący obok siebie" width="330" height="220">
</section>
<div class="stats-grid" id="dashboard-stats">
${stat('Moje ogłoszenia',String(items.length),`Aktywne: ${active}`,'paw-print','/dashboard/listings/')}
${stat('Wiadomości',String(conversations.length),'Przejdź do rozmów','messages-square','/dashboard/messages/')}
${stat('Wersje robocze',String(drafts),'Dokończ ogłoszenie','file-pen-line','/dashboard/listings/?status=draft')}
${stat('Zapisane zwierzaki',String(favorites),'Zobacz ulubione','heart','/saved/')}
</div>
<div class="overview-columns"><div class="overview-primary">
<section class="panel" id="recent-listings"><div class="panel-head"><div><h2>Twoje ogłoszenia</h2><p>Wszystkie historie, nad którymi pracujesz.</p></div><a class="quiet-btn" href="/dashboard/listings/">Zobacz wszystkie${icon('arrow-right')}</a></div>
${items.length?items.slice(0,3).map(item=>`<div class="listing-row">${photo(item)}<div class="row-info"><h3>${esc(item.name)}</h3><p>${esc([item.breed,item.city].filter(Boolean).join(' · ')||'Uzupełnij szczegóły ogłoszenia')}</p>${badge(item)}</div><a class="icon-btn" href="/dashboard/new/?edit=${encodeURIComponent(item.id)}" aria-label="Edytuj: ${esc(item.name)}">${icon('arrow-up-right')}</a></div>`).join(''):`<div class="overview-empty"><span class="empty-symbol">${icon('paw-print')}</span><h3>Tu zaczyna się nowa historia.</h3><p>Dodaj zdjęcie, opowiedz o zwierzaku<br>i przygotuj jego pierwsze ogłoszenie.</p><a class="btn btn-secondary" href="/dashboard/new/">${icon('plus')}Dodaj pierwszego zwierzaka</a></div>`}
${items.length?`<div class="panel-foot"><a class="quiet-btn" href="/dashboard/new/">${icon('plus')}Dodaj kolejne ogłoszenie</a></div>`:''}</section>
<section class="panel section-spacer" id="recent-messages"><div class="panel-head"><h2>Wiadomości</h2><a class="quiet-btn" href="/dashboard/messages/" aria-label="Przejdź do wiadomości">Otwórz${icon('arrow-right')}</a></div>${conversations.length?conversations.slice(0,3).map(c=>`<a class="listing-row" href="/dashboard/messages/?chat=${esc(c.id)}"><span class="avatar">${esc(initials(c.name))}</span><div class="row-info"><h3>${esc(c.name)}</h3><p>${esc(c.lastMessage||'Rozpocznij rozmowę')}</p></div>${icon('arrow-up-right')}</a>`).join(''):`<div class="message-empty"><span class="empty-symbol">${icon('messages-square')}</span><div><h3>Nie masz jeszcze rozmów.</h3><p>W tym miejscu znajdziesz swoje wiadomości.</p></div></div>`}</section>
</div><div class="right-stack">
<section class="panel setup-panel" id="setup-panel"><div class="stat-top"><h2>Twój dobry początek</h2><span class="setup-count">${done}/3</span></div><p>Kilka prostych kroków, żeby lepiej się poznać.</p><div class="progress-track" role="progressbar" aria-label="Przygotowanie profilu" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="3"><span style="width:${done/3*100}%"></span></div>
${[['Uzupełnij profil','Imię i miejscowość','/dashboard/profile/','user-round'],['Dodaj zwierzaka','Przygotuj pierwsze ogłoszenie','/dashboard/new/','paw-print'],['Opowiedz o sobie','Kilka słów dla przyszłych opiekunów','/dashboard/profile/#about','message-circle']].map(([label,description,href,symbol],i)=>`<a class="setup-item ${setup[i]?'is-complete':''}" href="${href}"><span class="${setup[i]?'done':''}">${icon(setup[i]?'check':symbol)}</span><span><strong>${label}</strong><small>${description}</small></span>${icon('chevron-right')}</a>`).join('')}</section>
<section class="care-banner"><span class="care-icon">${icon('hand-heart')}</span><div><h3>Pomoc ma wiele form.</h3><p>Pełna miska to też dobry początek.<br>Zaplanuj przekazanie karmy.</p><a class="quiet-btn" href="/dashboard/donations/">Podaruj karmę${icon('arrow-right')}</a></div></section>
</div></div>`;
}

let listingFilter=new URLSearchParams(location.search).get('status')||'all';if(!['all','active','pending','draft','paused'].includes(listingFilter))listingFilter='all';let listingSearch='';let listingSort='updated';
function animalCard(item,report=false){return `<article class="animal-card"><div class="animal-image">${photo(item)}${report?`<span class="badge">${icon(item.type==='found'?'map-pin-check':'search')}${item.type==='found'?'Znaleziono':'Zaginął'}</span>`:badge(item)}</div><div class="animal-content"><h2>${esc(item.name||'Zwierzak')}</h2><p>${esc(item.breed||(item.species==='cat'?'Kot':item.species==='dog'?'Pies':'Zwierzę'))}</p><div class="animal-meta">${icon('map-pin')}${esc(item.city||'Brak miejscowości')}</div><div class="animal-meta">${icon(report?'calendar-days':'file-text')}${report?date(item.date):item.sample?'Przykładowe ogłoszenie':'Zapisano na koncie'}</div></div><div class="animal-actions">${report?`<button class="btn btn-secondary" data-report-detail="${esc(item.id)}">Szczegóły${icon('arrow-up-right')}</button>`:`<a class="btn btn-secondary" href="/dashboard/new/?edit=${encodeURIComponent(item.id)}">${icon('pencil')}Edytuj</a><button class="icon-btn" data-toggle-listing="${esc(item.id)}" aria-label="${item.status==='paused'?'Wznów':'Wstrzymaj'}: ${esc(item.name)}">${icon(item.status==='paused'?'play':'pause')}</button>`}<button class="icon-btn" data-delete-item="${esc(item.id)}" data-kind="${report?'report':'listing'}" aria-label="Usuń: ${esc(item.name)}">${icon('trash-2')}</button></div></article>`;}
function listingCard(item){
const name=item.name||'Zwierzak';
const href=`/dashboard/new/?edit=${encodeURIComponent(item.id)}`;
const preview=item.status==='active'?`/pets/${encodeURIComponent(item.id)}/`:`/pets/preview/?id=${encodeURIComponent(item.id)}`;
const photos=(Array.isArray(item.images)?item.images:[item.photo]).filter(safePhoto);
const months=item.age!==''&&item.age!=null?Number(item.age):null;
const age=Number.isFinite(months)&&months>=0?(months>=12&&months%12===0?`${months/12} ${months===12?'rok':months<60?'lata':'lat'}`:`${months} mies.`):'';
const sex=['Samica','Samiec'].includes(item.sex)?item.sex:'';
return `<article class="listing-card"><div class="listing-media"><a class="listing-cover" href="${preview}" aria-label="Podgląd ogłoszenia: ${esc(name)}">${photo(item)}</a>${badge(item)}${photos.length>1?`<span class="listing-photo-count" aria-label="Liczba zdjęć: ${photos.length}">${icon('images')}${photos.length}</span>`:''}</div><div class="listing-content"><h2><a href="${preview}">${esc(name)}</a></h2><p class="listing-breed">${esc(item.breed||({cat:'Kot',dog:'Pies',bird:'Ptak',small:'Małe zwierzę'})[item.species]||'Zwierzę')}</p><div class="listing-location">${icon('map-pin')}<span>${esc(item.city||'Dodaj miejscowość')}</span></div>${age||sex?`<div class="listing-facts">${age?`<span>${icon('calendar-days')}${esc(age)}</span>`:''}${sex?`<span>${icon('paw-print')}${esc(sex)}</span>`:''}</div>`:''}</div><div class="listing-actions"><a class="btn btn-secondary" href="${href}" aria-label="Edytuj: ${esc(name)}">${icon('pencil')}Edytuj</a><button class="icon-btn" data-toggle-listing="${esc(item.id)}" title="${item.status==='paused'?'Przywróć szkic':'Wstrzymaj ogłoszenie'}" aria-label="${item.status==='paused'?'Przywróć szkic':'Wstrzymaj'}: ${esc(name)}">${icon(item.status==='paused'?'play':'pause')}</button><button class="icon-btn listing-delete" data-delete-item="${esc(item.id)}" data-kind="listing" title="Usuń ogłoszenie" aria-label="Usuń: ${esc(name)}">${icon('trash-2')}</button></div></article>`;
}
function listingsPage(){
main.innerHTML=heading('Moje ogłoszenia','Edytuj ogłoszenia i zarządzaj ich statusem.',addLink)+`<section class="listing-tools" aria-label="Filtry ogłoszeń"><div class="tabs" id="listing-tabs" role="group" aria-label="Status ogłoszenia"></div><div class="listing-search" role="search">${icon('search')}<input id="listing-search" type="search" autocomplete="off" placeholder="Imię, rasa lub miejscowość" aria-label="Szukaj ogłoszenia" value="${esc(listingSearch)}"><button class="icon-btn" id="listing-search-clear" aria-label="Wyczyść wyszukiwanie" ${listingSearch?'':'hidden'}>${icon('x')}</button></div></section><div class="listing-results"><p id="listing-results-count" role="status" aria-live="polite" aria-atomic="true"></p><details class="listing-sort" id="listing-sort"><summary aria-label="Sortuj ogłoszenia">${icon('arrow-down-up')}<span id="listing-sort-label">Ostatnio zmienione</span>${icon('chevron-down')}</summary><div class="listing-sort-options" role="group" aria-label="Kolejność ogłoszeń"><button data-listing-sort="updated" aria-pressed="true">Ostatnio zmienione${icon('check')}</button><button data-listing-sort="name" aria-pressed="false">Nazwa A–Z${icon('check')}</button></div></details></div><div class="listing-cards" id="listing-grid"></div>`;
renderListingGrid();
q('#listing-search').addEventListener('input',event=>{listingSearch=event.target.value;renderListingGrid();});
q('#listing-search-clear').addEventListener('click',()=>{listingSearch='';q('#listing-search').value='';renderListingGrid();q('#listing-search').focus();});
}
function renderListingGrid(){
const items=listings();
q('#listing-tabs').innerHTML=[['all','Wszystkie'],['active','Aktywne'],['pending','Oczekuje'],['draft','Szkice'],['paused','Wstrzymane']].map(([id,label])=>`<button data-listing-filter="${id}" aria-pressed="${listingFilter===id}">${label}<span>${items.filter(x=>id==='all'||x.status===id).length}</span></button>`).join('');
const term=listingSearch.trim().toLocaleLowerCase('pl');
const found=items.filter(x=>(listingFilter==='all'||x.status===listingFilter)&&`${x.name||''} ${x.breed||''} ${x.city||''}`.toLocaleLowerCase('pl').includes(term)).sort((a,b)=>listingSort==='name'?String(a.name||'').localeCompare(String(b.name||''),'pl'):(Number(b.updatedAt)||Date.parse(b.updatedAt)||0)-(Number(a.updatedAt)||Date.parse(a.updatedAt)||0));
q('#listing-results-count').textContent=`Ogłoszenia: ${found.length}${found.length===items.length?'':` z ${items.length}`}`;
q('#listing-search-clear').hidden=!listingSearch;
q('#listing-sort').hidden=items.length<2;
q('#listing-sort-label').textContent=listingSort==='name'?'Nazwa A–Z':'Ostatnio zmienione';
qa('[data-listing-sort]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.listingSort===listingSort)));
q('#listing-grid').innerHTML=found.length?found.map(listingCard).join(''):items.length?empty('Brak wyników','Zmień wyszukiwanie lub wyczyść filtry.',`<button class="btn btn-secondary" data-reset-listings>${icon('rotate-ccw')}Wyczyść filtry</button>`,'search'):empty('Tutaj pojawią się Twoje ogłoszenia','Dodaj zwierzaka, któremu szukasz domu.',`<a class="btn btn-primary" href="/dashboard/new/">${icon('plus')}Dodaj zwierzaka</a>`);
icons();
}
function reportsPage(){window.RafRafReports.mount({root:main,load:reports,profile,today,date,safePhoto,openDialog,toast,uid,async save(item){try{await saveItem(item,true,true);return true;}catch(error){toast(error.message);return false;}}});if(new URLSearchParams(location.search).get('new')){window.RafRafReports.openForm();history.replaceState(null,'','/dashboard/lost-found/');}}
function openDialog(html,kind=''){q('#action-dialog').classList.toggle('save-dialog',kind==='saved');q('#action-dialog').classList.toggle('report-form-dialog',kind==='report-form');q('#action-dialog').classList.toggle('report-detail-dialog',kind==='report-detail');q('#dialog-content').innerHTML=html;icons();q('#action-dialog').scrollTop=0;q('#action-dialog').showModal();}
const field=(name,label,value='',type='text',extra='')=>`<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`;
const select=(name,label,options,value='',extra='')=>`<div class="field"><label for="${name}">${label}</label><select id="${name}" name="${name}" ${extra}>${options.map(([id,text])=>`<option value="${esc(id)}" ${String(id)===String(value)?'selected':''}>${text}</option>`).join('')}</select></div>`;
const speciesOptions=[['dog','Pies'],['cat','Kot'],['small','Małe zwierzę'],['bird','Ptaki'],['other','Inne']];
function animalFormPage(){
const editId=new URLSearchParams(location.search).get('edit');
const editing=listings().find(x=>x.id===editId);
window.RafRafIntake.mount({root:main,profile,editing,async save(data,complete){
const saved=await saveItem(window.RafRafIntakeCore.draft(data,data.id||uid()),complete);syncShell();return saved;
},onSaved(saved,complete){
openDialog(`<span class="tour-symbol">${icon('check')}</span><h2 id="dialog-title">${complete?'Ogłoszenie opublikowane.':'Szkic zapisany.'}</h2><p>„${esc(saved.name)}” jest zapisane na Twoim koncie. ${complete?'Ogłoszenie jest już widoczne na stronie.':'Możesz wrócić do edycji na dowolnym urządzeniu.'}</p><div class="dialog-actions"><button class="btn btn-secondary" data-close-dialog>Wróć do edycji</button><a class="btn btn-primary" href="/dashboard/listings/">Moje ogłoszenia${icon('arrow-right')}</a></div>`,'saved');
}});
}
function readImage(file){return new Promise(resolve=>{if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024){toast('Wybierz JPG, PNG lub WebP do 2 MB.');resolve('');return;}const reader=new FileReader();reader.onload=()=>resolve(safePhoto(String(reader.result)));reader.onerror=()=>{toast('Nie udało się odczytać zdjęcia.');resolve('');};reader.readAsDataURL(file);});}
function reportForm(){window.RafRafReports.openForm();}
const donations=()=>(Array.isArray(state.donations)?state.donations:[]).filter(x=>!x.sample);
function donationPage(){main.innerHTML=heading('Mały gest. Pełna miska.','Zaplanuj darowiznę karmy i miej swoją pomoc w jednym miejscu.',`<a class="quiet-btn" href="/dashboard/history/">Historia pomocy${icon('arrow-right')}</a>`,'POMAGAJ Z RAFRAF')+`<section class="donation-intro"><img src="assets/hero-companions.png" alt="Pies i kot"><div><h2>Dobro zaczyna się<br>od prostych rzeczy.</h2><p>Wybierz, komu chcesz pomóc. Zapisz swój plan, a przekazanie karmy ustal bezpośrednio z opiekunem lub organizacją.</p></div></section><div class="form-layout"><section class="panel form-panel"><h2>Zaplanuj pomoc</h2><p class="form-intro">Każda paczka może ułatwić komuś codzienność.</p><form id="donation-form"><div class="form-grid">${field('recipient','Komu chcesz pomóc?','','text','required maxlength="120" placeholder="Nazwa schroniska lub opiekuna"')}${select('food','Rodzaj karmy',[['Karma sucha dla psów','Karma sucha dla psów'],['Karma mokra dla psów','Karma mokra dla psów'],['Karma sucha dla kotów','Karma sucha dla kotów'],['Karma mokra dla kotów','Karma mokra dla kotów'],['Inna karma','Inna karma']])}${field('amount','Ilość (kg)','','number','required min="0.1" max="10000" step="0.1" placeholder="Np. 5"')}${field('day','Planowana data',today(),'date','required')}<div class="field full"><label for="donation-note">Dodatkowe informacje</label><textarea id="donation-note" name="note" maxlength="1000" placeholder="Np. preferowany sposób przekazania, rodzaj karmy…"></textarea></div></div><div class="form-actions"><span class="form-hint">${icon('notebook-pen')}Twój osobisty plan pomocy</span><button class="btn btn-primary" type="submit">Zapisz plan${icon('arrow-right')}</button></div></form></section><aside class="panel help-panel">${icon('package-check')}<h3>Pomagaj z głową.</h3><p>Zanim kupisz karmę, zapytaj organizację o bieżące potrzeby.</p><ul><li>Sprawdź rodzaj i skład karmy.</li><li>Wybierz zamknięte opakowania.</li><li>Zwróć uwagę na datę ważności.</li><li>Ustal odbiór bezpośrednio.</li></ul><a class="quiet-btn" href="/contact/" style="margin-top:20px">Masz pytanie?${icon('arrow-up-right')}</a></aside></div>`;q('#donation-form').addEventListener('submit',async event=>{event.preventDefault();const form=new FormData(event.target);const item={id:uid(),recipient:form.get('recipient').trim(),food:form.get('food'),amount:Number(form.get('amount')),day:form.get('day'),note:form.get('note').trim(),status:'planned'};if(!item.recipient)return;state.donations=[item,...state.donations];state.sample=false;if(!await persist()){state.donations.shift();return;}syncShell();openDialog(`<span class="tour-symbol">${icon('hand-heart')}</span><h2 id="dialog-title">Dobry plan zapisany.</h2><p>${esc(item.amount)} kg karmy dla: ${esc(item.recipient)}. Ustal szczegóły przekazania bezpośrednio z odbiorcą.</p><a class="btn btn-primary" href="/dashboard/history/">Zobacz historię pomocy${icon('arrow-right')}</a>`);});}
let historyFilter='all';
function historyPage(){const items=donations();const completed=items.filter(x=>x.status==='complete');const total=completed.reduce((sum,x)=>sum+Number(x.amount),0);main.innerHTML=heading('Twoje małe wielkie gesty.','Plany i przekazana karma. Każda pomoc ma swoją historię.',`<a class="btn btn-primary" href="/dashboard/donations/">${icon('plus')}Zaplanuj pomoc</a>`,'HISTORIA POMOCY')+`<div class="history-summary">${stat('Przekazana karma',`${total}<span>kg</span>`,'Według Twoich wpisów','package-check','/dashboard/history/')}${stat('Zrealizowane',String(completed.length),'Zakończone gesty','heart-handshake','/dashboard/history/')}${stat('Zaplanowane',String(items.filter(x=>x.status==='planned').length),'Pomoc przed Tobą','calendar-days','/dashboard/history/')}</div><div class="toolbar"><div class="tabs" role="group" aria-label="Status pomocy">${[['all','Wszystkie'],['planned','Zaplanowane'],['complete','Przekazane']].map(([id,label])=>`<button data-history-filter="${id}" aria-pressed="${historyFilter===id}">${label}</button>`).join('')}</div><button class="quiet-btn" id="export-history">${icon('download')}Pobierz historię</button></div><section class="panel table-wrap" id="history-list"></section>`;renderHistory();q('#export-history').addEventListener('click',()=>{const rows=[['Odbiorca','Karma','Ilosc kg','Data','Status'],...donations().map(x=>[x.recipient,x.food,x.amount,x.day,x.status==='complete'?'Przekazana':'Zaplanowana'])];const clean=value=>{let str=String(value??'');if(/^[=+\-@\t\r]/.test(str))str="'"+str;return '"'+str.replaceAll('"','""')+'"';};const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(clean).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='rafraf-historia-pomocy.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});}
function renderHistory(){const items=donations().filter(x=>historyFilter==='all'||x.status===historyFilter);q('#history-list').innerHTML=items.length?`<table class="history-table"><thead><tr><th>Odbiorca i karma</th><th>Ilość</th><th>Data</th><th>Status</th><th><span class="sr-only">Działania</span></th></tr></thead><tbody>${items.map(x=>`<tr><td>${esc(x.recipient)}<small>${esc(x.food)}</small></td><td>${esc(x.amount)} kg</td><td>${date(x.day)}</td><td><span class="badge ${x.status==='complete'?'complete':'draft'}">${icon(x.status==='complete'?'check':'clock-3')}${x.status==='complete'?'Przekazana':'Zaplanowana'}</span></td><td>${x.status==='planned'?`<button class="icon-btn" data-complete-donation="${esc(x.id)}" aria-label="Oznacz jako przekazane: ${esc(x.recipient)}">${icon('circle-check')}</button>`:''}<button class="icon-btn" data-delete-donation="${esc(x.id)}" aria-label="Usuń wpis: ${esc(x.recipient)}">${icon('trash-2')}</button></td></tr>`).join('')}</tbody></table>`:empty('Twoja pomoc ma znaczenie.','Zaplanuj pierwszy gest, a jego historia pojawi się tutaj.',`<a class="btn btn-primary" href="/dashboard/donations/">Zaplanuj pomoc${icon('arrow-right')}</a>`,'hand-heart');icons();}
function messagesPage(){window.RafRafChatPreview.mount(main,{conversations:state.conversations});}
let profileEvents;
function profilePage(){
profileEvents?.abort();profileEvents=new AbortController();
const profileTypes=[['Prywatny opiekun','user-round'],['Fundacja','heart-handshake'],['Schronisko','house'],['Dom tymczasowy','paw-print']];
const currentType=profileTypes.some(([name])=>name===profile.type)?profile.type:profileTypes[0][0];
main.innerHTML=`<header class="page-heading profile-heading"><div><h1>Mój profil</h1><p>Opowiedz o sobie i ułatw innym kontakt z Tobą.</p></div></header><div class="profile-layout"><aside class="panel profile-card"><div class="profile-identity"><div class="profile-avatar"><span class="avatar">${profileAvatar()}</span><button type="button" id="profile-photo-icon" aria-label="Zmień zdjęcie profilowe">${icon('camera')}</button></div><h2 id="profile-card-name">${esc(profile.name||'Twój profil')}</h2><p class="profile-location">${icon('map-pin')}<span id="profile-card-city">${esc(profile.city||'Dodaj swoją miejscowość')}</span></p><span class="profile-type-badge" id="profile-card-type">${icon(profileTypes.find(([name])=>name===currentType)[1])}<span>${esc(currentType)}</span></span></div><div class="profile-photo-actions"><input id="profile-avatar" type="file" accept="image/jpeg,image/png,image/webp" hidden><button type="button" class="btn btn-secondary" id="profile-photo-button">${icon('image-plus')}Zmień zdjęcie</button><p>JPG, PNG lub WebP · do 2 MB</p></div></aside><form id="profile-form" class="profile-form"><section class="panel profile-section"><header class="profile-section-heading"><span>${icon('user-round')}</span><div><h2>Dane opiekuna</h2><p>Podstawowe informacje o Tobie.</p></div></header><div class="form-grid">${field('profile-name','Imię lub nazwa <span class="profile-required">*</span>',profile.name||'','text','required minlength="2" maxlength="80" autocomplete="name" placeholder="Jak się nazywasz?"')}<div class="field"><label id="profile-type-label" for="profile-type-trigger">Typ opiekuna</label><div class="profile-select"><input type="hidden" id="profile-type" name="profile-type" value="${esc(currentType)}"><button type="button" id="profile-type-trigger" class="profile-select-trigger" role="combobox" aria-expanded="false" aria-haspopup="listbox" aria-controls="profile-type-options" aria-labelledby="profile-type-label profile-type-value"><span id="profile-type-value">${esc(currentType)}</span>${icon('chevron-down')}</button><div id="profile-type-options" class="profile-options" role="listbox" aria-labelledby="profile-type-label" hidden>${profileTypes.map(([name,symbol])=>`<button type="button" role="option" tabindex="-1" aria-selected="${name===currentType}" data-profile-type="${name}"><span>${icon(symbol)}${name}</span>${icon('check')}</button>`).join('')}</div></div></div>${field('profile-email','Adres e-mail',profile.email||'','email','maxlength="120" autocomplete="email" placeholder="twoj@email.pl"')}${field('profile-phone','Telefon',profile.phone||'','tel','maxlength="30" autocomplete="tel" placeholder="+48 000 000 000"')}${field('profile-city','Miejscowość',profile.city||'','text','maxlength="80" autocomplete="address-level2" placeholder="Np. Warszawa"')}</div></section><section class="panel profile-section" id="about"><header class="profile-section-heading"><span>${icon('paw-print')}</span><div><h2>Kilka słów o Tobie</h2><p>Pomóż przyszłym opiekunom lepiej Cię poznać.</p></div></header><div class="field"><label for="profile-bio">Twoja historia ze zwierzętami</label><textarea id="profile-bio" name="bio" maxlength="1500" placeholder="Opowiedz o swoim doświadczeniu, zwierzętach i tym, co jest dla Ciebie ważne.">${esc(profile.bio||'')}</textarea><small>Nie podawaj tu adresu zamieszkania ani prywatnych danych.</small></div></section><section class="panel profile-section"><header class="profile-section-heading"><span>${icon('messages-square')}</span><div><h2>Preferencje kontaktu</h2><p>Wybierz, jak najwygodniej się z Tobą skontaktować.</p></div></header><div class="profile-contact-options"><label class="profile-contact-option"><input type="checkbox" name="contactChat" ${profile.contactMessages!==false?'checked':''}><span class="profile-option-icon">${icon('messages-square')}</span><span class="profile-option-copy"><strong>Wiadomości</strong><small>Najpierw porozmawiajmy na RafRaf.</small></span><span class="profile-option-check">${icon('check')}</span></label><label class="profile-contact-option"><input type="checkbox" name="contactPhone" ${profile.contactPhone?'checked':''}><span class="profile-option-icon">${icon('phone')}</span><span class="profile-option-copy"><strong>Telefon</strong><small>Możemy umówić się na rozmowę.</small></span><span class="profile-option-check">${icon('check')}</span></label></div></section><section class="panel profile-section"><header class="profile-section-heading"><span>${icon('lock-keyhole')}</span><div><h2>Bezpieczeństwo konta</h2><p>Zmień swoje hasło.</p></div></header><div class="form-grid">${field('current-password','Obecne hasło','','password','autocomplete="current-password"')}${field('new-password','Nowe hasło','','password','minlength="8" maxlength="128" autocomplete="new-password"')}</div><button class="btn btn-secondary" type="button" id="change-password" style="margin-top:20px">Zmień hasło${icon('key-round')}</button></section><div class="profile-form-actions"><button class="btn btn-primary" type="submit">Zapisz zmiany${icon('check')}</button></div></form></div>`;
const typeTrigger=q('#profile-type-trigger'),typeOptions=q('#profile-type-options'),typeSelect=q('.profile-select');
const closeType=(focus=false)=>{typeOptions.hidden=true;typeTrigger.setAttribute('aria-expanded','false');if(focus)typeTrigger.focus();};
const openType=()=>{typeOptions.hidden=false;typeTrigger.setAttribute('aria-expanded','true');q('[aria-selected="true"]',typeOptions).focus();};
typeTrigger.addEventListener('click',()=>typeOptions.hidden?openType():closeType(true));
typeTrigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();openType();if(e.key==='Home')typeOptions.firstElementChild.focus();if(e.key==='End')typeOptions.lastElementChild.focus();}});
typeOptions.addEventListener('click',e=>{const option=e.target.closest('[data-profile-type]');if(!option)return;q('#profile-type').value=option.dataset.profileType;q('#profile-type-value').textContent=option.dataset.profileType;qa('[data-profile-type]',typeOptions).forEach(b=>b.setAttribute('aria-selected',String(b===option)));closeType(true);});
typeOptions.addEventListener('keydown',e=>{const options=qa('[data-profile-type]',typeOptions),index=options.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();closeType(true);}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();options[e.key==='Home'?0:e.key==='End'?options.length-1:(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus();}else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){const option=options.find(b=>b.dataset.profileType.toLocaleLowerCase('pl').startsWith(e.key.toLocaleLowerCase('pl')));if(option){e.preventDefault();option.focus();}}});
typeSelect.addEventListener('focusout',()=>queueMicrotask(()=>{if(!typeSelect.contains(document.activeElement))closeType();}));
document.addEventListener('click',e=>{if(!typeSelect.contains(e.target))closeType();},{signal:profileEvents.signal});
for(const id of ['#profile-photo-icon','#profile-photo-button'])q(id).addEventListener('click',()=>q('#profile-avatar').click());
q('#profile-email').readOnly=true;q('#change-password').addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{await API.request('/auth/password',{method:'POST',body:{currentPassword:q('#current-password').value,password:q('#new-password').value}});q('#current-password').value='';q('#new-password').value='';toast('Hasło zostało zmienione.');}catch(error){toast(error.message);}finally{button.disabled=false;}});
q('#profile-avatar').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;const button=q('#profile-photo-button');button.disabled=true;try{if(file.size>2*1024*1024)throw new Error('Wybierz zdjęcie do 2 MB.');const avatar=await API.upload(file);profile=(await API.request('/profile',{method:'PATCH',body:{...profile,avatar}})).profile;state.profile=profile;q('.profile-avatar .avatar').innerHTML=`<img src="${esc(avatar)}" alt="Twoje zdjęcie profilowe">`;syncShell();icons();toast('Zapisano zdjęcie profilowe.');}catch(error){toast(error.message)}finally{button.disabled=false;}});
q('#profile-form').addEventListener('submit',async event=>{event.preventDefault();const f=new FormData(event.target);const name=f.get('profile-name').trim();if(name.length<2){q('#profile-name').focus();return;}const button=event.target.querySelector('[type="submit"]');button.disabled=true;try{profile=(await API.request('/profile',{method:'PATCH',body:{...profile,name,type:f.get('profile-type'),phone:f.get('profile-phone').trim(),city:f.get('profile-city').trim(),bio:f.get('bio').trim(),contactMessages:f.has('contactChat'),contactPhone:f.has('contactPhone')}})).profile;state.profile=profile;syncShell();profilePage();icons();toast('Zapisano zmiany w profilu.');}catch(error){toast(error.message);button.disabled=false;}});}

function render(){syncShell();({overview,new:animalFormPage,listings:listingsPage,'lost-found':reportsPage,donations:donationPage,history:historyPage,messages:messagesPage,profile:profilePage}[view]||overview)();icons();}
function sidebar(open){document.body.classList.toggle('sidebar-open',open);q('#sidebar-backdrop').hidden=!open;q('#sidebar-toggle').setAttribute('aria-expanded',String(open));q('.dash-workspace').inert=open;if(open)q('.dash-nav a').focus();else q('#sidebar-toggle').focus();}
q('#sidebar-toggle').addEventListener('click',()=>sidebar(!document.body.classList.contains('sidebar-open')));q('#sidebar-backdrop').addEventListener('click',()=>sidebar(false));q('#sidebar-close').addEventListener('click',()=>sidebar(false));document.addEventListener('keydown',event=>{if(event.key==='Escape'&&q('#listing-sort')?.open){q('#listing-sort').open=false;q('#listing-sort summary').focus();}if(event.key==='Escape'&&document.body.classList.contains('sidebar-open'))sidebar(false);if(event.key==='Tab'&&document.body.classList.contains('sidebar-open')){const nodes=qa('a,button',q('#dashboard-sidebar'));const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});window.matchMedia('(min-width:901px)').addEventListener('change',event=>{if(event.matches&&document.body.classList.contains('sidebar-open'))sidebar(false);});
q('#action-dialog').addEventListener('click',event=>{if(event.target===q('#action-dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}});
document.addEventListener('click',async event=>{
const close=event.target.closest('[data-close-dialog]');if(close){q('#action-dialog').close();return;}
const sortPanel=q('#listing-sort');if(sortPanel?.open&&!sortPanel.contains(event.target))sortPanel.open=false;
const sort=event.target.closest('[data-listing-sort]');if(sort){listingSort=sort.dataset.listingSort;renderListingGrid();sortPanel.open=false;q('summary',sortPanel).focus();return;}
if(event.target.closest('[data-reset-listings]')){listingFilter='all';listingSearch='';q('#listing-search').value='';renderListingGrid();q('#listing-search').focus();return;}
const filter=event.target.closest('[data-listing-filter]');if(filter){listingFilter=filter.dataset.listingFilter;renderListingGrid();q(`[data-listing-filter="${listingFilter}"]`).focus({preventScroll:true});return;}
const historyButton=event.target.closest('[data-history-filter]');if(historyButton){historyFilter=historyButton.dataset.historyFilter;qa('[data-history-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===historyButton)));renderHistory();return;}
if(event.target.closest('[data-new-report]')){reportForm();return;}
const detail=event.target.closest('[data-report-detail]');if(detail){window.RafRafReports.detail(detail.dataset.reportDetail);return;}
const toggle=event.target.closest('[data-toggle-listing]');if(toggle){const item=listings().find(x=>x.id===toggle.dataset.toggleListing);if(!item)return;toggle.disabled=true;try{const status=item.status==='active'?'paused':'active';const {listing}=await API.request('/listings/'+item.id,{method:'PATCH',body:{status}});state.listings=state.listings.map(x=>x.id===item.id?listing:x);renderListingGrid();toast(status==='paused'?'Wstrzymano ogłoszenie.':'Opublikowano ogłoszenie.');}catch(error){toast(error.message);toggle.disabled=false;}return;}
const remove=event.target.closest('[data-delete-item]');if(remove){const kind=remove.dataset.kind;const item=(kind==='report'?reports():listings()).find(x=>x.id===remove.dataset.deleteItem);if(!item)return;openDialog(`<span class="tour-symbol">${icon('trash-2')}</span><h2 id="dialog-title">Usunąć to ogłoszenie?</h2><p>„${esc(item.name)}” zniknie z tego panelu. ${item.sample?'To przykładowa pozycja.':'Pozostałe wpisy zostaną zachowane.'}</p><div class="dialog-actions"><button class="btn btn-secondary" data-close-dialog>Zostaw</button><button class="btn btn-primary" id="confirm-remove">Usuń wpis</button></div>`);q('#confirm-remove').addEventListener('click',async event=>{event.target.disabled=true;try{await API.request('/listings/'+item.id,{method:'DELETE'});state.listings=state.listings.filter(x=>x.id!==item.id);state.reports=state.reports.filter(x=>x.id!==item.id);q('#action-dialog').close();render();toast('Usunięto ogłoszenie.');}catch(error){toast(error.message);event.target.disabled=false;}});return;}
const complete=event.target.closest('[data-complete-donation]');if(complete){const item=donations().find(x=>x.id===complete.dataset.completeDonation);if(!item)return;openDialog(`<span class="tour-symbol">${icon('hand-heart')}</span><h2 id="dialog-title">Karma już przekazana?</h2><p>Oznacz ${esc(item.amount)} kg karmy dla „${esc(item.recipient)}” jako przekazane.</p><div class="dialog-actions"><button class="btn btn-secondary" data-close-dialog>Jeszcze nie</button><button class="btn btn-primary" id="confirm-complete">Tak, przekazana${icon('check')}</button></div>`);q('#confirm-complete').addEventListener('click',async()=>{if(item.sample)state.sampleStatus[item.id]='complete';else state.donations=state.donations.map(x=>x.id===item.id?{...x,status:'complete'}:x);if(await persist()){q('#action-dialog').close();historyPage();icons();toast('Zaktualizowano historię pomocy.');}});return;}
const deleteDonation=event.target.closest('[data-delete-donation]');if(deleteDonation){const item=donations().find(x=>x.id===deleteDonation.dataset.deleteDonation);if(!item)return;openDialog(`<h2 id="dialog-title">Usunąć wpis z historii?</h2><p>${esc(item.recipient)} · ${esc(item.amount)} kg</p><div class="dialog-actions"><button class="btn btn-secondary" data-close-dialog>Zostaw</button><button class="btn btn-primary" id="confirm-delete-donation">Usuń wpis</button></div>`);q('#confirm-delete-donation').addEventListener('click',async()=>{if(item.sample)state.hiddenSamples.push(item.id);else {try{await API.request('/donations/'+item.id,{method:'DELETE'});}catch(error){toast(error.message);return;}state.donations=state.donations.filter(x=>x.id!==item.id);}if(await persist()){q('#action-dialog').close();historyPage();icons();toast('Usunięto wpis.');}});return;}
if(event.target.closest('[data-tour]')){startTour();return;}
if(event.target.closest('[data-tour-close]'))closeTour();
});
let tourIndex=0;let tourSteps=[];let tourReturnFocus;let tourScroll=0;
function startTour(){
if(!['overview','new','listings','lost-found'].includes(view)){location.href='/dashboard/?tour=1';return;}
if(q('#tour-dialog').open)return;
if(document.body.classList.contains('sidebar-open'))sidebar(false);
tourReturnFocus=document.activeElement;tourScroll=window.scrollY;
q('#appearance-panel').hidden=true;q('#appearance-trigger').setAttribute('aria-expanded','false');
q('#tour-dialog').classList.toggle('intake-tour',view==='new');
q('.tour-top>span').textContent=view==='new'?'Jak dodać zwierzaka':'Szybki przewodnik';
tourSteps=view==='lost-found'?[
['#report-tabs','Wybierz zgłoszenia','Pokaż wszystkie zgłoszenia albo tylko zaginione lub znalezione zwierzęta.','sliders-horizontal'],
['.rf-search','Znajdź zgłoszenie','Wyszukaj imię, miejscowość lub okolicę.','search'],
['#reports-grid','Wróć do szczegółów','Otwórz zgłoszenie, aby zobaczyć zdjęcia lub poprawić dane.','map-pin'],
['#primary-report','Dodaj zgłoszenie','Dodaj zdjęcia, miejsce i datę. Zapisz zgłoszenie w swoim panelu.','circle-plus']
]:view==='listings'?[
['#listing-tabs','Wybierz status','Pokaż wszystkie ogłoszenia albo wybrany status.','sliders-horizontal'],
['.listing-search','Znajdź ogłoszenie','Wyszukaj zwierzaka po imieniu, rasie lub miejscowości.','search'],
['#listing-grid','Zarządzaj ogłoszeniami','Edytuj szczegóły, wstrzymaj ogłoszenie lub usuń niepotrzebny szkic.','paw-print'],
['#primary-add','Dodaj zwierzaka','Zacznij nowe ogłoszenie od zdjęć.','circle-plus']
]:view==='new'?(q('#quick-animal-form')?[
['#intake-dropzone','Dodaj zdjęcia','Dodaj co najmniej 1 zdjęcie. Pierwsze będzie zdjęciem głównym.','images'],
['[data-field="intake-species"]','Sprawdź dane','Sprawdź gatunek i rasę rozpoznane ze zdjęcia. Każde pole możesz poprawić.','scan-line'],
['.intake-age-field','Podaj wiek','Wybierz liczbę lat i miesięcy.','calendar-days'],
['.intake-story-panel','Opisz zwierzaka','Wpisz opis lub kliknij mikrofon i mów po polsku.','mic'],
['.intake-actions','Sprawdź i zapisz','Otwórz podgląd lub zapisz szkic, aby wrócić do niego później.','file-check-2']
]:[
['.intake-photo-panel .intake-section-title','Twoje zdjęcia','Pierwsze zdjęcie jest zdjęciem głównym ogłoszenia.','images'],
['.intake-review','Sprawdź ogłoszenie','Przeczytaj szczegóły i opis. Przycisk „Edytuj” pozwala je poprawić.','eye'],
['#intake-save','Zapisz szkic','Zdjęcia i opis zostaną zachowane w Twoim panelu na Twoim koncie.','save']
]):[
['#welcome-banner','Witaj w swoim panelu.','W pięciu krótkich krokach pokażemy Ci, gdzie znaleźć najważniejsze funkcje RafRaf.','compass'],
['#dashboard-stats','Najważniejsze rzeczy w jednym miejscu.','Ogłoszenia, wiadomości, szkice i zapisane zwierzaki. Każdy kafelek prowadzi do odpowiedniej sekcji.','layout-dashboard'],
['#primary-add','Zacznij od jednego zwierzaka.','Dodaj podstawowe informacje, zdjęcia i opis. Gotowy szkic znajdziesz w swoich ogłoszeniach.','circle-plus'],
['#recent-listings','Twoje ogłoszenia, zawsze pod ręką.','Tutaj wrócisz do rozpoczętych ogłoszeń. Otwórz wybrany wpis, żeby uzupełnić jego szczegóły.','paw-print'],
['#setup-panel','Daj się lepiej poznać.','Uzupełnij profil i opowiedz o sobie. Do przewodnika możesz wrócić przyciskiem w nagłówku.','user-round']
];
tourIndex=0;document.body.classList.add('tour-open');q('#tour-dialog').showModal();showTour();
}
function showTour(){
const [selector,title,description,symbol]=tourSteps[tourIndex];
q('#tour-title').textContent=title;q('#tour-description').textContent=description;
q('#tour-step').textContent=`${tourIndex+1} / ${tourSteps.length}`;
q('#tour-progress-fill').style.width=`${(tourIndex+1)/tourSteps.length*100}%`;
q('#tour-symbol').innerHTML=icon(symbol);
q('#tour-prev').disabled=tourIndex===0;
q('#tour-next').innerHTML=(tourIndex===tourSteps.length-1?'Gotowe':'Dalej')+icon(tourIndex===tourSteps.length-1?'check':'arrow-right');
q('#tour-dots').innerHTML=tourSteps.map((_,index)=>`<span class="${index===tourIndex?'active':''}" aria-hidden="true"></span>`).join('');
icons();const target=q(selector);target?.scrollIntoView({block:innerWidth<=650?'start':'center',behavior:'instant'});if(innerWidth<=650)window.scrollBy({top:-q('.dash-topbar').offsetHeight-18,behavior:'instant'});positionTour();q('#tour-next').focus({preventScroll:true});
}
function positionTour(){
const dialog=q('#tour-dialog');if(!dialog.open)return;
const target=q(tourSteps[tourIndex][0]);if(!target)return;
const r=target.getBoundingClientRect(),gap=16,edge=16,header=q('.dash-topbar').getBoundingClientRect().bottom;
const top=Math.max(header+8,r.top-6),left=Math.max(8,r.left-6),right=Math.min(innerWidth-8,r.right+6);
const mobile=innerWidth<=650;const bottom=Math.min(mobile?innerHeight-dialog.offsetHeight-32:innerHeight-8,r.bottom+6);
const spotlight=q('#tour-spotlight');spotlight.hidden=false;
spotlight.style.cssText=`left:${left}px;top:${top}px;width:${right-left}px;height:${Math.max(24,bottom-top)}px;`;
const w=dialog.offsetWidth,h=dialog.offsetHeight;
let x=mobile?edge:Math.min(Math.max(edge,left),innerWidth-w-edge),y=mobile?innerHeight-h-edge:bottom+gap;
if(y+h>innerHeight-edge){if(top-h-gap>=header+edge)y=top-h-gap;else if(right+w+gap<=innerWidth-edge){x=right+gap;y=Math.max(header+edge,Math.min(top,innerHeight-h-edge));}else if(left-w-gap>=edge){x=left-w-gap;y=Math.max(header+edge,Math.min(top,innerHeight-h-edge));}else{y=innerHeight-h-edge;x=innerWidth-w-edge;}}
dialog.style.left=`${Math.max(edge,x)}px`;dialog.style.top=`${Math.max(edge,y)}px`;dialog.style.right='auto';dialog.style.bottom='auto';
}
function closeTour(){q('#tour-dialog').close();}
q('#tour-prev').addEventListener('click',()=>{if(tourIndex>0){tourIndex--;showTour();}});
q('#tour-next').addEventListener('click',()=>{if(tourIndex===tourSteps.length-1)closeTour();else{tourIndex++;showTour();}});
q('#tour-dialog').addEventListener('close',()=>{q('#tour-spotlight').hidden=true;document.body.classList.remove('tour-open');window.scrollTo({top:tourScroll,behavior:'instant'});tourReturnFocus?.focus({preventScroll:true});});
q('#tour-dialog').addEventListener('keydown',event=>{if(event.key==='ArrowRight'&&tourIndex<tourSteps.length-1){event.preventDefault();tourIndex++;showTour();}if(event.key==='ArrowLeft'&&tourIndex>0){event.preventDefault();tourIndex--;showTour();}});
window.addEventListener('resize',positionTour);window.addEventListener('scroll',positionTour,{passive:true});

render();
if(['overview','new'].includes(view)&&new URLSearchParams(location.search).get('tour')==='1')requestAnimationFrame(startTour);
})();
