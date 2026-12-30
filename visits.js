const params = new URLSearchParams(location.search);
const reviewStart=params.get('demo')==='review';
export const preview=params.get('review');
export const scenario=params.get('case');
export const clinicExample=id=>id==='v1'&&preview==='clinic'?scenario:null;
export const ycDemo=['yc','calendar','repeat','clinic','grooming','map'].includes(preview);
export const historyDemo=params.get('review')==='history';
export const filters={service:'',order:'desc',upcomingOrder:'desc'};
export function clearHistory(){Object.assign(filters,{service:'',order:'desc',upcomingOrder:'desc'})}
const modes = ['none','one','two','many','past'];
const variants = ['rail','tiles','card','header','below'];
export const installed=!historyDemo&&!ycDemo&&(params.get('app')==='visits'||(!params.has('state')&&!params.has('v')&&!params.has('visits')));
export const variant = !installed && variants.includes(params.get('v')) ? params.get('v') : 'rail';
const cacheKey='demo-FcHkABzZ-appointments-v5';
const upcoming=[
 ['29 декабря, 14:00','Груминг','Севастопольский проспект, 28 к2','','grooming','g1'],
 ['30 декабря, 08:00','Приём в клинике','Раменское, ул. Дергаевская, 34','','vet247','v1'],
 ['28 декабря, 10:20','Ветеринар онлайн','Онлайн-консультация','','vet-online','o1']
];
const historyRows=[
 ['10 декабря, 12:00','Приём в клинике','Завершена','','vet247','h1'],
 ['3 декабря, 17:30','Груминг','Запись отменена','','grooming','h2'],
 ['21 ноября, 15:00','Приём в клинике','Завершена','','vet247',params.get('record')==='report'?'report':'h3']
];
let mode, future, past, changes=[];
export let pending=null;
function setMode(value){
  mode=value==='many'||modes.includes(value)?value:'two';
  future=upcoming.slice(0,({none:0,past:0,one:1,two:2,many:3})[mode]);
  if(clinicExample('v1')==='pair')future=[['29 декабря, 14:30',...upcoming[1].slice(1)]]
  future.sort((a,b)=>a[0].localeCompare(b[0]));past=mode==='none'?[]:historyRows.slice();
  changes=[];pending=null;
}
function persist(){
  if(!installed||reviewStart)return;
  try{localStorage.setItem(cacheKey,JSON.stringify({mode,changes,pending}))}catch{}
}
export const lookup=id=>[...future,...past].find(r=>r[5]===id);
export const previous=id=>past.some(r=>r[5]===id);
export const opensHistory=()=>!future.length && !!past.length;
const slots = [
  '25 декабря, 11:00','27 декабря, 16:30','29 декабря, 13:00','31 декабря, 12:00',
  ...[29,30,31].flatMap(day=>['10:00','12:30','15:00','17:30'].map(t=>day+' декабря, '+t))
]
const minutes=t=>Number(t.slice(-5,-3))*60+Number(t.slice(-2))
export function available(channel){
  const length=channel==='grooming'?90:60
  return slots.filter(t=>!future.some(([start,,,,key])=>
    parseInt(t)===parseInt(start) && minutes(t)<minutes(start)+(key==='grooming'?90:60)
    && minutes(start)<minutes(t)+length))
}

function apply(op){
  const {kind,id,time,channel}=op;
  const item=lookup(id),base=upcoming.find(r=>r[4]===channel);
  if(!base||!['new','move','cancel'].includes(kind))return;
  if(kind!=='new'&&(!item||previous(id)||item[4]!==channel))return;
  if(kind!=='cancel'&&(!time||!available(channel).includes(time)))return;
  const row=kind==='new'?[...base]:[...item];
  if(kind==='new'){row[5]='d'+changes.length;row[3]=item?.[3]||''}
  else future=future.filter(r=>r[5]!==id);
  if(kind==='cancel'){row[2]=channel==='vet-online'?'Отменена':'Запись отменена';past.push(row)}
  else{row[0]=time;future.push(row)}
  const byTime=(a,b)=>a[0].localeCompare(b[0],'ru',{numeric:true});
  future.sort(byTime);
  const month=r=>['октября','ноября','декабря'].findIndex(m=>r[0].includes(m));
  past.sort((a,b)=>month(b)-month(a)||byTime(b,a));
  changes.push(op);
  return row[5];
}
export function enqueue(op){pending=op;persist()}
export function confirmUpdate(){
  if(!pending)return;
  const id=apply(pending);pending=null;persist();return id;
}
setMode(reviewStart?'none':params.get('visits')??(installed?'none':'two'));
if(historyDemo&&params.has('test')){
  const channel={'cancel-vet':'vet247','cancel-online':'vet-online'}[params.get('record')];
  const visit=future.find(r=>r[4]===channel);
  if(visit)apply({kind:'cancel',id:visit[5],channel});
}
if(historyDemo&&scenario==='empty')past=past.filter(r=>r[4]!=='grooming');
if(installed&&!reviewStart){
  try{
    const old=JSON.parse(localStorage.getItem(cacheKey));
    if(old){
      setMode(old.mode);
      old.changes.forEach(apply);
      const op=old.pending;
      if(op && upcoming.some(r=>r[4]===op.channel) && ['move','cancel','new'].includes(op.kind) &&
        (op.kind==='cancel'||available(op.channel).includes(op.time))) pending=op;
    }
  }catch{setMode('none')}
}
export function nextDemo(){
  setMode(modes[(modes.indexOf(mode)+1)%modes.length]);
  persist();
  if(!installed){
    const url=new URL(location.href);
    url.searchParams.set('visits',mode);
    history.replaceState(null,'',url);
  }
  return {none:'Нет записей',one:'1 предстоящая запись',two:'2 предстоящие записи',many:'3 предстоящие записи',past:'Только прошедшие записи'}[mode];
}
export const headerLink = '<button class="visit-link" data-act="visits">Мои записи</button>';
function line([time,title,note,name,icon,id], pets){
  return `<div class="visit-line"><img width="40" height="40" src="icons/srv-${icon}.svg" alt=""><div><strong>${time}</strong><span>${title}${name && pets.some(p=>p.name===name)?' · '+name:''}</span><small>${note}${id==='report'?' · Заключение PDF':''}</small></div></div>`;
}
export function entry(pets){
  const first = future[0];
  return `<button class="visit-entry" data-act="visits"><span class="visit-head"><strong>${first?'Ближайшая запись':'Мои записи'}</strong><span>${first?'Мои записи':'Открыть'}</span></span>${first?line(first,pets):''}</button>`;
}
export const data={
 grooming:['Английский бульдог экспресс линька','3 500 ₽','Ким Вера Борисовна','Грумер',90,'Салон «Четыре Лапы»',upcoming[0][2],'4 отзыва'],
 vet247:['Первичный приём стоматолога','2 000 ₽','Широков Игорь Владимирович','Ветеринарный врач',60,'Ветцентр «Четыре Лапы»',upcoming[1][2],'1 отзыв','+7 495 186-18-34'],
 'vet-online':['Онлайн-консультация','1 450 ₽','Палаткин Дмитрий Алексеевич','Терапевт',0,'Ветси','Онлайн-консультация','15 отзывов']
}
export function range(t,k,id){
 const d=clinicExample(id)==='pair'?105:data[k][4], [h,m]=t.slice(-5).split(':').map(Number),end=h*60+m+d;
 return d?t+'–'+[Math.floor(end/60),end%60].map(n=>String(n).padStart(2,'0')).join(':'):t+' (UTC+4)'
}
export function badge(r){
 const s=previous(r[5])?r[2]:'Вы записаны';
 return `<span class="vbadge ${s==='Завершена'?'done':previous(r[5])?'off':''}">${s}</span>`
}
function visitCard(r,rail=false){
 const [t,title,,,k,id]=r, [_,cost,,,,,place]=data[k]
 const sample=clinicExample(id)
 return `<button class="vrow ${rail?'rail-card rail-visit':'visit-item'}" data-act="${rail?'visit-preview':'details'}" data-id="${id}" data-channel="${k}">
 <img src="icons/srv-${k}.svg" alt="" width="40" height="40">
 <span class="vcopy"><span class="vline">${badge(r)}<img src="icons/arrow-right-16.svg" width="16" alt=""></span>
 <span class="vline"><b>${title}</b>${rail||sample==='missing'?'':'<b>'+(sample==='pair'?'3 200 ₽':cost)+'</b>'}</span>
 <span>${sample==='missing'?t:range(t,k,id)}</span><small>${place}</small></span></button>`
}
export function recovery(){
 return `<div class="visit-recovery" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="error-title">
 <div class="visit-error-sheet">
 <img src="img/visit-error.png" width="200" height="200" alt="">
 <h2 id="error-title">Что-то пошло не так?</h2>
 <p>Обновите или попробуйте<br>зайти позже, мы уже чиним</p>
 <button class="btn-primary" data-act="reload-visits"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M5.44724 6.50865L6.78461 6.09415C6.88999 6.06152 7.0007 6.05023 7.11039 6.06091C7.22009 6.0716 7.32664 6.10405 7.42394 6.15643C7.52125 6.2088 7.60742 6.28006 7.67752 6.36615C7.74763 6.45223 7.8003 6.55146 7.83252 6.65815C7.86475 6.76484 7.87591 6.87692 7.86535 6.98797C7.85479 7.09903 7.82274 7.20689 7.771 7.30541C7.71927 7.40392 7.64888 7.49116 7.56385 7.56213C7.47882 7.6331 7.38081 7.68642 7.27542 7.71905L4.06624 8.71285C3.96079 8.74549 3.85003 8.75676 3.74029 8.74603C3.63054 8.7353 3.52396 8.70278 3.42663 8.65032C3.32931 8.59786 3.24316 8.52649 3.17309 8.4403C3.10303 8.35411 3.05044 8.25478 3.01832 8.148L2.03668 4.89904C2.00446 4.79234 1.9933 4.68027 2.00386 4.56921C2.01441 4.45815 2.04647 4.35029 2.0982 4.25178C2.14994 4.15326 2.22033 4.06603 2.30536 3.99505C2.39039 3.92408 2.4884 3.87076 2.59378 3.83813C2.80662 3.77224 3.0366 3.79464 3.23312 3.90041C3.42964 4.00618 3.57661 4.18666 3.6417 4.40214L4.01086 5.62612C6.03118 2.47569 10.0391 1.12089 13.5973 2.59715C14.6614 3.03873 15.617 3.71101 16.3969 4.56671C17.1767 5.42241 17.7619 6.44073 18.1112 7.55002C18.147 7.65688 18.1614 7.76989 18.1536 7.88245C18.1458 7.99501 18.1159 8.10487 18.0656 8.2056C18.0154 8.30634 17.9459 8.39594 17.8611 8.46916C17.7763 8.54239 17.6779 8.59777 17.5717 8.63208C17.4655 8.66639 17.3537 8.67893 17.2427 8.66898C17.1316 8.65903 17.0237 8.62679 16.9251 8.57413C16.8265 8.52147 16.7393 8.44946 16.6685 8.36229C16.5977 8.27513 16.5448 8.17456 16.5129 8.06646C16.1584 6.93962 15.4964 5.93725 14.6032 5.17509C13.71 4.41293 12.6221 3.92207 11.4651 3.75918C10.3081 3.59629 9.12924 3.76801 8.06455 4.25452C6.99985 4.74103 6.09278 5.52248 5.44807 6.50865H5.44724ZM15.7896 13.4695L14.3004 13.8458C14.1926 13.8757 14.0799 13.8835 13.9691 13.8688C13.8582 13.854 13.7514 13.817 13.6549 13.7598C13.5583 13.7026 13.4741 13.6265 13.4071 13.5359C13.34 13.4453 13.2915 13.3421 13.2645 13.2322C13.2374 13.1224 13.2323 13.0082 13.2494 12.8963C13.2666 12.7845 13.3057 12.6772 13.3643 12.5809C13.423 12.4845 13.5001 12.401 13.5911 12.3352C13.6822 12.2695 13.7852 12.2228 13.8943 12.198L16.9508 11.4258C17.1101 11.3491 17.2892 11.3254 17.4626 11.3579C17.6297 11.3801 17.7863 11.4528 17.912 11.5664C18.0377 11.6801 18.1267 11.8294 18.1674 11.9949L18.9795 15.2906C19.0276 15.5071 18.9902 15.734 18.8752 15.9229C18.7602 16.1117 18.5767 16.2475 18.3641 16.3012C18.1514 16.3549 17.9265 16.3223 17.7373 16.2103C17.5482 16.0982 17.4098 15.9157 17.3519 15.7017L17.075 14.5788C16.2672 15.7557 15.1608 16.6903 13.8723 17.284C12.5839 17.8778 11.1612 18.1087 9.75398 17.9525C8.34679 17.7964 7.00725 17.2589 5.87648 16.3967C4.7457 15.5344 3.86555 14.3794 3.32875 13.0533L3.11061 12.5148C3.06885 12.4115 3.04759 12.301 3.04803 12.1894C3.04847 12.0779 3.07062 11.9675 3.11319 11.8646C3.15577 11.7617 3.21795 11.6683 3.29618 11.5898C3.37441 11.5112 3.46715 11.449 3.56913 11.4067C3.77507 11.3214 4.00607 11.3223 4.21133 11.4093C4.31296 11.4525 4.40521 11.5154 4.48281 11.5946C4.56041 11.6738 4.62185 11.7677 4.66361 11.8709L4.88175 12.4086C5.30943 13.4651 6.01398 14.3833 6.91936 15.0641C7.82475 15.745 8.89659 16.1625 10.0192 16.2718C11.1419 16.3811 12.2727 16.1779 13.2896 15.6842C14.3065 15.1905 15.171 14.425 15.7896 13.4704V13.4695Z" fill="#FEFEFE"/>
</svg>
Обновить</button>
 <button class="btn-primary" data-act="error-back">Вернуться назад</button>
 </div></div>`
}
export function list(pets,history,focus){
 const source=history?past:future
 const rows=source.filter(r=>!filters.service||r[4]===filters.service)
 if(history?filters.order==='asc':filters.upcomingOrder==='desc')rows.reverse()
 const chip=(k,title)=>`<button data-act="service-filter" ${source.length?'':'disabled'} data-key="${k}" aria-pressed="${source.length>0&&filters.service===k}">${title}${source.length?'':'<svg aria-hidden="true" class="tag-outline"><rect x=".75" y=".75" rx="19.25"/></svg>'}</button>`
 const tools=`<div class="visit-tools">
 <button data-act="sort-open" ${rows.length<2?'disabled':''} aria-label="Сортировка"><svg viewBox="0 0 24 24"><path d="M7 5v14m-3-3 3 3 3-3M17 19V5m-3 3 3-3 3 3"/></svg></button>
 ${chip('','Все')+chip('grooming','Груминг')+chip('vet247','Ветцентр')+([...past,...future].some(r=>r[4]==='vet-online')?chip('vet-online','Онлайн'):'')}</div>`
 const empty=source.length?'Нет записей по этой услуге':history?'Прошедших записей нет':'Предстоящих записей нет'
 return tools+`<div class="vsegment"><button data-act="future-visits" aria-pressed="${!history}">Предстоящие</button><button data-act="history-visits" aria-pressed="${history}">Прошедшие</button></div><div class="vstack">${rows.map(r=>visitCard(r)).join('')||`<div class="vempty"><img src="img/empty-pet.png" width="250" alt=""><b>${empty}</b>${source.length?'':history?'Здесь появятся завершённые и отменённые записи.':'Выберите услугу в разделе<br>«Ветеринария и груминг»'}</div>`}</div>`+
 (!source.length&&!history?'<button class="btn-primary vservices-link" data-act="visit-services">К услугам</button>':'')
}

export const serviceLink = `<button class="svc-all" data-act="visits">Мои записи</button>`;
export function serviceTile(t,pets){
  const key=t.icon.split('srv-')[1].split('.')[0];
  const visit=future.find(v=>v[4]===key);
  const title=t.name.replace('\n',' ');
  const action=`data-act="start-booking" data-service="${title}" data-channel="${key}"`;
  const name=visit && pets.some(p=>p.name===visit[3])?visit[3]:'Ваша запись';
  const date=visit?.[0].replace('декабря','дек');
  return `<div class="tile svc">
    <button class="svc-new" ${action} aria-label="${title}. Записаться"><span><img src="${t.icon}" alt="">Записаться</span><strong>${title}</strong></button>
    ${visit?`<button class="svc-date" data-act="visits" data-channel="${key}" aria-label="${title}, ${name}, ${visit[0]}. Мои записи"><span>${name}</span><b>${date}</b><img src="icons/arrow-right-16.svg" alt=""></button>`:`<button class="svc-about" ${action}>${t.note}</button>`}
  </div>`;
}

// Как в ленте заказов, но первым идёт ближайший по времени визит.
export function serviceRail(services,pets){
  const previews=future.map(row=>visitCard(row,true)).join('');
  const tiles=[0,1,3].map(i=>{
    const t=services[i],title=t.name.replace('\n',' ');
    return `<button class="rail-card rail-service" data-act="start-booking" data-channel="${t.icon.slice(10,-4)}" data-service="${title}">
      <strong>${title}</strong><img class="rail-icon" src="${t.icon}" alt=""></button>`;
  }).join('');
  return `<div class="section__head"><img src="icons/sec-care.svg" alt=""><h2>Ветеринария и груминг</h2></div>
    <div class="visit-rail" role="group" aria-label="Ближайшие визиты">
      ${pending?'<button class="rail-card rail-visit" data-act="resume"><strong>Обновляем записи</strong><span>Проверить статус</span><img class="rail-icon" src="icons/calendar-24.svg" alt=""></button>':''}
      ${previews}
    </div>
    <button class="rail-all" data-act="visits">Мои записи<img src="icons/calendar-24.svg" alt=""></button>
    <div class="service-rail" role="group" aria-label="Ветеринария и груминг">${tiles}</div>
    <div class="section__head"><img src="icons/sec-views.svg" alt=""><h2>Другие услуги</h2></div>`;
}

export function bindRail(view,offset){
  for(const rail of view.querySelectorAll('.visit-rail')){
    rail.scrollLeft=offset?.[rail.className]||0;
    enableDrag(rail);
  }
}
function enableDrag(rail){
  // Нативный скролл для пальца и трекпада, перетаскивание для мыши.
  let start,dragging=false;
  rail.onpointerdown=e=>{
    dragging=false;
    if(e.pointerType==='mouse' && e.button===0)start={x:e.clientX,left:rail.scrollLeft};
  };
  rail.onpointermove=e=>{
    if(!start||!(e.buttons&1))return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>5&&!dragging){
      dragging=true;rail.setPointerCapture(e.pointerId);rail.style.scrollSnapType='none';
    }
    if(dragging)rail.scrollLeft=start.left-dx;
  };
  rail.onpointercancel=rail.onpointerup=()=>{start=null;rail.style.scrollSnapType=''};
  rail.addEventListener('click',e=>{if(dragging&&e.detail){e.preventDefault();e.stopPropagation()}dragging=false},true);
}
