(() => {
const speciesNames={dog:'Pies',cat:'Kot',small:'Małe zwierzę',bird:'Ptak',other:'Inne zwierzę'};
const breedLists={
"dog":["Kundelek / mieszaniec","Akita","Akita amerykańska","Alaskan malamute","American bully","Amstaff","Basenji","Basset hound","Beagle","Bernardyn","Berneński pies pasterski","Biały owczarek szwajcarski","Bichon frise","Biewer terrier","Bokser","Bolończyk","Border collie","Boston terrier","Buldog amerykański","Buldog angielski","Buldog francuski","Bulterier","Bulterier miniaturowy","Cane corso","Cavalier king charles spaniel","Chart polski","Chihuahua","Chow chow","Cocker spaniel angielski","Czarny terier rosyjski","Dalmatyńczyk","Doberman","Dog argentyński","Dog niemiecki","Dogue de Bordeaux","Foksterier szorstkowłosy","Golden retriever","Gończy polski","Grzywacz chiński","Hawańczyk","Hovawart","Husky syberyjski","Jack russell terrier","Jamnik","Labrador retriever","Lagotto romagnolo","Leonberger","Maltańczyk","Mastif tybetański","Mops","Nowofundland","Ogar polski","Owczarek australijski","Owczarek belgijski","Owczarek kaukaski","Owczarek niemiecki","Owczarek szetlandzki","Owczarek szkocki długowłosy","Pekińczyk","Pinczer miniaturowy","Pitbull","Polski owczarek nizinny","Polski owczarek podhalański","Polski spaniel myśliwski","Posokowiec bawarski","Pudel","Rottweiler","Samojed","Seter irlandzki","Shiba inu","Shih tzu","Staffordshire bull terrier","Sznaucer","Szpic miniaturowy (pomeranian)","West highland white terrier","Whippet","Wyżeł weimarski","Wyżeł węgierski krótkowłosy","Yorkshire terrier","Inna rasa / typ"],
"cat":["Kot domowy","Cornish rex","Devon rex","Kot abisyński","Kot bengalski","Kot birmański","Kot brytyjski długowłosy","Kot brytyjski krótkowłosy","Kot egzotyczny","Kot europejski","Kot norweski leśny","Kot orientalny","Kot perski","Kot rosyjski niebieski","Kot syberyjski","Kot syjamski","Maine coon","Ragdoll","Sfinks"],
"small":["Chomik","Fretka","Koszatniczka","Królik","Mysz","Myszoskoczek","Szczur","Szynszyla","Świnka morska"],
"bird":["Ara","Gołąb","Kakadu","Kanarek","Kogut","Kura","Lorysa","Nierozłączka","Nimfa","Papuga falista","Papuga żako","Zeberka"],
"other":["Jaszczurka","Koza","Koń","Kuc","Osioł","Owca","Ryba","Wąż","Świnia","Żółw"]
};
function breedOptions(species,current=''){
const list=[...(breedLists[species]||[])];
if(species&&!list.includes('Inna rasa / typ'))list.push('Inna rasa / typ');
if(current&&!list.includes(current))list.push(current);
return list;
}
function initialData(profile={},editing){
const data={name:'',species:'',breed:'',age:'',sex:'',city:profile.city||'',description:'',phone:profile.phone||'',...editing};
const useProfile=!editing||!data.city?.trim()||['profile','photo'].includes(data.locationSource);
if(useProfile){data.city=profile.city||'';data.locationSource=data.city?'profile':'';}
else data.locationSource=data.locationSource==='manual'||data.city!==profile.city?'manual':'profile';
delete data.photoLocations;
if(!['Samica','Samiec'].includes(data.sex))data.sex='';
return data;
}
function ageFromParts(years,months){
if(years===''&&months==='')return '';
const y=Number(years||0),m=Number(months||0);
if(!Number.isInteger(y)||!Number.isInteger(m)||y<0||y>50||m<0||m>11||y*12+m>600)return null;
return y*12+m;
}
function splitAge(value){
if(value===''||value==null||!Number.isInteger(Number(value))||Number(value)<0||Number(value)>600)return {years:'',months:''};
return {years:String(Math.floor(Number(value)/12)),months:String(Number(value)%12)};
}
function suggest(predictions,labels){
const scores={};
for(const p of predictions){const label=labels[p.id];if(label)scores[label.species]=(scores[label.species]||0)+p.probability;}
const ranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]);
if(!ranked.length||ranked[0][1]<.65||(ranked[1]&&ranked[0][1]-ranked[1][1]<.25))return null;
const [species,confidence]=ranked[0];
const best=predictions.filter(p=>labels[p.id]?.species===species).sort((a,b)=>b.probability-a.probability)[0];
const breed=best.probability>=.45?labels[best.id].breed||'':'';
return {species,breed,confidence};
}
function ageMonths(value,unit){
if(unit==='unknown'||String(value).trim()==='')return '';
const number=Number(value);
if(!Number.isFinite(number)||number<0)return null;
const months=unit==='years'?number*12:number;
if(months>600||!Number.isInteger(months))return null;
return months;
}
function ageLabel(value){
if(value===''||value==null)return 'Wiek nieznany';
const n=Number(value),years=Math.floor(n/12),months=n%12;
const yearText=years===1?'rok':years%10>=2&&years%10<=4&&(years%100<12||years%100>14)?'lata':'lat';
return [years?`${years} ${yearText}`:'',months||!years?`${months} mies.`:''].filter(Boolean).join(' ');
}
function appendSpeech(current,chunk,max=3000){
const base=String(current||'').trimEnd(),words=String(chunk||'').trim();
return (base+(base&&words?' ':'')+words).slice(0,max);
}
function speechResult(current,results,processed){
let text=current,interim='';
for(let index=0;index<results.length;index++){
const result=results[index];
if(result.isFinal&&!processed.has(index)){processed.add(index);text=appendSpeech(text,result[0].transcript);}
else if(!result.isFinal)interim+=result[0].transcript+' ';
}
return {text,interim:interim.trim()};
}
function validate(data){
const errors={};
if(!['Samica','Samiec'].includes(data.sex))errors.sex='Wybierz płeć zwierzaka.';
if((data.images?.length||0)<1)errors.photos='Dodaj co najmniej 1 zdjęcie.';
if(!speciesNames[data.species])errors.species='Wybierz gatunek zwierzaka.';
if(data.age===null)errors.age='Wybierz prawidłową liczbę lat i miesięcy.';
if(String(data.city||'').trim().length<2)errors.city='Podaj miejscowość.';
if(String(data.description||'').trim().length<20)errors.description='Napisz lub podyktuj co najmniej 20 znaków.';
return errors;
}
function draft(data,id){
return {...data,id,phone:String(data.phone||'').trim(),name:String(data.name||'').trim()||`${speciesNames[data.species]||'Zwierzę'} do adopcji`,photo:data.images?.[0]||'',kind:'adoption',status:'draft',age:data.age??'',updatedAt:new Date().toISOString()};
}
window.RafRafIntakeCore={suggest,ageMonths,ageFromParts,splitAge,ageLabel,initialData,breedOptions,appendSpeech,speechResult,validate,draft,speciesNames};
})();
