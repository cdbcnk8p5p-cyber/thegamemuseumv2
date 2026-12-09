// The Game Museum: CeX Motherwell haul, 28 November 2026.
(()=>{
  const PURCHASE={shop:'CeX Motherwell',date:'2026-11-28'};
  const TARGETS=[
  {
    "id": "GM-CEX-20261128-ADV360",
    "platform": "Xbox 360",
    "title": "Call of Duty: Advanced Warfare",
    "series": "Call of Duty",
    "edition": "Standard",
    "price": 2,
    "image": "./assets/covers/call-of-duty-advanced-warfare-xbox-360-cex-2026-11-28.jpg",
    "archiveImage": "./assets/archive/cex-motherwell-haul-2026-11-28-redacted.jpeg"
  },
  {
    "id": "GM-CEX-20261128-SR2360",
    "platform": "Xbox 360",
    "title": "Saints Row 2",
    "series": "Saints Row",
    "edition": "Standard",
    "price": 6,
    "image": "./assets/covers/saints-row-2-xbox-360-cex-2026-11-28.jpg",
    "archiveImage": "./assets/archive/cex-motherwell-haul-2026-11-28-redacted.jpeg"
  },
  {
    "id": "GM-CEX-20261128-SVR08PS3",
    "platform": "PlayStation 3",
    "title": "WWE SmackDown vs. Raw 2008",
    "series": "WWE",
    "edition": "Standard",
    "price": 4,
    "image": "./assets/covers/wwe-smackdown-vs-raw-2008-ps3-cex-2026-11-28.jpg",
    "archiveImage": "./assets/archive/cex-motherwell-haul-2026-11-28-redacted.jpeg"
  }
];
  const clean=v=>String(v??'').trim();
  const normal=v=>clean(v).toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
  const canonical=value=>{
    if(typeof window.MUSEUM_CANONICAL_PLATFORM==='function')return window.MUSEUM_CANONICAL_PLATFORM(value);
    const k=normal(value),map={'ps2':'PlayStation 2','playstation 2':'PlayStation 2','ps3':'PlayStation 3','playstation 3':'PlayStation 3','xbox 360':'Xbox 360'};
    return map[k]||clean(value);
  };
  const same=(item,t)=>item&&canonical(item.platform)===t.platform&&normal(item.title)===normal(t.title);
  function patch(data){
    if(!data||!Array.isArray(data.games)||!Array.isArray(data.wishlist))return false;
    let changed=false;
    for(const t of TARGETS){
      const existing=data.games.find(g=>same(g,t));
      const image=t.image;
      const game=existing||{id:t.id};
      if(!existing){data.games.push(game);changed=true;}
      const desired={
        id:existing?.id||t.id,title:t.title,platform:t.platform,series:t.series,edition:t.edition,
        category:'Main Collection',status:'Owned',display:'No',shelfSection:'Standard Shelf',
        shop:PURCHASE.shop,price:t.price,date:PURCHASE.date,archiveImage:t.archiveImage,receiptImage:t.archiveImage
      };
      if(image)desired.image=image;
      const before=JSON.stringify(game);
      Object.assign(game,desired);
      if(JSON.stringify(game)!==before)changed=true;
      for(const entry of data.wishlist){
        if(same(entry,t)&&normal(entry.status)!=='purchased'){entry.status='Purchased';changed=true;}
      }
    }
    return changed;
  }
  function patchEverywhere(){
    try{if(window.MUSEUM_SEED)patch(window.MUSEUM_SEED);}catch(_){}
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);if(!key||!key.startsWith('theGameMuseumV'))continue;
        const raw=localStorage.getItem(key);if(!raw)continue;
        const data=JSON.parse(raw);if(patch(data))localStorage.setItem(key,JSON.stringify(data));
      }
    }catch(_){}
    try{if(typeof state!=='undefined'&&patch(state)&&typeof save==='function')save();}catch(_){}
  }
  function refresh(){
    patchEverywhere();
    for(const fn of ['collection','wishlist','dashboard','statistics','timeline','platformFilter']){
      try{if(typeof window[fn]==='function')window[fn]();}catch(_){}
    }
  }
  function boot(){refresh();setTimeout(refresh,180);setTimeout(refresh,700);}
  document.getElementById('resetBtn')?.addEventListener('click',()=>setTimeout(boot,180));
  document.getElementById('importFile')?.addEventListener('change',()=>setTimeout(boot,500));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  window.MUSEUM_CEX_MOTHERWELL_HAUL_20261128=TARGETS;
})();