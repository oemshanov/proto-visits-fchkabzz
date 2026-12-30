// Координаты из карточек 4lapy.ru/shops/r020/ и /shops/r449/.
const points={
 vet247:{ll:[55.581167,38.243684],title:'Четыре Лапы, Ветцентр',address:'Раменское, ул. Дергаевская, д. 34',keywords:'Раменское круглосуточно 24/7'},
 grooming:{ll:[55.664819,37.57881],title:'Четыре Лапы, Салон',address:'Москва, Севастопольский просп., 28, к2',keywords:'Москва Зюзино Севастопольский проспект'}
}
let current,observer
export function clearMap(){observer?.disconnect();current?.remove();current=null}
export function placesPage(k,selected){
 const g=k==='grooming',p=points[k]
 const card=`<img src="icons/srv-${k}.svg" width="${selected?32:20}" alt=""><b>${p.title}</b><span>${p.address}</span>`
 return `<div class="places">
 <div class="geo" data-place="${k}" data-state="${selected?'selected':'list'}"></div>
 <div class="place-nav"><button data-act="return" aria-label="Назад"><img src="icons/arrow-back.svg" width="24" alt=""></button>
 <div class="vsegment"><button data-act="place-type" data-value="vet247" aria-pressed="${!g}">Ветцентры</button><button data-act="place-type" data-value="grooming" aria-pressed="${g}">Груминг</button></div></div>
 <div class="place-sheet">
 ${selected?`<div class="place-card chosen">${card}<button data-act="return" aria-label="Закрыть"><img src="icons/close-20.svg" width="20" alt=""></button></div>`:
 `<div class="place-find"><label><img src="icons/search-20.svg" width="20" alt=""><input type="search" aria-label="Поиск по улице, метро или ТЦ" placeholder="Поиск по улице, метро или ТЦ"></label>
 ${g?'':'<button role="switch" aria-checked="false">Круглосуточно<i></i></button>'}</div>
 <button class="place-card" data-act="select-place">${card}
 <small>${g?'Груминг-салон':'Круглосуточное амбулаторное обслуживание'}</small><small>Безналичный и наличный расчёт</small></button>
 <div class="place-none" hidden>По этому запросу ничего не найдено</div>`}
 </div></div>`
}
export function mountMap(onSelect){
 const el=document.querySelector('.geo');if(!el)return
 const k=el.dataset.place,p=points[k],full=!!el.dataset.state,list=el.dataset.state==='list'
 const L=window.L
 // На мини-карте центрируем весь маркер, оставляя кончик на координатах филиала.
 const zoom=full?17:16
 const pinSize=42
 const centerPoint=full?p.ll:L.CRS.EPSG3857.pointToLatLng(
   L.CRS.EPSG3857.latLngToPoint(L.latLng(p.ll),zoom).subtract([0,pinSize/2]),zoom)
 const map=current=L.map(el,{attributionControl:false,zoomControl:false,scrollWheelZoom:false,dragging:full,touchZoom:full,doubleClickZoom:full,keyboard:full,boxZoom:false,zoomAnimation:false, minZoom:4,maxZoom:19}).setView(centerPoint,zoom)
 const credit=L.control.attribution({prefix:false,position:'bottomleft'}).addTo(map)
 const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map)
 const fail=document.createElement('button');fail.className='tile-retry';fail.textContent='Загрузить карту ещё раз';fail.hidden=true;el.append(fail)
 layer.on('tileerror',()=>{if(current===map)fail.hidden=true})
 layer.on('load',()=>{fail.hidden=!!el.querySelector('.leaflet-tile-loaded')})
 fail.onclick=()=>{fail.hidden=true;layer.redraw()}
 const pin=L.marker(p.ll,{title:p.title+', '+p.address,icon:L.divIcon({className:'place-pin'+(list?' plain':''),html:list?'<i></i>':'<img alt="" src="icons/map-pin-'+k+'.svg">',iconSize:list?[40,40]:[pinSize,pinSize],iconAnchor:list?[20,20]:[pinSize/2,pinSize]})}).addTo(map)
 pin.getElement().setAttribute('aria-label',p.title+', '+p.address)
 const center=()=>map.setView(centerPoint,zoom,{animate:false})
 pin.on('click',()=>{if(list)onSelect();else center()})
 observer=new ResizeObserver(()=>{if(current===map)map.invalidateSize({pan:true,animate:false})});observer.observe(el)
 if(!full)return
 const tools=document.createElement('div');tools.className='place-zoom'
 for(const [label,text,fn] of [['Приблизить','+',()=>map.zoomIn()],['Отдалить','−',()=>map.zoomOut()],['Вернуться к филиалу','➤',center]]){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.textContent=text;b.onclick=fn;tools.append(b)
 }
 L.DomEvent.disableClickPropagation(tools);el.append(tools)
 if(!list)return
 const input=document.querySelector('.place-find input'),toggle=document.querySelector('.place-find [role=switch]')
 const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
 const hay=clean(p.title+p.address+p.keywords)
 const filter=()=>{
 const hit=input.value.trim().split(/\s+/).every(w=>hay.includes(clean(w)))&&(!(toggle?.getAttribute('aria-checked')==='true')||k==='vet247')
 document.querySelector('.place-card').hidden=!hit;document.querySelector('.place-none').hidden=hit
 if(hit){pin.addTo(map);center()}else pin.remove()
 }
 input.oninput=filter
 if(toggle)toggle.onclick=()=>{toggle.setAttribute('aria-checked',String(toggle.getAttribute('aria-checked')!=='true'));filter()}
}
