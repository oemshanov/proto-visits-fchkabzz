import {placesPage} from './places.js'
import {lookup,previous,pending,available,enqueue,confirmUpdate,data,range,badge,clinicExample} from './visits.js?v=52'
let id,k,step,origin,kind,provider,stack,day,selected
export function begin(key,channel,from){
 day=selected='';id=key;k=lookup(id)?.[4]||channel;origin=from;stack=[];kind='new'
 provider=k==='vet-online'?'Ветси':'YCLIENTS'
 step=id?'details':k==='vet-online'?'browse':'locations'
}
export function resume(){step='error'}
export function manageAction(a,value){
 if(a==='place-type'){if(k!==value){k=value;stack=[];step='locations';provider='YCLIENTS'}return}
 if(a==='yc-day'){day=value;selected='';return}
 if(a==='choose-slot'&&provider==='YCLIENTS'){selected=value;return}
 if(['repeat','show-slot','move'].includes(a)){day=selected=''}

 if(a==='select-place'&&step==='clinic')return
 if(a==='return'||a==='calendar-done'){
   if(!stack.length)return origin
   step=stack.pop();return
 }
 if(a==='confirm'||a==='retry'){
   if(step==='cancel')kind='cancel'
   if(a!=='retry'&&location.search.includes('error=1')){stack.push(step);step='error';return}
   if(a!=='retry'||!pending)enqueue({kind,id,channel:k,time:kind==='cancel'?'':selected})
   const operation=pending?.kind
   const fromServices=operation==='new' && pending.id==null
   const result=confirmUpdate()
   if(!result){step='error';return}
   if(operation==='move'){
     begin(result,null,origin||'list')
     return {moved:result}
   }
   return {id:result,cancelled:operation==='cancel',fromServices}
 }
 if(a==='cancel'&&['phone','operator'].includes(clinicExample(id)))return {blocked:true,cancel:true}
 if(a==='move'&&k==='vet247')return {blocked:true}
 stack.push(step)
 if(a==='select-place')step='clinic'
 else if(a==='show-slot')step=provider==='Ветси'?'payment':'slot'
 else if(a==='repeat'||a==='move'){kind=a==='move'?'move':'new';step=k!=='grooming'?'browse':'slot'}
 else if(a.startsWith('choose-')&&a!=='choose-slot'){provider=a==='choose-doctor'?'Ветси':'YCLIENTS';step='browse'}
 else step=a
}
const btn=(a,t,soft=false)=>`<button class="btn-primary ${soft?'manage-secondary':''}" data-act="${a}">${t}</button>`
const foot=(...buttons)=>`<div class="footer vfoot">${buttons.join('')}</div>`
const actionLayout=new URLSearchParams(location.search).get('actions')||'context'
const quickActions=()=>`<div class="visit-actions" role="group" aria-label="Действия с записью">
 ${[['calendar','calendar-24','Добавить<br>в календарь'],['repeat','plus-20-header','Записаться<br>ещё'],['move','edit-20','Перенести<br>запись'],['cancel','close-20','Отменить<br>запись']].map(([action,icon,label])=>
 `<button data-act="${action}"><span><img src="icons/${icon}.svg" width="20" height="20" alt=""></span>${label}</button>`).join('')}
</div>`
function eventEditor(title,place,time){
 const [date,interval]=time.split(', ')
 const [from,to='']=interval.split(' ')[0].split('–')
 const day='2026-12-'+date.split(' ')[0].padStart(2,'0')
 const dateRow=(name,value)=>`<div><span>${name}</span><input aria-label="${name}, дата" type="date" required value="${day}"><input aria-label="${name}, время" type="time" required value="${value}"></div>`
 const select=(label,items,icon)=>`<label><span aria-hidden="true">${icon}</span>${label}<select aria-label="${label}">${items.map(x=>'<option>'+x+'</option>').join('')}</select><i>⌃<br>⌄</i></label>`
 return `<div class="event-mask"><form class="event-sheet" role="dialog" aria-modal="true" aria-label="Новое событие" autocomplete="off">
 <header><button type="button" aria-label="Отмена" data-act="return"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button><b>Новое событие</b><button type="button" aria-label="Готово" data-act="calendar-done"><svg viewBox="0 0 24 24"><path d="M4 12l6 6L20 5"/></svg></button></header>
 <div class="event-core"><section class="event-name"><input aria-label="Название" required value="${title}"></section>
 <section>${dateRow('Начало',from)}${dateRow('Конец',to)}<label><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#88888e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4H15Q18 4 18 7V15Q18 18 15 18H5Q2 18 2 15V7Q2 4 5 4ZM6 2V6M14 2V6M2 9H18"/></svg></span>Весь день<input type="checkbox"></label>${select('Повтор',['Никогда','Каждый день','Каждую неделю','Каждый месяц'],'<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#88888e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V8Q3 5 6 5H16M13 2L16 5L13 8M17 11V12Q17 15 14 15H4M7 12L4 15L7 18"/></svg>')}</section></div>
 <h3>Место</h3><section><input aria-label="Место" value="${place}"></section>
 <h3>Параметры</h3><section>${select('Календарь',['Дом','Работа'],'●')}${select('Напоминание',['Нет','В момент события','За 15 минут','За 1 час','За 1 день'],'<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#88888e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10V8A6 6 0 0 1 16 8V10L18 14Q18 15 17 15H3Q2 15 2 14ZM8 17Q10 20 12 17"/></svg>')}</section>
 <h3>Заметки</h3><textarea placeholder="Заметки" aria-label="Заметки"></textarea></form></div>`
}

export function management(){
 const row=lookup(id),past=previous(id),online=k==='vet-online',g=k==='grooming'
 const [service,cost,doctor,role,duration,branch,address,reviews,phone]=data[k]
 const full=g?'Москва, '+address:address
 const map=`<div class="geo vmap" data-place="${k}"></div>`
 const call=phone?`<a class="vsmall visit-phone" href="tel:${phone.replace(/[^+0-9]/g,'')}" aria-label="Позвонить, ${phone}">${phone}<img src="icons/phone-call.svg" width="16" height="16" alt=""></a>`:''
 const locationCard=online?'':`<section class="vblock visit-place"><div class="vline"><div><b>${branch}</b><small>${address}</small></div></div>${call}${map}<a class="vsmall" href="https://yandex.ru/maps/?text=${encodeURIComponent(full)}" target="_blank" rel="noreferrer">Как добраться</a></section>`
 const sample=clinicExample(id),missing=sample==='missing'
 const visitTime=missing?row[0]:row?range(row[0],k,id):''
 const specialist=missing?'':`<div>${doctor}<small>${role}　<span class="star">★</span> 5,0 (${reviews})</small></div>`
 const services=sample==='pair'?`<section class="vblock visit-services visit-bill">
 <div><b>Услуги</b><small>2 услуги · 1 ч 45 мин</small></div>
 <div><div class="vline"><span>${service}</span><b>${cost}</b></div><small>1 ч</small></div>
 <div class="visit-next"><div class="vline"><span>Первичный приём терапевта</span><b>1 200 ₽</b></div><small>45 мин</small></div>
 <div class="vline visit-total"><b>Итого</b><b>3 200 ₽</b></div></section>`:`<section class="vblock visit-services"><b>Услуги</b><div class="vline"><span>${service}</span>${missing?'':'<b>'+cost+'</b>'}</div>${missing?'':'<small>'+(online?'Ветси':duration===90?'1 ч 30 мин':'1 ч')+'</small>'}</section>`
 const title=online?'Онлайн-консультация':g?'Груминг':'Приём в клинике'
 let heading='Запись',content='',buttons='',overlay=''
 const shot=(key,label,action='')=>`<button class="partner" ${action?'data-act="'+action+'"':'disabled'} aria-label="${label}"><img alt="${label}" src="img/${key}.png"></button>`
 if(step==='locations'||step==='clinic'){
   heading='Ветцентры'
   const selected=step==='clinic'
   content=placesPage(k,selected)
   if(selected)buttons=g?foot(btn('show-slot','Записаться на груминг')):foot(btn('choose-clinic','Выбрать услугу в клинике'),btn('choose-doctor','Выбрать врача и время',true))
 }else if(step==='browse'){
   heading=online?'Онлайн-ветеринария':'Запись на приём'
   content=shot(online?'vetsy-start':provider==='Ветси'?'vetsy-choose':'yc-clinic',online?'Палаткин Дмитрий Алексеевич':provider==='Ветси'?'Широков Игорь Владимирович':'Первичный приём стоматолога','show-slot')
 }else if(step==='payment'){
   heading=online?'Онлайн-ветеринария':'Приём в клинике'
   content=shot(online?'vetsy-pay':'vetsy-clinic',online?'Онлайн-консультация, 1 450 ₽':'Приём в клинике, 1 200 ₽, оплата в день приёма')
   buttons=foot(btn('return','Назад'))
 }else if(step==='slot'&&provider==='YCLIENTS'){
   heading=kind==='move'?'Перенос записи':g?'Запись на груминг':'Запись на приём'
   const times=available(k).filter(t=>kind==='move'||parseInt(t)>=29).sort()
   const days=new Set(times.map(t=>t.split(' ')[0]))
   if(!days.has(day))day=days.has('30')?'30':times[0]?.split(' ')[0]
   const calendar=Array.from({length:31},(_,i)=>{
     const n=String(i+1)
     return `<button data-act="yc-day" data-value="${n}" aria-label="${n} декабря" aria-pressed="${day===n}" ${days.has(n)?'':'disabled'}>${n}</button>`
   }).join('')
   const group=(label,morning)=>{
     const list=times.filter(t=>t.startsWith(day+' ')&&(Number(t.slice(-5,-3))<12)===morning)
     return list.length?`<details open><summary>${label}</summary><div>${list.map(t=>`<button data-act="choose-slot" data-value="${t}" aria-pressed="${selected===t}">${t.slice(-5)}</button>`).join('')}</div></details>`:''
   }
   content=`<section class="yc-picker"><div class="yc-month">
     <header><img src="icons/srv-${k}.svg" width="44" alt=""><div>${branch}<small>${address}</small></div></header>
     <b>Декабрь 2026</b>
     <div class="yc-grid">${'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(d=>'<span>'+d+'</span>').join('')}<span></span>${calendar}</div></div>
     ${times.length?group('Утро',true)+group('День',false):'<p>Свободного времени нет</p>'}
     <p>Работает на YCLIENTS</p></section>`
   if(selected)buttons=foot(btn('confirm',kind==='move'?'Подтвердить перенос':'Подтвердить запись'))
 }else if(step==='error'){
   content='<section class="vblock"><b>Не удалось обновить записи</b>Проверьте соединение и попробуйте ещё раз.</section>'
   buttons=foot(btn('retry','Повторить'))
 }else{
   const contextual=!['classic','compact'].includes(actionLayout)
   const withLink=online&&actionLayout==='connect'&&!past
   const connect=withLink?'<button class="vsmall visit-connect" data-act="connect-demo">Подключиться</button>':''
   const reminder=withLink?'В назначенное время нажмите «Подключиться». Ссылка также придёт в СМС после оплаты.':online?'После оплаты вам придёт СМС со ссылкой на консультацию. Откройте её в назначенное время.':
     sample==='note'?'Перед первым визитом возьмите с собой паспорт для заключения договора с клиникой.':''
   const note=!past&&reminder?`<aside class="clinic-alert">${reminder}</aside>`:''
   const calendar=contextual&&!past?'<button class="visit-add-date" data-act="calendar" aria-label="Добавить в календарь" title="Добавить в календарь"><img src="icons/calendar-add.svg" width="20" height="20" alt=""></button>':''
   const actions=past?'<button class="vsmall visit-again" data-act="repeat">Записаться снова</button>':
     contextual?'<div class="visit-controls">'+connect+'<button class="vsmall" data-act="move">Перенести</button><button class="vsmall" data-act="cancel">Отменить запись</button></div>':
     actionLayout==='compact'?quickActions():'<div class="vpair"><button data-act="calendar">В календарь</button><button data-act="repeat">Записаться ещё</button></div>'
   content=`<section class="vblock visit-summary">${badge(row)}${calendar}<h2>${visitTime}</h2>${specialist}${note}${actions}</section>`
   content+=contextual&&!past?services.replace('</section>','<button class="vsmall book-again" data-act="repeat">Записаться ещё</button></section>'):services
   if(id==='report')content+='<section class="vblock visit-docs"><b>Документы</b><a class="vsmall" href="example.pdf" target="_blank" rel="noopener"><img src="icons/visit-pdf.svg" width="20" height="20" alt="">Заключение врача · PDF</a></section>'
   content+=locationCard
   buttons=!past&&actionLayout==='classic'?foot(btn('move','Перенести'),btn('cancel','Отменить запись',true)):''
   if(step==='calendar') overlay=eventEditor(title,online?'Онлайн-консультация · UTC+4':address,visitTime)
   if(step==='cancel') overlay=`<div class="vmodal"><section role="dialog" aria-modal="true"><b>Отменить запись?</b><p>${title}<br>${visitTime}</p><div class="vpair"><button data-act="return">Оставить</button><button data-act="confirm">Отменить</button></div></section></div>`
 }
 return {heading,body:`<div class="vstack details">${content}${buttons}</div>${overlay}`}
}
