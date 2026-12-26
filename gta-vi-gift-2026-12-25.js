// The Game Museum — boxed GTA VI digital-code gift, 25 December 2026.
(()=>{
  const TARGET={
    id:'GM-GIFT-20261225-GTAVIXCG',title:'Grand Theft Auto VI',platform:'Xbox Cross Generation',
    series:'Grand Theft Auto',edition:'Standard',category:'Main Collection',status:'Owned',
    display:'No',shelfSection:'Standard Shelf',shop:'Gift',date:'2026-12-25',price:null,
    format:'Digital Download Code',
    image:'./assets/covers/grand-theft-auto-vi-xbox-cross-generation-2026-12-25.jpeg',
    archiveImage:'./assets/archive/grand-theft-auto-vi-xbox-cross-generation-original-2026-12-25.jpeg',
    notes:'Christmas Day gift (25 December 2026). Boxed digital download code, not a disc. Explicit exception to the physical-media collection rule. No purchase price recorded. Exact supplied clean cover used for display; original boxed-copy photograph preserved in the archive.'
  };
  const norm=v=>String(v??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const canonical=v=>typeof window.MUSEUM_CANONICAL_PLATFORM==='function'?window.MUSEUM_CANONICAL_PLATFORM(v):v;
  const same=g=>g&&(g.id===TARGET.id||(canonical(g.platform)===TARGET.platform&&['grand theft auto vi','grand theft auto 6','gta vi','gta 6'].includes(norm(g.title))));
  function patch(data){
    if(!data||!Array.isArray(data.games))return false;
    let changed=false;
    let game=data.games.find(same);
    if(!game){game={...TARGET};data.games.push(game);changed=true;}
    else{
      const before=JSON.stringify(game);
      Object.assign(game,{...TARGET,id:game.id||TARGET.id});
      if(JSON.stringify(game)!==before)changed=true;
    }
    if(Array.isArray(data.wishlist)){
      for(const item of data.wishlist){if(same(item)&&norm(item.status)!=='purchased'){item.status='Purchased';changed=true;}}
    }
    return changed;
  }
  function apply(){
    try{if(window.MUSEUM_SEED)patch(window.MUSEUM_SEED);}catch(_){}
    try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key||!key.startsWith('theGameMuseumV'))continue;const raw=localStorage.getItem(key);if(!raw)continue;const data=JSON.parse(raw);if(patch(data))localStorage.setItem(key,JSON.stringify(data));}}catch(_){}
    try{if(typeof state!=='undefined'&&patch(state)&&typeof save==='function')save();}catch(_){}
    for(const fn of ['collection','wishlist','dashboard','statistics','timeline','platformFilter'])try{if(typeof window[fn]==='function')window[fn]();}catch(_){}
  }
  function boot(){apply();setTimeout(apply,180);setTimeout(apply,700);}
  document.getElementById('resetBtn')?.addEventListener('click',()=>setTimeout(boot,180));
  document.getElementById('importFile')?.addEventListener('change',()=>setTimeout(boot,500));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
