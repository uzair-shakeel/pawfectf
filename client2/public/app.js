const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const isPetsPage = document.body.dataset.page === 'pets';
const homePetLimit = 10;
const mobileHomeCards = window.matchMedia('(max-width:600px)');
const petUrl = id => `/pets/${id}/`;
const filterFields = {species:'species',breed:'breed',location:'location',age:'age-filter',sex:'sex-filter',seller:'seller-filter',sort:'sort'};
const listingNoun = count => count === 1 ? 'ogłoszenie' : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? 'ogłoszenia' : 'ogłoszeń';
const catalogUrl = () => {
  const params = new URLSearchParams();
  Object.entries(filterFields).forEach(([key,id]) => {
    const value = $('#' + id).value.trim();
    if (value && value !== 'all' && value !== 'newest') params.set(key,value);
  });
  const query = params.toString();
  return '/pets/' + (query ? '?' + query : '');
};
const readFilterParams = () => {
  const params = new URLSearchParams(window.location.search);
  Object.entries(filterFields).forEach(([key,id]) => {
    const field = $('#' + id);
    const value = params.get(key);
    if (value !== null && (field.tagName !== 'SELECT' || Array.from(field.options).some(option => option.value === value))) field.value = value;
  });
};
const safe = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

let favorites = new Set();
window.RafRafAPI.me.then(async({user})=>{if(!user)return;try{favorites=new Set((await window.RafRafAPI.request('/favorites')).favorites);syncFavorites();document.dispatchEvent(new CustomEvent('rafraf:favorites-changed'));}catch{}});

let toastTimeout;
const modal = $('#modal');
const icons = () => {if (window.lucide) window.lucide.createIcons({attrs:{'aria-hidden':'true'}});};
const ageLabel = months => months==null||months===''?'—': months % 12 !== 0 || months===0 ? `${months} mies.` : months === 12 ? '1 rok' : months < 60 ? `${Math.floor(months / 12)} lata` : `${Math.floor(months / 12)} lat`;
const normal = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').trim();
const breedAliases = breed => {
  const value = normal(breed);
  const withoutParentheses = value.replace(/\s*\([^)]*\)/g,'').trim();
  return [...new Set([value,withoutParentheses,...value.split('/').map(part=>part.trim()),...(value.match(/\(([^)]+)\)/g)||[]).map(part=>part.slice(1,-1).trim())].filter(Boolean))];
};
const matchesBreed = (petBreed, selected) => {
  if (selected === 'all') return true;
  const petAliases = breedAliases(petBreed);
  if (selected === 'Inna rasa / typ') {
    const knownAliases = Array.from($('#breed').options)
      .map(option=>option.value)
      .filter(value=>value !== 'all' && value !== 'Inna rasa / typ')
      .flatMap(breedAliases);
    return !petAliases.some(alias=>knownAliases.includes(alias));
  }
  const selectedAliases = breedAliases(selected);
  return petAliases.some(alias=>selectedAliases.includes(alias));
};
const announce = message => {const toast = $('#toast');clearTimeout(toastTimeout);toast.textContent = message;toast.hidden = false;toastTimeout = setTimeout(() => {toast.hidden = true;}, 3500);};
const openModal = html => {$('#modal-content').innerHTML = html;if (!modal.open) modal.showModal();modal.scrollTop = 0;window.RafrafSelects?.init(modal);icons();};
const closeModal = () => modal.close();
$('#modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', event => {if (event.target === modal) {const rect = modal.getBoundingClientRect();if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeModal();}});
const syncFavorites = () => {
  $$('.favorite-count').forEach(element => {element.textContent = favorites.size;element.hidden = !favorites.size;});
  $$('[data-save]').forEach(button => {const selected = favorites.has(button.dataset.save);button.setAttribute('aria-pressed', String(selected));button.setAttribute('aria-label', `${selected ? 'Usuń z ulubionych' : 'Zapisz w ulubionych'}: ${pets.find(pet => pet.id === button.dataset.save)?.name || ''}`);});
};
const toggleFavorite = async id => {const added=!favorites.has(id);try{await window.RafRafAPI.request('/favorites',{method:'POST',body:{listingId:id,saved:added}});if(added)favorites.add(id);else favorites.delete(id);syncFavorites();document.dispatchEvent(new CustomEvent('rafraf:favorites-changed'));announce(added?'Zapisano ogłoszenie.':'Usunięto z zapisanych.');}catch(error){if(error.status===401)window.RafRafAPI.login();else announce(error.message);}};
const ageParts = months => {const label = ageLabel(months).split(' ');return {value:label[0].padStart(2,'0'),unit:label.slice(1).join(' ')};};
const sexIcon = sex => `<svg class="sex-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sex === 'Samiec' ? '<circle cx="9" cy="15" r="6"/><path d="m13.3 10.7 7.2-7.2M15 3.5h5.5V9"/>' : '<circle cx="12" cy="8" r="5"/><path d="M12 13v9M8 18h8"/>'}</svg>`;
const card = pet => {const age = ageParts(pet.age);const photos = pet.images || [`assets/pet-${pet.id}.jpg`];return `<article class="pet-card"><div class="pet-photo-wrap card-gallery" data-gallery aria-label="Zdjęcia: ${safe(pet.name)}"><a class="pet-photo-button gallery-viewport" href="${petUrl(pet.id)}" aria-label="Poznaj: ${safe(pet.name)}"><div class="gallery-track">${photos.map((src,index) => `<div class="gallery-slide" aria-hidden="${index !== 0}"><img src="${safe(src)}" alt="${safe(pet.name)} — ${safe(pet.breed)}, zdjęcie ${index+1}" loading="lazy" width="600" height="480" draggable="false"></div>`).join('')}</div></a>${photos.length > 1 ? `<button type="button" class="gallery-arrow gallery-prev" data-gallery-step="-1" aria-label="Poprzednie zdjęcie ${safe(pet.name)}"><i data-lucide="chevron-left"></i></button><button type="button" class="gallery-arrow gallery-next" data-gallery-step="1" aria-label="Następne zdjęcie ${safe(pet.name)}"><i data-lucide="chevron-right"></i></button><span class="gallery-counter" aria-live="polite" aria-atomic="true">1 / ${photos.length}</span>` : ''}<button class="pet-save" data-save="${pet.id}" aria-label="Zapisz w ulubionych: ${safe(pet.name)}" aria-pressed="${favorites.has(pet.id)}"><i data-lucide="heart"></i></button></div><div class="pet-content"><div class="pet-title-line"><a href="${petUrl(pet.id)}">${safe(pet.name)}</a></div><p class="pet-subtitle">${safe(pet.breed)}</p><div class="pet-specs"><div><span>Wiek</span><strong>${age.value}<small>${age.unit}</small></strong></div><div><span>Płeć</span><strong class="spec-word">${pet.sex}${sexIcon(pet.sex)}</strong></div></div><div class="pet-location-block"><i data-lucide="map-pin"></i><div><strong>${safe(pet.city)}</strong>${pet.region?`<span>${safe(pet.region)}</span>`:''}</div></div><div class="pet-footer"><span><i data-lucide="${pet.seller === 'private' ? 'house' : 'building-2'}"></i>${safe(pet.sellerName)}</span></div></div></article>`;};
const scrollResults = () => {const results = $('#ogloszenia');if (!results) {window.location.assign('/pets/');return;}results.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'start'});};
const renderPets = () => {
  const species = $('#species').value;
  const breed = $('#breed').value;
  const location = normal($('#location').value);
  const age = $('#age-filter').value;
  const sex = $('#sex-filter').value;
  const seller = $('#seller-filter').value;
  const sort = $('#sort').value;
  let filtered = pets.filter(pet => (species === 'all' || pet.species === species) && matchesBreed(pet.breed, breed) && (!location || location.split(/[\s,]+/).filter(Boolean).every(term => normal(pet.city + ' ' + pet.region).includes(term))) && (age === 'all' || (age === 'young' ? pet.age <= 12 : pet.age > 12)) && (sex === 'all' || pet.sex === sex) && (seller === 'all' || pet.seller === seller));
  if (sort === 'age-youngest') filtered.sort((a,b) => a.age - b.age);
  if (sort === 'age-oldest') filtered.sort((a,b) => b.age - a.age);
  const visible = isPetsPage ? filtered : filtered.slice(0,mobileHomeCards.matches ? 4 : homePetLimit);
  $('#pet-grid').innerHTML = visible.map(card).join('');
  $('#empty-state').hidden = filtered.length > 0;
  const changed = species !== 'all' || breed !== 'all' || location || age !== 'all' || sex !== 'all' || seller !== 'all';
  $('#results-summary').textContent = changed ? `Znaleziono: ${filtered.length} ${listingNoun(filtered.length)}.` : isPetsPage ? `${filtered.length} ${listingNoun(filtered.length)} do adopcji.` : 'Zwierzęta czekające na nowy dom.';
  if ($('#all-pets-link')) {
    $('#all-pets-link').href = catalogUrl();
    $('#all-pets-link').hidden = !filtered.length;
  }
  if (isPetsPage) {
    const nextUrl = catalogUrl() + window.location.hash;
    if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) history.replaceState(null,'',nextUrl);
  }
  const optionText = id => {const field = $('#' + id); return field?.selectedOptions?.[0]?.text || '';};
  const selectedFilters = [['breed',breed !== 'all' ? optionText('breed') : ''],['location',$('#location').value.trim()],['age-filter',age !== 'all' ? optionText('age-filter') : ''],['sex-filter',sex !== 'all' ? sex : ''],['seller-filter',seller !== 'all' ? optionText('seller-filter') : '']].filter(([,value])=>value);
  $('#active-filters').innerHTML = selectedFilters.map(([field,value])=>`<button type="button" data-remove-filter="${field}" aria-label="Usuń filtr: ${safe(value)}"><span>${safe(value)}</span><i data-lucide="x"></i></button>`).join('');
  $('#active-filters').hidden = !selectedFilters.length;
  $('#reset-search').hidden = !changed;
  $$('.category-nav [data-category]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category === species)));
  window.RafrafSelects?.sync();window.RafrafGallery?.init();syncFavorites();icons();
};
const resetFilters = () => {$('#species').value = 'all';$('#breed').value = 'all';$('#location').value = '';$('#age-filter').value = 'all';$('#sex-filter').value = 'all';$('#seller-filter').value = 'all';$('#sort').value = 'newest';renderPets();};
const applySearch = event => {event.preventDefault();if (!isPetsPage) {window.location.assign(catalogUrl());return;}renderPets();scrollResults();};
$('#search-form')?.addEventListener('submit', applySearch);
$('#sort')?.addEventListener('change', renderPets);
['#breed','#age-filter','#sex-filter','#seller-filter'].forEach(selector => $(selector)?.addEventListener('change', renderPets));
$('#location')?.addEventListener('input', renderPets);
if(document.querySelector('#location,#missing-location')){const pl=document.createElement('script');pl.src='/poland-locations.js';document.body.appendChild(pl);}
$('#reset-search')?.addEventListener('click', resetFilters);
$('#empty-reset')?.addEventListener('click', resetFilters);
const showFavorites = () => window.location.assign('/saved/');

const guides = {
  home:{label:'PIERWSZE DNI',title:'Nowy członek rodziny. Jak przygotować dom?',image:'guide-home.jpg',body:'<p>Pierwsze dni powinny być spokojne i przewidywalne. Zamiast pokazywać całe mieszkanie naraz, przygotuj jedną bezpieczną przestrzeń i pozwól zwierzakowi ją poznać.</p><h3>Zanim przyjedzie</h3><ul><li>Przygotuj legowisko, miski, odpowiednią karmę i miejsce do odpoczynku.</li><li>Schowaj przewody, środki czystości i drobne przedmioty. Zabezpiecz okna i balkon.</li><li>Ustal z domownikami zasady: miejsce spania, karmienie i sposób poznawania zwierzaka.</li><li>Zapytaj dotychczasowego opiekuna o karmę, rytm dnia i przedmioty, które pachną znajomo.</li></ul><h3>Pierwszy dzień</h3><p>Ogranicz gości i hałas. Nie wymuszaj kontaktu ani zabawy. Pozwól zwierzakowi samemu zbliżyć się do Ciebie i wycofać, gdy tego potrzebuje.</p><h3>Małe kroki, stały rytm</h3><p>Wprowadzaj nowe miejsca i sytuacje stopniowo. Obserwuj zachowanie, zachowuj powtarzalny plan dnia i omawiaj niepokojące zmiany z odpowiednim specjalistą.</p>'},
  adoption:{label:'PIERWSZE SPOTKANIE',title:'Najpierw poznajcie siebie.',image:'guide-dog.jpg',body:'<p>Zdjęcie jest początkiem znajomości. O dopasowaniu do Twojego domu powiedzą więcej rozmowa z opiekunem, obserwacja i spokojne spotkanie.</p><h3>Opowiedz o swojej codzienności</h3><p>Powiedz, ile czasu spędzasz poza domem, czy mieszkają z Tobą dzieci lub inne zwierzęta, jak wygląda otoczenie i ile ruchu możesz zapewnić.</p><h3>Pytania, które warto zadać</h3><ul><li>Jak wygląda typowy dzień zwierzaka?</li><li>Co lubi, czego się obawia i jak reaguje na nowe sytuacje?</li><li>Czy ma szczególne potrzeby lub znaną historię leczenia?</li><li>Jak odnajduje się w towarzystwie dzieci i innych zwierząt?</li><li>Jakie są warunki adopcji i czy możliwe są kolejne spotkania?</li></ul><h3>Nie musisz decydować od razu</h3><p>Daj sobie czas. Dobry opiekun również będzie chciał dowiedzieć się, czy może powierzyć Ci zwierzaka i czy jego potrzeby będą spełnione.</p>'},
  cat:{label:'KOCI ŚWIAT',title:'Po kociemu, czyli powoli.',image:'guide-cat.jpg',body:'<p>Dla kota zmiana otoczenia to duże wydarzenie. Niektóre koty od razu chcą wszystko sprawdzić, inne potrzebują dłuższego odpoczynku w kryjówce.</p><h3>Zacznij od jednego pokoju</h3><p>Zapewnij spokojną przestrzeń z kryjówką, drapakiem, kuwetą oraz jedzeniem i wodą umieszczonymi z dala od kuwety. Zabezpiecz okna przed przyjazdem kota.</p><h3>Kontakt na jego zasadach</h3><p>Usiądź w pobliżu i pozwól kotu podejść. Nie wyciągaj go z kryjówki. Krótkie, spokojne spotkania pomagają zbudować poczucie bezpieczeństwa.</p><h3>Nowe terytorium krok po kroku</h3><p>Udostępniaj kolejne pomieszczenia, gdy kot zacznie swobodnie poruszać się po swojej bazie. Poznawanie innych zwierząt wymaga osobnego, stopniowego procesu.</p><h3>Znana rutyna pomaga</h3><p>Zapytaj opiekuna o dotychczasową karmę, żwirek i ulubione zabawy. Przewidywalne pory karmienia i spokojne otoczenie pomagają w adaptacji.</p>'},
  checklist:{label:'LISTA PYTAŃ',title:'Przed pierwszym „cześć”.',body:'<p>Zapisz tę listę i zabierz ją na rozmowę z opiekunem.</p><ol><li>Jaki jest wiek zwierzaka i skąd do Was trafił?</li><li>Jak wygląda jego codzienny rytm, dieta i potrzeby ruchowe?</li><li>Jakie dokumenty i informacje o zdrowiu są dostępne?</li><li>Jak reaguje na obcych ludzi, dzieci i inne zwierzęta?</li><li>Jak znosi samotność, podróż i nowe otoczenie?</li><li>Co go uspokaja, a co wywołuje stres?</li><li>Jakie są warunki przekazania, umowy i ewentualnych opłat?</li><li>Co warto zabrać ze sobą w dniu odbioru?</li></ol><h3>Opowiedz też o sobie</h3><p>Opiekun może pomóc ocenić dopasowanie, jeśli zna Twoją sytuację mieszkaniową, doświadczenie, rytm dnia i oczekiwania.</p>'},
  safe:{label:'ŚWIADOMY WYBÓR',title:'Dobry wybór zaczyna się od pytań.',body:'<p>Nie podejmuj decyzji wyłącznie na podstawie zdjęć. Poznaj zwierzaka oraz osobę lub organizację, która się nim opiekuje.</p><h3>Sprawdź informacje</h3><p>Porównaj opis z tym, co widzisz podczas spotkania. Poproś o wyjaśnienie niejasności i obejrzenie dostępnej dokumentacji.</p><h3>Zobacz warunki i porozmawiaj</h3><p>Zapytaj o historię zwierzaka, jego codzienność i potrzeby. Ustal szczegóły przekazania, dokumenty oraz ewentualne opłaty przed podjęciem decyzji.</p><h3>Daj sobie czas</h3><p>Presja na natychmiastową decyzję nie pomaga w wyborze towarzysza na lata. Jeśli coś budzi wątpliwości, zatrzymaj się i wyjaśnij je przed kolejnym krokiem.</p>'}
};
const showGuide = id => {const guide = guides[id];if (!guide) return;openModal(`${guide.image ? `<img class="detail-hero" src="assets/${guide.image}" alt="Zwierzak w codziennym otoczeniu">` : ''}<span class="eyebrow">${guide.label}</span><h2 class="modal-heading">${guide.title}</h2><div class="article-body">${guide.body}</div><div class="detail-actions"><button class="button button-primary" data-close-results>Poznaj zwierzaki<i data-lucide="arrow-right"></i></button></div>`);};
const showAccount = () => window.location.assign('/dashboard/');
const showDrafts=()=>location.assign('/dashboard/listings/');
const showAdd=id=>location.assign('/dashboard/new/?edit='+encodeURIComponent(id||''));
document.addEventListener('click', async event => {
  const button = event.target.closest('button, a');if (!button) return;
  if (button.hasAttribute('data-remove-filter')) {const field = $('#' + button.dataset.removeFilter);if (field) field.value = field.tagName === 'SELECT' ? 'all' : '';renderPets();}
  else if (button.hasAttribute('data-category')) {if (!$('#search-form')) {window.location.assign('/pets/?species=' + encodeURIComponent(button.dataset.category));return;}const inSearch = !!button.closest('.search-workbench');if (!inSearch) resetFilters();$('#species').value = button.dataset.category;if (!inSearch && !isPetsPage) {window.location.assign(catalogUrl());return;}renderPets();if (!inSearch) scrollResults();}
  else if (button.hasAttribute('data-adoption-filter')) {if (!isPetsPage) {window.location.assign('/pets/');return;}resetFilters();scrollResults();}
  else if (button.hasAttribute('data-seller')) {resetFilters();$('#seller-filter').value = button.dataset.seller;if (!isPetsPage) {window.location.assign(catalogUrl());return;}renderPets();scrollResults();}
  else if (button.hasAttribute('data-save')) toggleFavorite(button.dataset.save);
  else if (button.hasAttribute('data-pet')) window.location.assign(petUrl(button.dataset.pet));
  else if (button.classList.contains('favorites-trigger') || button.hasAttribute('data-favorites')) {event.preventDefault();showFavorites();}
  else if (button.hasAttribute('data-guide')) showGuide(button.dataset.guide);
  else if (button.hasAttribute('data-account')) showAccount();
  else if (button.hasAttribute('data-add')) window.location.assign('/dashboard/new/');
  else if (button.hasAttribute('data-drafts')) showDrafts();
  else if (button.hasAttribute('data-edit-draft')) showAdd(button.dataset.editDraft);
  else if (button.hasAttribute('data-close-results')) {closeModal();scrollResults();}
  else if (button.hasAttribute('data-share')) {
    const pet = pets.find(item => item.id === button.dataset.share);
    const url = `${location.origin}${petUrl(pet.id)}`;
    try {await navigator.clipboard.writeText(url);announce('Skopiowano link do ogłoszenia.');} catch {openModal(`<h2 class="modal-heading">Udostępnij ${safe(pet.name)}</h2><p class="modal-intro">Skopiuj adres ogłoszenia.</p><input class="share-url" value="${safe(url)}" aria-label="Link do ogłoszenia" readonly style="width:100%;padding:13px;border:1px solid #d9e1ed;border-radius:8px;font-size:14px">`);$('.share-url').select();}
  }
});
const menuButton = $('#menu-button');
const mobileMenu = $('#mobile-menu');
const setMobileMenu = (open, restoreFocus = false) => {
  mobileMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
  document.body.classList.toggle('mobile-menu-open', open);
  $$('main,.site-footer,.mobile-bottom-nav').forEach(element => {element.inert = open;});
  if (open) window.RafrafSelects?.close();
  if (restoreFocus) menuButton.focus({preventScroll:true});
};
menuButton.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));
$$('#mobile-menu a,#mobile-menu button').forEach(link => link.addEventListener('click', () => setMobileMenu(false)));
document.addEventListener('pointerdown', event => {
  if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuButton.contains(event.target)) setMobileMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) {event.preventDefault();setMobileMenu(false, true);}
});
window.matchMedia('(min-width:901px)').addEventListener('change', event => {if(event.matches) setMobileMenu(false);});
const hashPet = () => {const match = location.hash.match(/^#zwierzak-([a-z]+)$/);if (match && pets.some(pet => pet.id === match[1])) window.location.replace(petUrl(match[1]));};
const newsletterForm = $('#newsletter-form');
if (newsletterForm) {
  const email = $('#newsletter-email');
  const error = $('#newsletter-error');
  newsletterForm.addEventListener('submit', event => {
    event.preventDefault();
    email.value = email.value.trim();
    if (!email.value || !email.validity.valid) {
      error.textContent = 'Podaj poprawny adres e-mail.';
      error.hidden = false;
      email.setAttribute('aria-invalid','true');
      email.focus();
      return;
    }
    error.hidden = true;
    email.removeAttribute('aria-invalid');
    const body = `Chcę dołączyć do newslettera RafRaf.\n\nMój adres e-mail: ${email.value}\n\nProszę o potwierdzenie zapisu.`;
    window.location.href = `mailto:support@rafraf.pl?subject=${encodeURIComponent('Newsletter RafRaf — prośba o zapis')}&body=${encodeURIComponent(body)}`;
  });
  email.addEventListener('input', () => {error.hidden = true;email.removeAttribute('aria-invalid');});
}
window.addEventListener('hashchange', hashPet);
if ($('#search-form')) {readFilterParams();renderPets();}
mobileHomeCards.addEventListener('change', () => {if (document.body.dataset.page === 'home') renderPets();});
if ($('#related-pets')) {const current = pets.find(pet => pet.id === document.body.dataset.petId);const related = pets.filter(pet => pet.id !== current?.id).sort((a,b) => Number(b.species === current?.species) - Number(a.species === current?.species)).slice(0,5);$('#related-pets').innerHTML = related.map(card).join('');}
window.RafrafGallery?.init();syncFavorites();icons();hashPet();


