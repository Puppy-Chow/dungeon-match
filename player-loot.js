/* Floating Possessions Lab adapted to the shared test player framework.
   Layout-only preferences; previous prototype sample ownership is never imported. */
(function(){
 'use strict';
 const F=window.DungeonPlayerFramework;if(!F||document.getElementById('dm-loot-host'))return;
 const model=F.create(localStorage),key='dungeon-match-player-loot-layout-test-v2';
 const names=['bag','case','trophy'],labels={bag:'Bag',case:'Collection',trophy:'Trophies'},icons={bag:'🎒',case:'💎',trophy:'🏆'};
 let saved={};try{const raw=localStorage.getItem(key);if(raw)saved=JSON.parse(raw)||{};else{const legacy=JSON.parse(localStorage.getItem('dungeon-match-floating-possessions-lab-v1')||'{}')||{};saved={mode:legacy.mode,orientation:legacy.orientation,compactIcon:legacy.compactIcon,autoHide:legacy.autoHide,hoverExpand:legacy.hoverExpand,dock:legacy.dock,positions:legacy.positions}}}catch(e){}
 const rarityColors=F.rarityColors||{Common:'#a1a1aa',Uncommon:'#6ed69c',Rare:'#72b5ff',Epic:'#c999ff',Legendary:'#f4c76e'};
 const rarityMark=F.rarityMark||function(d){const n=['Common','Uncommon','Rare','Epic','Legendary'].indexOf(d?.rarity)+1;return n?'◆'.repeat(n)+'◇'.repeat(5-n):''};
 // Older cached v1 model still supports snapshot(). Avoid crashing the entire dock.
 function recentFinds(limit=5){if(typeof model.recent==='function')return model.recent(limit);const s=model.snapshot();return Object.entries(s.receipts||{}).filter(([,r])=>r?.kind==='item'&&F.catalog[r.id]&&!['empty','zonk'].includes(F.catalog[r.id].kind)&&(r.accepted===undefined||r.accepted>0||r.pending>0)).slice(-limit).reverse().map(([token,r])=>({token,...r}))}
 const state={mode:saved.mode==='separate'?'separate':'group',orientation:['horizontal','vertical','diagonal'].includes(saved.orientation)?saved.orientation:'horizontal',
 compactIcon:names.includes(saved.compactIcon)?saved.compactIcon:'bag',visibility:['compact','expanded','hidden'].includes(saved.visibility)?saved.visibility:'compact',
 autoHide:saved.autoHide!==false,hoverExpand:!!saved.hoverExpand,dock:saved.dock||{},positions:saved.positions||{},open:{bag:!!saved.open?.bag,case:!!saved.open?.case,trophy:!!saved.open?.trophy}};
 if(state.visibility!=='expanded')names.forEach(n=>state.open[n]=false);
 let settingsOpen=false,z=45,lastSeenToken=typeof saved.lastSeenToken==='string'?saved.lastSeenToken:'',unread=0;
 const host=document.createElement('div');host.id='dm-loot-host';document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{font:14px system-ui,-apple-system,sans-serif;color:#f6edfa;color-scheme:dark;position:relative;z-index:80}
 *{box-sizing:border-box}button,select{font:inherit;color:inherit;background:#483754;border:1px solid #9175a5;border-radius:8px;min-height:38px;padding:7px;cursor:pointer}
 button:focus-visible,a:focus-visible,select:focus-visible{outline:2px solid #f8dc8d;outline-offset:2px}button:disabled{opacity:.5}a{color:#efca86}
 [hidden]{display:none!important}
 .dock{position:fixed;z-index:92;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;gap:4px;align-items:center;padding:5px;background:#241b31f5;border:1px solid #ae8ec3;border-radius:12px;box-shadow:0 5px 18px #0009;max-width:calc(100vw - 12px)}
 .dock[data-visibility=compact] .expanded,.dock[data-visibility=hidden] .expanded,.dock[data-visibility=expanded] .compact{display:none}
 .dock[data-visibility=hidden] .compact{font-size:13px;min-width:25px;padding:4px}
 .dock[data-orientation=vertical][data-visibility=expanded],.dock[data-orientation=diagonal][data-visibility=expanded]{flex-direction:column;align-items:stretch}
 .dock[data-orientation=diagonal][data-visibility=expanded] .dockbtn:nth-of-type(3){margin-left:7px}.dock[data-orientation=diagonal][data-visibility=expanded] .dockbtn:nth-of-type(4){margin-left:14px}
 .dockbtn{position:relative;font-size:12px;display:flex;align-items:center;flex-direction:column;gap:1px;min-width:48px}.dockbtn b{font-size:20px;line-height:1.1}.compact{font-size:23px;min-height:44px;min-width:44px;position:relative}
 .grip{touch-action:none;cursor:grab;padding:6px 4px}.count{position:absolute;right:1px;top:0;background:#f1bf69;color:#261b2c;border-radius:10px;min-width:14px;padding:1px 3px;font-size:10px}
 .window{position:fixed;left:16px;top:70px;width:min(320px,calc(100vw - 24px));height:350px;min-width:240px;min-height:175px;max-width:calc(100vw - 14px);max-height:calc(100dvh - 14px);background:#2e233dfc;border:1px solid #ae8ec3;border-radius:13px;box-shadow:0 10px 30px #0009;display:flex;flex-direction:column;overflow:hidden;resize:both}
 .handle{touch-action:none;cursor:grab;display:flex;align-items:center;gap:5px;background:#49365d;padding:6px 8px;flex:none;min-height:42px}.handle strong{flex:1;color:#efca86}.handle button{min-width:34px}
 .mobile-tabs{display:none}
 .body{overflow:auto;padding:10px;flex:1;overscroll-behavior:contain}.summary{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;border-bottom:1px solid #755a87;padding-bottom:7px;margin-bottom:7px;color:#f4d28a}
 .row{display:flex;align-items:center;gap:7px;padding:7px 0;border-bottom:1px solid #564165;min-width:0}.ico{font-size:24px;width:32px;text-align:center;flex:none}.name{min-width:0;flex:1;font-weight:650;overflow-wrap:anywhere}.sub{font-size:11px;color:#c6b5ce;margin-top:2px}.rarity{font-size:11px;color:var(--rarity,#d7c8e0)}
 .section{font-weight:700;color:#efca86;margin:12px 0 4px}.pending{background:#473923;border:1px solid #cda760;border-radius:7px;padding:8px;color:#ffe1ab}.small{font-size:12px;color:#d2bfdc;margin:6px 0}.journal{display:block;text-align:center;background:#483754;padding:9px;border-radius:8px;margin-top:10px;text-decoration:none}
 .potion-use{flex:none;min-width:54px;min-height:42px;color:#ffe1a0;font-weight:700}.potion-note{font-size:12px;color:#d2bfdc;margin:4px 0 6px}
 .prefs label{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:8px 0;font-size:13px}.prefs input{width:19px;height:19px}.prefs select{min-width:110px;max-width:55%}
 @media(max-width:620px){
  .dock{right:8px;bottom:calc(82px + env(safe-area-inset-bottom));padding:4px;border-radius:14px}
  .dock[data-panel-open=true]{display:none}
  .dock .expanded{display:none!important}.dock .compact{display:flex!important;align-items:center;justify-content:center}
  .window{left:6px!important;right:6px!important;top:6px!important;bottom:calc(6px + env(safe-area-inset-bottom))!important;width:auto!important;height:auto!important;max-width:none;max-height:none;min-width:0;min-height:0;resize:none;border-radius:16px}
  .handle{cursor:default;min-height:54px;padding:7px 10px;font-size:16px}.handle button{min-width:44px;min-height:44px;font-size:0}.handle button::after{content:'×';font-size:25px;line-height:1}
  .mobile-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:7px;background:#241b31;border-top:1px solid #755a87;flex:none}
  .mobile-tabs button{min-width:0;min-height:50px;padding:5px 2px;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
  .mobile-tabs button b{font-size:21px;line-height:1}.mobile-tabs button.active{background:#69517e;border-color:#efca86;color:#fff2bd}
  .body{padding:12px 12px 22px;font-size:16px}.summary{padding-bottom:10px;margin-bottom:10px}.row{padding:10px 0}.ico{font-size:28px;width:38px}.sub,.rarity{font-size:12px}.section{font-size:17px;margin-top:16px}.journal{padding:12px;margin-top:14px}
 }
 </style>
 <div class="dock" data-visibility="compact" data-orientation="horizontal" aria-label="Floating possessions dock">
 <button type="button" class="compact" aria-label="Expand possessions dock"><span class="compact-icon">🎒</span><span class="count compact-count" hidden></span></button>
 <button type="button" class="grip expanded" aria-label="Drag dock">⠿</button>
 <button type="button" class="dockbtn expanded" data-open="bag" aria-label="Open Adventurer's Bag"><b>🎒</b>Bag<span class="count" data-count="bag" hidden></span></button>
 <button type="button" class="dockbtn expanded" data-open="case" aria-label="Open Collection Book"><b>💎</b>Collection<span class="count" data-count="case" hidden></span></button>
 <button type="button" class="dockbtn expanded" data-open="trophy" aria-label="Open Trophy Room"><b>🏆</b>Trophies<span class="count" data-count="trophy" hidden></span></button>
 <button type="button" class="expanded prefs-btn" aria-label="Dock settings">⚙</button><button type="button" class="expanded collapse" aria-label="Minimize dock">−</button>
 </div>`;
 const $=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const el=(tag,cl,text)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(text!=null)n.textContent=text;return n};
 const dock=$('.dock'),mobile=()=>matchMedia('(max-width:620px)').matches;
 function persist(){try{localStorage.setItem(key,JSON.stringify({mode:state.mode,orientation:state.orientation,compactIcon:state.compactIcon,visibility:state.visibility,autoHide:state.autoHide,hoverExpand:state.hoverExpand,dock:state.dock,positions:state.positions,open:state.open,lastSeenToken}))}catch(e){}}
 function clamp(n,min,max){return Math.max(min,Math.min(max,Number.isFinite(n)?n:min))}
 function position(win,id){if(mobile())return;const p=state.positions[id]||{},w=clamp(p.w||320,240,innerWidth-14),h=clamp(p.h||340,175,innerHeight-14);win.style.width=w+'px';win.style.height=h+'px';win.style.left=clamp(p.x??(id==='bag'?innerWidth-w-12:id==='case'?innerWidth-w-44:12),7,innerWidth-w-7)+'px';win.style.top=clamp(p.y??72,7,innerHeight-h-7)+'px'}
 function drag(handle,target,onEnd){let d=null;handle.addEventListener('pointerdown',e=>{if(mobile()||e.button!==0||e.target.closest('button')&&handle!==$('.grip'))return;const r=target.getBoundingClientRect();d={id:e.pointerId,x:e.clientX,y:e.clientY,l:r.left,t:r.top};handle.setPointerCapture(e.pointerId);e.preventDefault()});handle.addEventListener('pointermove',e=>{if(!d||d.id!==e.pointerId)return;target.style.left=clamp(d.l+e.clientX-d.x,5,innerWidth-target.offsetWidth-5)+'px';target.style.top=clamp(d.t+e.clientY-d.y,5,innerHeight-target.offsetHeight-5)+'px';target.style.right='auto';target.style.bottom='auto'});const end=e=>{if(!d||d.id!==e.pointerId)return;d=null;onEnd(target.getBoundingClientRect());persist()};handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end)}
 const wins={};
 function close(id){state.open[id]=false;if(id==='prefs')settingsOpen=false;if(state.autoHide&&!names.some(n=>state.open[n])&&!settingsOpen)state.visibility='compact';sync()}
 function makeWin(id,title){const win=el('div','window');win.hidden=true;win.dataset.win=id;win.setAttribute('role','dialog');win.setAttribute('aria-label',title);const head=el('div','handle'),label=el('strong','',title),min=el('button','','—');min.type='button';min.setAttribute('aria-label','Close '+title);min.onclick=()=>close(id);head.append(label,min);const tabs=el('nav','mobile-tabs');tabs.setAttribute('aria-label','Possessions sections');for(const tabId of [...names,'prefs']){const tabLabel=tabId==='prefs'?'Settings':labels[tabId],button=el('button');button.type='button';button.dataset.mobileOpen=tabId;button.setAttribute('aria-label','Open '+(tabId==='prefs'?'loot settings':tabLabel));button.append(el('b','',tabId==='prefs'?'⚙':icons[tabId]),el('span','',tabLabel));button.onclick=()=>tabId==='prefs'?openPrefs():open(tabId);tabs.append(button)}const body=el('div','body');win.append(head,tabs,body);root.append(win);wins[id]={win,body};drag(head,win,r=>state.positions[id]={x:r.x,y:r.y,w:r.width,h:r.height});if('ResizeObserver'in window)new ResizeObserver(()=>{if(win.hidden||mobile())return;const r=win.getBoundingClientRect();state.positions[id]={x:r.x,y:r.y,w:r.width,h:r.height};persist()}).observe(win);return body}
 makeWin('bag','🎒 Adventurer’s Bag');makeWin('case','💎 Collection Book');makeWin('trophy','🏆 Trophy Room');const prefs=makeWin('prefs','⚙ Loot dock settings');prefs.classList.add('prefs');
 for(const {win} of Object.values(wins))win.append(win.querySelector('.mobile-tabs'));
 function dropdown(label,values,selected,fn){const l=el('label','',label),sel=el('select');for(const [value,text] of values){const o=el('option','',text);o.value=value;sel.append(o)}sel.value=selected;sel.onchange=()=>{fn(sel.value);sync()};l.append(sel);prefs.append(l)}
 function check(label,value,fn){const l=el('label','',label),input=el('input');input.type='checkbox';input.checked=value;input.onchange=()=>{fn(input.checked);sync()};l.append(input);prefs.append(l)}
 dropdown('Window mode',[['group','Grouped'],['separate','Separate']],state.mode,v=>state.mode=v);
 dropdown('Dock layout',[['horizontal','Horizontal'],['vertical','Vertical'],['diagonal','Diagonal']],state.orientation,v=>{state.orientation=v;state.dock={}});
 dropdown('Compact icon',names.map(n=>[n,icons[n]+' '+labels[n]]),state.compactIcon,v=>state.compactIcon=v);
 check('Auto-hide',state.autoHide,v=>state.autoHide=v);check('Expand on hover (PC)',state.hoverExpand,v=>state.hoverExpand=v);
 const hide=el('button','','Hide dock to small tab');hide.onclick=()=>{settingsOpen=false;names.forEach(n=>state.open[n]=false);state.visibility='hidden';sync()};prefs.append(hide);
 const reset=el('button','','Reset window positions');reset.onclick=()=>{state.dock={};state.positions={};sync()};prefs.append(reset);
 function open(id){if(mobile()||state.mode==='group')names.forEach(n=>{if(n!==id)state.open[n]=false});state.open[id]=true;settingsOpen=false;state.visibility='expanded';wins[id].win.style.zIndex=String(++z+100);sync();
  if(id==='bag'){try{model.refresh();lastSeenToken=recentFinds(1)[0]?.token||'';unread=0;persist()}catch(e){console.warn('Recent finds unavailable',e)}}renderSafe()
 }
 function openPrefs(){settingsOpen=true;names.forEach(n=>state.open[n]=false);state.visibility='expanded';wins.prefs.win.style.zIndex=String(++z+100);sync()}
 function sync(){dock.dataset.orientation=state.orientation;dock.dataset.visibility=state.visibility;
  // Explicit hidden state prevents a duplicate button even if CSS or later data rendering fails.
  $('.compact').hidden=state.visibility==='expanded';all('.expanded').forEach(b=>b.hidden=state.visibility!=='expanded');
  if(mobile()||state.mode==='group'){const first=names.find(n=>state.open[n]);names.forEach(n=>state.open[n]=!settingsOpen&&n===first)}
  $('.compact-icon').textContent=state.visibility==='hidden'?'‹':icons[state.compactIcon];dock.dataset.panelOpen=String(mobile()&&(settingsOpen||names.some(n=>state.open[n])));
 if(!mobile()&&Number.isFinite(state.dock.x)&&Number.isFinite(state.dock.y)){dock.style.left=clamp(state.dock.x,5,innerWidth-dock.offsetWidth-5)+'px';dock.style.top=clamp(state.dock.y,5,innerHeight-dock.offsetHeight-5)+'px';dock.style.right='auto';dock.style.bottom='auto'}else{dock.style.left='';dock.style.top='';dock.style.right='';dock.style.bottom=''}
 for(const id of [...names,'prefs']){const w=wins[id].win;w.hidden=id==='prefs'?!settingsOpen:!state.open[id];all('[data-mobile-open]').forEach(b=>b.classList.toggle('active',b.dataset.mobileOpen===(settingsOpen?'prefs':names.find(n=>state.open[n]))));if(!w.hidden){if(!w.style.zIndex)w.style.zIndex=String(++z+100);position(w,id)}}persist()}
 function row(parent,d,qty,desc){if(!d)d={icon:'?',name:'Item not available in this cached version'};const r=el('div','row'),icon=el('span','ico',d.icon),body=el('div','name',d.name);if(!d.locked)F.paintIcon?.(icon,d,document,{mastery:d.mastery});if(d.rarity){const rarity=el('div','rarity',d.rarity+' '+rarityMark(d));rarity.style.setProperty('--rarity',rarityColors[d.rarity]);body.append(rarity)}if(desc)body.append(el('div','sub',desc));r.append(icon,body,el('span','',qty||''));parent.append(r);return r}
 let potionButtons=[];
 function syncPotionButtons(){for(const {id,button,count} of potionButtons){const available=window.DungeonCampaignPotions?.availability(id);button.disabled=!count||!available?.ok;button.title=!count?'No potions remaining':available?.reason||'Open an active campaign to use';button.setAttribute('aria-label','Use '+F.catalog[id].name+' — '+button.title)}}
 function renderPotions(parent,s){
  heading(parent,'Potions');
  const api=window.DungeonCampaignPotions;
  if(api)parent.append(el('p','potion-note','Restore up to 30 health, mana or armor. No turn spent. Potion use cannot be undone; earlier undo history is cleared.'));
  potionButtons=[];
  for(const [id,d] of Object.entries(F.catalog).filter(([,d])=>d.kind==='potion')){
   const count=s.potions[id]||0,r=row(parent,d,count+'/3');
   if(api){const button=el('button','potion-use','Use');button.type='button';button.onclick=()=>{const result=api.use(id);renderSafe();if(result.ok&&mobile())close('bag');else if(!result.ok){const note=el('p','pending',result.reason);wins.bag.body.prepend(note)}};r.append(button);potionButtons.push({id,button,count})}
  }
  syncPotionButtons()
 }
 function heading(parent,txt){parent.append(el('div','section',txt))}
 function journal(parent){const a=el('a','journal','Open Adventurer’s Journal ↗');a.href='./player-framework-test.html';a.target='_blank';a.rel='noopener';parent.append(a)}
 function badge(id,n){const b=$('[data-count="'+id+'"]');b.hidden=!n;b.textContent=n}
 function render(){
  model.refresh();const s=model.snapshot(),bag=wins.bag.body,collection=wins.case.body,trophy=wins.trophy.body;
  bag.replaceChildren();collection.replaceChildren();trophy.replaceChildren();
  if(model.warning)bag.append(el('p','pending',model.warning));
  const stats=el('div','summary');stats.append(el('b','','🪙 '+s.gold+' Gold'),el('b','','🎒 '+s.backpack.length+'/'+s.capacity));bag.append(stats);
  if(s.pending.length){bag.append(el('div','pending',s.pending.length+' pending reward(s) · manage your backpack'));for(const x of s.pending.slice(0,5))row(bag,F.catalog[x.id],'','Pending')}
  renderPotions(bag,s);
  heading(bag,'Recent finds');const recent=recentFinds(5);if(!recent.length)bag.append(el('p','small','No rewards yet.'));for(const r of recent)row(bag,F.catalog[r.id],'×'+r.qty,r.source==='vault'?'Treasure Vault':r.source==='monster'?'Monster reward':'Test reward');

  heading(bag,'Equipped · next move');let worn=0;for(const slot of F.SLOTS){const x=s.equipped[slot];if(x){worn++;row(bag,F.catalog[x.id],'',F.equipmentBonusText?.(x.id)||slot)}}if(!worn)bag.append(el('p','small','No equipment bonuses active.'));
  heading(bag,'Backpack');for(const x of s.backpack)row(bag,F.catalog[x.id],'',F.equipmentBonusText?.(x.id));journal(bag);
  collection.append(el('div','summary',Object.keys(s.collection).length+' unique collectibles'));for(const [id,n] of Object.entries(s.collection))row(collection,F.catalog[id],'×'+n);if(!Object.keys(s.collection).length)collection.append(el('p','small','No collectibles yet.'));journal(collection);
  trophy.append(el('div','summary','Shared journal trophies · '+Object.keys(s.trophies).length+'/5'));for(const [id,d] of Object.entries(F.trophies))row(trophy,{...d,icon:s.trophies[id]?d.icon:'🔒',locked:!s.trophies[id],mastery:s.trophies[id]?(d.max===1?3:s.trophies[id]):0},s.trophies[id]?d.max>1?'Tier '+s.trophies[id]:'Earned':'Locked');journal(trophy);
  const last=recentFinds(5),lastSeenIndex=last.findIndex(r=>r.token===lastSeenToken);
  unread=lastSeenIndex<0?last.length:lastSeenIndex;
  const newRarity=unread?F.catalog[last[0]?.id]?.rarity:null;
  const bagBadge=$('[data-count="bag"]');badge('bag',s.pending.length||unread);
  bagBadge.style.background=rarityColors[newRarity]||'#f1bf69';badge('case',Object.keys(s.collection).length);badge('trophy',Object.keys(s.trophies).length);const compact=$('.compact-count');compact.hidden=!(s.pending.length||unread);compact.textContent=s.pending.length||unread;compact.style.background=rarityColors[newRarity]||'#f1bf69';$('.compact').setAttribute('aria-label','Expand possessions dock'+(s.pending.length?', '+s.pending.length+' pending rewards':unread?', '+unread+' recent finds':''));
 }
 $('.compact').onclick=()=>{if(mobile())open(state.compactIcon);else{state.visibility='expanded';sync()}};$('.collapse').onclick=()=>{state.visibility='compact';names.forEach(n=>state.open[n]=false);settingsOpen=false;sync()};
 all('[data-open]').forEach(b=>b.onclick=()=>state.open[b.dataset.open]?close(b.dataset.open):open(b.dataset.open));
 $('.prefs-btn').onclick=()=>settingsOpen?close('prefs'):openPrefs();
 dock.addEventListener('mouseenter',()=>{if(!mobile()&&state.hoverExpand&&state.visibility==='compact'){state.visibility='expanded';sync()}});
 dock.addEventListener('mouseleave',()=>{if(!mobile()&&state.hoverExpand&&state.autoHide&&!names.some(n=>state.open[n])&&!settingsOpen){state.visibility='compact';sync()}});
 drag($('.grip'),dock,r=>state.dock={x:r.x,y:r.y});
 window.addEventListener('resize',()=>{if(mobile()){const first=names.find(n=>state.open[n]);names.forEach(n=>state.open[n]=!settingsOpen&&n===first)}sync()});
 function renderSafe(){try{render()}catch(e){console.warn('Loot panel render failed',e);for(const id of names){const b=wins[id].body;b.replaceChildren(el('p','pending','Loot data could not be displayed. Reopen the integration test while online to refresh the game files.'));journal(b)}}}
 window.addEventListener('storage',e=>{if(e.key===F.STORAGE_KEY)renderSafe()});window.addEventListener('dungeon-player-framework-change',renderSafe);window.addEventListener('focus',renderSafe);
 window.addEventListener('dungeon-campaign-combat-change',syncPotionButtons);
 function mirrorCampaignTrophies(){
  try{
   const raw=JSON.parse(localStorage.getItem('dungeon-match-integration-test-save-v1')||'null');
   const t=raw?.state?.trophies;if(!t||raw?.format!=='dungeon-match')return;
   const tiers={clarity:t.clarityTier||(t.clarity?1:0),sigil:t.sigilTier||0,dice:t.diceEmblem?1:0,rune:t.runeTier||0,vault:t.vaultExplorer?1:0};
   model.refresh();
   for(const [id,tier] of Object.entries(tiers))if(Number.isInteger(tier)&&tier>0&&tier<=F.trophies[id].max&&tier>(model.snapshot().trophies[id]||0))model.grantTrophy({id,tier,source:'test',token:'campaign-trophy:'+id+':'+tier});
  }catch(e){console.warn('Test trophy mirror unavailable',e)}
 }
 window.addEventListener('dungeon-integration-campaign-saved',mirrorCampaignTrophies);
 sync();mirrorCampaignTrophies();renderSafe();
})();
