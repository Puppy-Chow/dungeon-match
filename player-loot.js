/* Floating Possessions Lab adapted to the shared test player framework.
   Layout-only preferences; previous prototype sample ownership is never imported. */
(function(){
 'use strict';
 const F=window.DungeonPlayerFramework;if(!F||document.getElementById('dm-loot-host'))return;
 const model=F.create(localStorage),key='dungeon-match-player-loot-layout-test-v2';
 const adventureLevel=()=>F.adventureLevel?.(localStorage)??1;
 const levelLabel=d=>F.equipmentLevelText?.(d,adventureLevel())||'';
 const eligible=d=>F.canEquip?.(d,adventureLevel())??true;
 const requirement=(d,worn=false)=>el('div',eligible(d)?'sub':'pending',levelLabel(d)+(worn&&!eligible(d)?' · Inactive':''));
 let shownLevel=null;
 const names=['bag','gear','case','trophy','profile','shop'],labels={bag:'Bag',gear:'Gear',case:'Collection',trophy:'Trophies',profile:'Profile',shop:'Shop'},icons={bag:'🎒',gear:'⚔',case:'💎',trophy:'🏆',profile:'♙',shop:'⚖'};
 let saved={};try{const raw=localStorage.getItem(key);if(raw)saved=JSON.parse(raw)||{};else{const legacy=JSON.parse(localStorage.getItem('dungeon-match-floating-possessions-lab-v1')||'{}')||{};saved={mode:legacy.mode,orientation:legacy.orientation,compactIcon:legacy.compactIcon,autoHide:legacy.autoHide,hoverExpand:legacy.hoverExpand,dock:legacy.dock,positions:legacy.positions}}}catch(e){}
 const rarityColors=F.rarityColors||{Common:'#a1a1aa',Uncommon:'#6ed69c',Rare:'#72b5ff',Epic:'#c999ff',Legendary:'#f4c76e'};
 const rarityMark=F.rarityMark||function(d){const n=['Common','Uncommon','Rare','Epic','Legendary'].indexOf(d?.rarity)+1;return n?'◆'.repeat(n)+'◇'.repeat(5-n):''};
 // Older cached v1 model still supports snapshot(). Avoid crashing the entire dock.
 function recentFinds(limit=5){if(typeof model.recent==='function')return model.recent(limit);const s=model.snapshot();return Object.entries(s.receipts||{}).filter(([,r])=>r?.kind==='item'&&F.catalog[r.id]&&!['empty','zonk'].includes(F.catalog[r.id].kind)&&(r.accepted===undefined||r.accepted>0||r.pending>0)).slice(-limit).reverse().map(([token,r])=>({token,...r}))}
 const state={mode:saved.mode==='separate'?'separate':'group',orientation:['horizontal','vertical','diagonal'].includes(saved.orientation)?saved.orientation:'horizontal',
 compactIcon:names.includes(saved.compactIcon)?saved.compactIcon:'bag',visibility:['compact','expanded','hidden'].includes(saved.visibility)?saved.visibility:'compact',
 autoHide:saved.autoHide!==false,hoverExpand:!!saved.hoverExpand,dock:saved.dock||{},positions:saved.positions||{},open:Object.fromEntries(names.map(n=>[n,!!saved.open?.[n]]))};
 if(state.visibility!=='expanded')names.forEach(n=>state.open[n]=false);
 const gearKey=x=>x.uid+':'+x.id;
 const ownedGear=s=>[...(s.backpack||[]),...(s.pending||[]),...Object.values(s.equipped||{}).filter(Boolean)];
 // Do not label all legacy items as new on the first upgrade.
 let seenGear=new Set(Array.isArray(saved.seenGear)?saved.seenGear:ownedGear(model.snapshot()).map(gearKey));
 let bagSort=['newest','rarity','slot','name'].includes(saved.bagSort)?saved.bagSort:'newest';
 let bagFilter=['all','eligible','locked',...(F.RARITIES||[]),...(F.SLOTS||[])].includes(saved.bagFilter)?saved.bagFilter:'all';
 let selectedGear=null,bagMessage='',lastShopAvailable=null;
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
 .quick-loot{position:absolute;bottom:calc(100% + 7px);right:0;width:min(340px,calc(100vw - 16px));max-height:min(65dvh,420px);overflow:auto;background:#2e243b;border:1px solid #ae8ec3;border-radius:13px;padding:10px;box-shadow:0 8px 25px #000b}
 .quick-loot h3{font-size:15px;margin:0 0 8px;color:#f4d38e}
 .quick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
 .quick-grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:48px;padding:5px 2px;font-size:12px;overflow-wrap:anywhere}
 .quick-grid .quick-icon{font-size:24px;line-height:1.2}.quick-grid .quick-count{font-weight:700;color:#f4d38e}
 .quick-links{margin-top:8px;border-top:1px solid #725b84;padding-top:8px;grid-template-columns:repeat(4,minmax(0,1fr))}
 .quick-loot .quick-status{font-size:12px;margin:6px 0 0;color:#f4d38e}
 .dockbtn{position:relative;font-size:12px;display:flex;align-items:center;flex-direction:column;gap:1px;min-width:48px}.dockbtn b{font-size:20px;line-height:1.1}.compact{font-size:23px;min-height:44px;min-width:44px;position:relative}
 .grip{touch-action:none;cursor:grab;padding:6px 4px}.count{position:absolute;right:1px;top:0;background:#f1bf69;color:#261b2c;border-radius:10px;min-width:14px;padding:1px 3px;font-size:10px}
 .window{position:fixed;left:16px;top:70px;width:min(320px,calc(100vw - 24px));height:350px;min-width:240px;min-height:175px;max-width:calc(100vw - 14px);max-height:calc(100dvh - 14px);background:#2e233dfc;border:1px solid #ae8ec3;border-radius:13px;box-shadow:0 10px 30px #0009;display:flex;flex-direction:column;overflow:hidden;resize:both}
 .handle{touch-action:none;cursor:grab;display:flex;align-items:center;gap:5px;background:#49365d;padding:6px 8px;flex:none;min-height:42px}.handle strong{flex:1;color:#efca86}.handle button{min-width:34px}
 .mobile-tabs{display:none}
 .shop-header{padding:12px;border:1px solid #ae8a50;background:linear-gradient(150deg,#4d362b,#2c223a);border-radius:10px;margin-bottom:10px}.shop-header strong{font-size:18px;color:#f3d38f}.shop-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:8px 0}.shop-tabs button{padding:6px 2px;min-width:0;font-size:12px}.shop-tabs button.active{background:#805c31;border-color:#efd19a;color:#fff0cd}.shop-stock{display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:7px}.shop-card{display:flex;flex-direction:column;align-items:center;text-align:center;gap:5px;border:1px solid var(--rarity,#775b8e);border-radius:10px;background:#392b49;padding:9px;min-width:0}.shop-card .ico{font-size:36px;width:auto}.shop-card .name{font-size:15px}.shop-card button{margin-top:auto;width:100%;min-height:44px}.shop-buy{background:#715027;border-color:#e3b76b;color:#fff2cb;font-weight:700}.shop-status{min-height:20px;color:#f4d28a;overflow-wrap:anywhere}.shop-locked{font-size:13px;color:#ffe1ac}.shop-sale{min-height:44px;flex:none}.shop-row .name{min-width:0}.shop-upgrade{padding:13px;border:1px solid #ae8a50;border-radius:9px;background:#392b49;margin:8px 0}.shop-upgrade button{width:100%;min-height:44px}
 .gear-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px} .gear-groups>.section{text-align:center;margin:6px 0}.gear-card{min-width:0}.profile-stats-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}.profile-stat{padding:8px;border:1px solid #745a87;background:#392b49;border-radius:8px;min-width:0}.profile-stat strong{display:block;font-size:18px;color:#f4d28a;overflow-wrap:anywhere}.profile-stat span{font-size:11px;color:#d2bfdc}.profile-equipped .row{padding:5px 0}.profile-equipped .ico{font-size:20px;width:28px}.gear-card{display:flex;flex-direction:column;gap:4px;text-align:center;align-items:center;min-height:124px;padding:9px;margin:0;background:#392b49;border:1px solid var(--rarity,#6d527f);border-radius:9px}.gear-card .ico{font-size:34px;width:52px}.gear-card .name{font-size:15px}.gear-card .slot{font-size:10px;text-transform:uppercase;color:#c6b5ce;letter-spacing:.05em}.gear-card button{font-size:11px;min-height:32px;margin-top:auto}.gear-card.empty{opacity:.72}.profile-hero{text-align:center;padding:12px 4px}.profile-avatar{display:grid;place-items:center;margin:0 auto 9px;width:90px;height:90px;border:2px solid #e9c47b;border-radius:50%;background:#38264c;font-size:48px;overflow:hidden}.profile-name{font-size:21px;font-weight:750;color:#f4d28a;overflow-wrap:anywhere}.profile-motto{color:#dccde5;font-style:italic;overflow-wrap:anywhere;margin:6px 0 12px}.profile-editor label{display:block;margin:8px 0 4px;color:#e6cba0}.profile-editor input,.profile-editor select,.profile-editor textarea{display:block;width:100%;font:inherit;color:inherit;background:#20182c;border:1px solid #9175a5;border-radius:8px;padding:9px;min-height:42px}.profile-editor textarea{resize:vertical;min-height:65px}.profile-editor button{margin-top:10px;width:100%}.profile-status{color:#f4d28a;font-size:12px;margin-top:7px;overflow-wrap:anywhere}
 .body{overflow:auto;padding:10px;flex:1;overscroll-behavior:contain}.summary{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;border-bottom:1px solid #755a87;padding-bottom:7px;margin-bottom:7px;color:#f4d28a}
 .row{display:flex;align-items:center;gap:7px;padding:7px 0;border-bottom:1px solid #564165;min-width:0}.ico{font-size:24px;width:32px;text-align:center;flex:none}.name{min-width:0;flex:1;font-weight:650;overflow-wrap:anywhere}.sub{font-size:11px;color:#c6b5ce;margin-top:2px}.rarity{font-size:11px;color:var(--rarity,#d7c8e0)}
 .section{font-weight:700;color:#efca86;margin:12px 0 4px}.pending{background:#473923;border:1px solid #cda760;border-radius:7px;padding:8px;color:#ffe1ab}.small{font-size:12px;color:#d2bfdc;margin:6px 0}.journal{display:block;text-align:center;background:#483754;padding:9px;border-radius:8px;margin-top:10px;text-decoration:none}
 .bag-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:8px 0}.bag-controls label{display:flex;flex-direction:column;gap:3px;color:#d2bfdc;font-size:12px;min-width:0}.bag-controls select{width:100%;min-width:0;min-height:42px}
 .bag-item.row{width:100%;text-align:left;background:#382b48;border:1px solid var(--rarity,#755a87);border-radius:9px;margin:5px 0;padding:8px;min-height:64px;color:#f6edfa}.bag-item[aria-expanded=true]{background:#49365c;outline:1px solid #f2ce84}.bag-item .ico{width:42px;font-size:32px}.bag-item .name{font-size:14px}.bag-item .sub{font-size:12px}.bag-item .pending{font-size:12px;padding:3px 5px;margin-top:4px}.bag-more{font-size:17px;color:#dec79b;flex:none}.bag-new{font-size:10px;color:#fff1be;background:#674a23;border:1px solid #e5b96b;border-radius:5px;padding:2px 5px;align-self:flex-start;white-space:nowrap}
 .bag-detail{padding:10px;border:1px solid var(--rarity,#a68ac1);background:#241a31;border-radius:10px;margin:3px 0 9px;overflow-wrap:anywhere}.bag-detail-title{font-weight:800;color:#ffe1ab;font-size:16px;margin-bottom:4px}.bag-compare{padding:8px;background:#191321;border:1px solid #5e4873;border-radius:8px;margin:8px 0}.bag-compare-title{color:#d9c4e4;font-size:12px;margin-bottom:4px}.bag-delta{font-weight:700;padding:5px 0;font-size:13px}.bag-delta[data-direction=up]{color:#80dfaa}.bag-delta[data-direction=down]{color:#ffad9d}.bag-delta[data-direction=same]{color:#d3c4dc}.bag-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.bag-actions button{min-height:44px;flex:1 1 100px;font-size:13px}.bag-actions .bag-equip{background:#926729;color:#fff3d2;border-color:#efd28f;font-weight:800;flex-basis:100%}.bag-actions .bag-discard{color:#ffc3b6}.bag-status:not(:empty){position:sticky;top:0;z-index:2;padding:8px;border:1px solid #cda760;background:#32263e;border-radius:8px;margin:0 0 8px;color:#ffe6ac}.bag-status:empty{display:none}
 .potion-use{flex:none;min-width:54px;min-height:42px;color:#ffe1a0;font-weight:700}.potion-note{font-size:12px;color:#d2bfdc;margin:4px 0 6px}
 .prefs label{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:8px 0;font-size:13px}.prefs input{width:19px;height:19px}.prefs select{min-width:110px;max-width:55%}
 @media(max-width:620px){
  .dock{right:8px;bottom:calc(82px + env(safe-area-inset-bottom));padding:4px;border-radius:14px}
  .dock[data-panel-open=true]{display:none}
  .dock .expanded{display:none!important}.dock .compact{display:flex!important;align-items:center;justify-content:center}
  .window{left:6px!important;right:6px!important;top:6px!important;bottom:calc(6px + env(safe-area-inset-bottom))!important;width:auto!important;height:auto!important;max-width:none;max-height:none;min-width:0;min-height:0;resize:none;border-radius:16px}
  .handle{cursor:default;min-height:54px;padding:7px 10px;font-size:16px}.handle button{min-width:44px;min-height:44px;font-size:0}.handle button::after{content:'×';font-size:25px;line-height:1}
  .mobile-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:7px;background:#241b31;border-top:1px solid #755a87;flex:none}
  .mobile-tabs button{min-width:0;min-height:50px;padding:5px 2px;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
  .mobile-tabs button b{font-size:21px;line-height:1}.mobile-tabs button.active{background:#69517e;border-color:#efca86;color:#fff2bd}
  .gear-card .name{font-size:17px}.gear-card button{min-height:40px}.body{padding:12px 12px 22px;font-size:16px}.summary{padding-bottom:10px;margin-bottom:10px}.row{padding:10px 0}.ico{font-size:28px;width:38px}.sub,.rarity{font-size:12px}.section{font-size:17px;margin-top:16px}.journal{padding:12px;margin-top:14px}
 }
 @media(max-width:420px){.mobile-tabs{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:5px}.mobile-tabs button{min-height:44px;font-size:10px;gap:3px}.mobile-tabs button b{font-size:18px}}
 </style>
 <div class="dock" data-visibility="compact" data-orientation="horizontal" aria-label="Floating possessions dock">
 <button type="button" class="compact" aria-label="Expand possessions dock"><span class="compact-icon">🎒</span><span class="count compact-count" hidden></span></button>
 <button type="button" class="grip expanded" aria-label="Drag dock">⠿</button>
 <button type="button" class="dockbtn expanded" data-open="bag" aria-label="Open Adventurer's Bag"><b>🎒</b>Bag<span class="count" data-count="bag" hidden></span></button>
 <button type="button" class="dockbtn expanded" data-open="gear" aria-label="Open Equipped Gear"><b>⚔</b>Gear</button>
 <button type="button" class="dockbtn expanded" data-open="case" aria-label="Open Collection Book"><b>💎</b>Collection<span class="count" data-count="case" hidden></span></button>
 <button type="button" class="dockbtn expanded" data-open="trophy" aria-label="Open Trophy Room"><b>🏆</b>Trophies<span class="count" data-count="trophy" hidden></span></button>
 <button type="button" class="dockbtn expanded" data-open="profile" aria-label="Open Adventurer Profile"><b>♙</b>Profile</button>
 <button type="button" class="dockbtn expanded" data-open="shop" aria-label="Open the Merchant"><b>⚖</b>Shop</button>
 <button type="button" class="expanded prefs-btn" aria-label="Dock settings">⚙</button><button type="button" class="expanded collapse" aria-label="Minimize dock">−</button>
 </div>`;
 const $=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const el=(tag,cl,text)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(text!=null)n.textContent=text;return n};
 const dock=$('.dock'),mobile=()=>matchMedia('(max-width:620px)').matches;
 let quickOpen=false;
 const quickMenu=el('div','quick-loot');quickMenu.hidden=true;quickMenu.id='quick-loot-menu';quickMenu.setAttribute('aria-label','Quick potions and possessions');dock.append(quickMenu);
 $('.compact').setAttribute('aria-controls',quickMenu.id);
 function closeQuick(){quickOpen=false;quickMenu.hidden=true;$('.compact').setAttribute('aria-expanded','false')}
 function renderQuick(){
  if(!quickOpen||!mobile()){closeQuick();return}
  const s=model.snapshot(),api=window.DungeonCampaignPotions;
  quickMenu.hidden=false;$('.compact').setAttribute('aria-expanded','true');
  quickMenu.replaceChildren(el('h3','','Quick potions'));
  const grid=el('div','quick-grid'),note=el('p','quick-status','');note.setAttribute('role','status');
  for(const [id,d] of Object.entries(F.catalog).filter(([,d])=>d.kind==='potion')){
   const count=s.potions[id]||0,available=api?.availability(id),b=el('button',''),icon=el('span','quick-icon',d.icon);
   b.type='button';F.paintIcon?.(icon,d,document);b.append(icon,el('span','',d.name.replace(' Potion','')),el('span','quick-count',count+'/3'));
   b.disabled=!count||!available?.ok;b.title=!count?'None remaining':available?.reason||'Open an active campaign to use';b.setAttribute('aria-label','Use '+d.name+', '+count+' remaining. '+b.title);
   b.onclick=()=>{const result=api.use(id);if(result.ok){closeQuick();renderSafe()}else{renderQuick();const status=quickMenu.querySelector('.quick-status');if(status)status.textContent=result.reason}};grid.append(b)
  }
  quickMenu.append(grid,note);
  const links=el('div','quick-grid quick-links');for(const id of [...names,'prefs']){const b=el('button','');b.type='button';b.append(el('span','quick-icon',id==='prefs'?'⚙':icons[id]),el('span','',id==='prefs'?'Settings':labels[id]));b.onclick=()=>id==='prefs'?openPrefs():open(id);links.append(b)}quickMenu.append(links)
 }
 document.addEventListener('pointerdown',e=>{if(quickOpen&&!e.composedPath().includes(dock))closeQuick()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&quickOpen){closeQuick();$('.compact').focus()}});

 function persist(){try{localStorage.setItem(key,JSON.stringify({mode:state.mode,orientation:state.orientation,compactIcon:state.compactIcon,visibility:state.visibility,autoHide:state.autoHide,hoverExpand:state.hoverExpand,dock:state.dock,positions:state.positions,open:state.open,lastSeenToken,seenGear:[...seenGear],bagSort,bagFilter}))}catch(e){}}
 function clamp(n,min,max){return Math.max(min,Math.min(max,Number.isFinite(n)?n:min))}
 function position(win,id){if(mobile())return;const p=state.positions[id]||{},w=clamp(p.w||(id==='shop'?470:id==='gear'?370:320),240,innerWidth-14),h=clamp(p.h||(id==='shop'?590:id==='gear'?655:id==='profile'?510:340),175,innerHeight-14);win.style.width=w+'px';win.style.height=h+'px';win.style.left=clamp(p.x??(id==='bag'?innerWidth-w-12:id==='case'?innerWidth-w-44:12),7,innerWidth-w-7)+'px';win.style.top=clamp(p.y??72,7,innerHeight-h-7)+'px'}
 function drag(handle,target,onEnd){let d=null;handle.addEventListener('pointerdown',e=>{if(mobile()||e.button!==0||e.target.closest('button')&&handle!==$('.grip'))return;const r=target.getBoundingClientRect();d={id:e.pointerId,x:e.clientX,y:e.clientY,l:r.left,t:r.top};handle.setPointerCapture(e.pointerId);e.preventDefault()});handle.addEventListener('pointermove',e=>{if(!d||d.id!==e.pointerId)return;target.style.left=clamp(d.l+e.clientX-d.x,5,innerWidth-target.offsetWidth-5)+'px';target.style.top=clamp(d.t+e.clientY-d.y,5,innerHeight-target.offsetHeight-5)+'px';target.style.right='auto';target.style.bottom='auto'});const end=e=>{if(!d||d.id!==e.pointerId)return;d=null;onEnd(target.getBoundingClientRect());persist()};handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end)}
 const wins={};
 function close(id){state.open[id]=false;if(id==='prefs')settingsOpen=false;if(state.autoHide&&!names.some(n=>state.open[n])&&!settingsOpen)state.visibility='compact';sync()}
 function makeWin(id,title){const win=el('div','window');win.hidden=true;win.dataset.win=id;win.setAttribute('role','dialog');win.setAttribute('aria-label',title);const head=el('div','handle'),label=el('strong','',title),min=el('button','','—');min.type='button';min.setAttribute('aria-label','Close '+title);min.onclick=()=>close(id);head.append(label,min);const tabs=el('nav','mobile-tabs');tabs.setAttribute('aria-label','Possessions sections');for(const tabId of [...names,'prefs']){const tabLabel=tabId==='prefs'?'Settings':labels[tabId],button=el('button');button.type='button';button.dataset.mobileOpen=tabId;button.setAttribute('aria-label','Open '+(tabId==='prefs'?'loot settings':tabLabel));button.append(el('b','',tabId==='prefs'?'⚙':icons[tabId]),el('span','',tabLabel));button.onclick=()=>tabId==='prefs'?openPrefs():open(tabId);tabs.append(button)}const body=el('div','body');win.append(head,tabs,body);root.append(win);wins[id]={win,body};drag(head,win,r=>state.positions[id]={x:r.x,y:r.y,w:r.width,h:r.height});if('ResizeObserver'in window)new ResizeObserver(()=>{if(win.hidden||mobile())return;const r=win.getBoundingClientRect();state.positions[id]={x:r.x,y:r.y,w:r.width,h:r.height};persist()}).observe(win);return body}
 makeWin('bag','🎒 Adventurer’s Bag');makeWin('gear','⚔ Equipped Gear');makeWin('case','💎 Collection Book');makeWin('trophy','🏆 Trophy Room');makeWin('profile','♙ Adventurer Profile');makeWin('shop','⚖ Adventurer’s Merchant');const prefs=makeWin('prefs','⚙ Loot dock settings');prefs.classList.add('prefs');
 for(const {win} of Object.values(wins))win.append(win.querySelector('.mobile-tabs'));
 function dropdown(label,values,selected,fn){const l=el('label','',label),sel=el('select');for(const [value,text] of values){const o=el('option','',text);o.value=value;sel.append(o)}sel.value=selected;sel.onchange=()=>{fn(sel.value);sync()};l.append(sel);prefs.append(l)}
 function check(label,value,fn){const l=el('label','',label),input=el('input');input.type='checkbox';input.checked=value;input.onchange=()=>{fn(input.checked);sync()};l.append(input);prefs.append(l)}
 dropdown('Window mode',[['group','Grouped'],['separate','Separate']],state.mode,v=>state.mode=v);
 dropdown('Dock layout',[['horizontal','Horizontal'],['vertical','Vertical'],['diagonal','Diagonal']],state.orientation,v=>{state.orientation=v;state.dock={}});
 dropdown('Compact icon',names.map(n=>[n,icons[n]+' '+labels[n]]),state.compactIcon,v=>state.compactIcon=v);
 check('Auto-hide',state.autoHide,v=>state.autoHide=v);check('Expand on hover (PC)',state.hoverExpand,v=>state.hoverExpand=v);
 const hide=el('button','','Hide dock to small tab');hide.onclick=()=>{settingsOpen=false;names.forEach(n=>state.open[n]=false);state.visibility='hidden';sync()};prefs.append(hide);
 const reset=el('button','','Reset window positions');reset.onclick=()=>{state.dock={};state.positions={};sync()};prefs.append(reset);
 function open(id){closeQuick();if(mobile()||state.mode==='group')names.forEach(n=>{if(n!==id)state.open[n]=false});state.open[id]=true;settingsOpen=false;state.visibility='expanded';wins[id].win.style.zIndex=String(++z+100);sync();
  if(id==='bag'){try{model.refresh();lastSeenToken=recentFinds(1)[0]?.token||'';unread=0;persist()}catch(e){console.warn('Recent finds unavailable',e)}}renderSafe()
 }
 function openPrefs(){closeQuick();settingsOpen=true;names.forEach(n=>state.open[n]=false);state.visibility='expanded';wins.prefs.win.style.zIndex=String(++z+100);sync()}
 function sync(){dock.dataset.orientation=state.orientation;dock.dataset.visibility=state.visibility;
  // Explicit hidden state prevents a duplicate button even if CSS or later data rendering fails.
  $('.compact').hidden=!mobile()&&state.visibility==='expanded';all('.expanded').forEach(b=>b.hidden=mobile()||state.visibility!=='expanded');
  if(mobile()||state.mode==='group'){const first=names.find(n=>state.open[n]);names.forEach(n=>state.open[n]=!settingsOpen&&n===first)}
  $('.compact-icon').textContent=state.visibility==='hidden'?'‹':icons[state.compactIcon];dock.dataset.panelOpen=String(mobile()&&(settingsOpen||names.some(n=>state.open[n])));if(!mobile()||dock.dataset.panelOpen==='true')closeQuick();
 if(!mobile()&&Number.isFinite(state.dock.x)&&Number.isFinite(state.dock.y)){dock.style.left=clamp(state.dock.x,5,innerWidth-dock.offsetWidth-5)+'px';dock.style.top=clamp(state.dock.y,5,innerHeight-dock.offsetHeight-5)+'px';dock.style.right='auto';dock.style.bottom='auto'}else{dock.style.left='';dock.style.top='';dock.style.right='';dock.style.bottom=''}
 for(const id of [...names,'prefs']){const w=wins[id].win;w.hidden=id==='prefs'?!settingsOpen:!state.open[id];all('[data-mobile-open]').forEach(b=>b.classList.toggle('active',b.dataset.mobileOpen===(settingsOpen?'prefs':names.find(n=>state.open[n]))));if(!w.hidden){if(!w.style.zIndex)w.style.zIndex=String(++z+100);position(w,id)}}persist()}
 function row(parent,d,qty,desc,tag='div'){if(!d)d={icon:'?',name:'Item not available in this cached version'};const r=el(tag,'row'),icon=el('span','ico',d.icon),body=el('div','name',d.name);if(!d.locked)F.paintIcon?.(icon,d,document,{mastery:d.mastery});if(d.rarity){const rarity=el('div','rarity',d.rarity+' '+rarityMark(d));rarity.style.setProperty('--rarity',rarityColors[d.rarity]);body.append(rarity)}if(desc)body.append(el('div','sub',desc));if(d.kind==='equipment'&&levelLabel(d))body.append(requirement(d));r.append(icon,body,el('span','',qty||''));parent.append(r);return r}
 let potionButtons=[];
 function syncPotionButtons(){if(quickOpen)renderQuick();for(const {id,button,count} of potionButtons){const available=window.DungeonCampaignPotions?.availability(id);button.disabled=!count||!available?.ok;button.title=!count?'No potions remaining':available?.reason||'Open an active campaign to use';button.setAttribute('aria-label','Use '+F.catalog[id].name+' — '+button.title)}}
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
 function journal(parent,tab='',label='Open Adventurer’s Journal ↗'){const a=el('a','journal',label);a.href='./player-framework-test.html'+(tab?'#'+tab:'');a.target='_blank';a.rel='noopener';parent.append(a)}
 const slotLabels={ring:'Ring',necklace:'Necklace',hat:'Hat',footwear:'Footwear',bottoms:'Bottoms',tops:'Tops'};
 function renderGear(s){const parent=wins.gear.body;parent.replaceChildren();const n=F.SLOTS.filter(slot=>s.equipped[slot]).length;parent.append(el('div','summary',n+'/6 slots equipped · Level '+adventureLevel()),el('p','small','Eligible equipment bonuses apply from your next move. Locked worn gear stays in its slot but gives no bonus.'));const groups=el('div','gear-groups');parent.append(groups);heading(groups,'Offensive');heading(groups,'Defensive');for(const slot of ['ring','footwear','necklace','bottoms','hat','tops']){const x=s.equipped[slot],d=x&&F.catalog[x.id],card=el('div','gear-card'+(!d?' empty':'')),icon=el('span','ico',d?.icon||'·'),name=el('div','name');if(d){F.paintIcon?.(icon,d,document);card.style.setProperty('--rarity',rarityColors[d.rarity])}name.append(el('div','slot',slotLabels[slot]),el('div','',d?.name||'Empty'));if(d){const rarity=el('div','rarity',d.rarity+' '+rarityMark(d));rarity.style.setProperty('--rarity',rarityColors[d.rarity]);name.append(rarity,el('div','sub',F.equipmentBonusText?.(d)||''));if(levelLabel(d))name.append(requirement(d,true));const b=el('button','unequip','Unequip');b.type='button';b.disabled=s.backpack.length>=s.capacity;b.title=b.disabled?'Backpack full — free a slot first':'Return item to backpack';b.onclick=()=>{try{model.refresh();if(model.snapshot().equipped[slot]?.uid!==x.uid)throw Error('Equipment changed. Refresh and try again.');model.unequip(slot);renderSafe()}catch(e){renderSafe();parent.append(el('p','pending',e.message))}};card.append(icon,name,b)}else card.append(icon,name);groups.append(card)}journal(parent,'gear','Manage equipment in Journal ↗');journal(parent,'art','Equipment Compendium ↗')}
 let profileKey=null,profileStatsState=null,profileStatsKey=null;
 function syncProfileStats(s=profileStatsState){
  if(!s)return;profileStatsState=s;const panel=wins.profile.body.querySelector('.profile-at-a-glance');if(!panel)return;
  const a=window.DungeonCampaignStats?.snapshot?.(),equipped=F.SLOTS.map(slot=>({slot,d:F.catalog[s.equipped[slot]?.id]})),tierSum=equipped.reduce((n,x)=>n+(x.d?F.RARITIES.indexOf(x.d.rarity)+1:0),0),trophyPoints=Object.values(s.trophies).reduce((n,v)=>n+v,0),trophyMax=Object.values(F.trophies).reduce((n,d)=>n+d.max,0);
  const discovered=F.equipmentDiscovered?.(s)||[];const key=JSON.stringify([adventureLevel(),a,equipped.map(x=>x.d?.name),s.trophies,s.collection,s.gold,s.backpack.length,s.capacity,s.pending.length,discovered]);if(profileStatsKey===key)return;profileStatsKey=key;panel.replaceChildren();
  heading(panel,'Adventure at a glance');const grid=el('div','profile-stats-grid');panel.append(grid);
  function stat(label,value){const item=el('div','profile-stat');item.append(el('span','',label),el('strong','',String(value)));grid.append(item)}
  const fmt=n=>Number.isFinite(n)?n.toLocaleString():'—';
  stat('Adventure level',a?fmt(a.level):'—');stat('Total XP',a?fmt(a.totalXP):'—');stat('Dungeon',a?fmt(a.stage):'—');stat('Dungeons cleared',a?fmt(a.dungeonsCleared):'—');
  stat('Score',a?fmt(a.score):'—');stat('Best chain',a?'×'+fmt(a.bestChain):'—');stat('Adventure turns',a?fmt(a.totalTurns):'—');stat('Gold',fmt(s.gold));
  stat('Gear rating (rarity tiers)',tierSum+'/30');stat('Equipment worn',equipped.filter(x=>x.d).length+'/6');stat('Active equipment',equipped.filter(x=>x.d&&eligible(x.d)).length+'/6');stat('Equipment discovered',discovered.length+'/'+(F.equipmentCatalog?.().length||30));stat('Trophies earned',Object.keys(s.trophies).length+'/'+Object.keys(F.trophies).length);stat('Trophy mastery',trophyPoints+'/'+trophyMax);
  stat('Collectibles owned',fmt(Object.values(s.collection).reduce((n,v)=>n+v,0)));stat('Unique collectibles',Object.keys(s.collection).length);
  if(s.pending.length)panel.append(el('p','pending',s.pending.length+' pending reward(s)'));
  heading(panel,'Equipped items');const list=el('div','profile-equipped');panel.append(list);for(const {slot,d} of equipped){if(d)row(list,d,'',slotLabels[slot]+(!eligible(d)?' · Inactive':''));else{const empty=el('div','row');empty.append(el('span','ico','·'),el('span','name',slotLabels[slot]),el('span','sub','Empty'));list.append(empty)}}
 }

 function renderProfile(s){const p=F.profileOf?.(s)||{name:'Adventurer',motto:'',avatar:'initials'},signature=JSON.stringify(p);if(profileKey===signature){syncProfileStats(s);return}profileKey=signature;profileStatsKey=null;const parent=wins.profile.body;parent.replaceChildren();const hero=el('div','profile-hero'),avatar=el('div','profile-avatar'),name=el('div','profile-name',p.name),motto=el('div','profile-motto',p.motto||'No motto yet'),editor=el('div','profile-editor'),status=el('p','profile-status');status.setAttribute('role','status');
 function paintAvatar(id,n){const d=F.catalog[id]||F.trophies[id];avatar.textContent=id==='initials'?n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'A':d?.icon||'A';if(d)F.paintIcon?.(avatar,d,document,{frame:false})}
 paintAvatar(p.avatar,p.name);hero.append(avatar,name,motto);parent.append(hero);const edit=el('button','profile-edit','Edit profile');edit.type='button';edit.disabled=typeof model.setProfile!=='function';parent.append(edit,editor,status);editor.hidden=true;
 const label=(txt,input)=>{const l=el('label','',txt);l.append(input);editor.append(l)};
 const nameInput=el('input','profile-input');nameInput.value=p.name;nameInput.maxLength=32;nameInput.type='text';label('Adventurer name',nameInput);
 const mottoInput=el('textarea','motto-input');mottoInput.value=p.motto;mottoInput.maxLength=100;mottoInput.rows=2;label('Motto',mottoInput);
 const choice=el('select','avatar-choice');for(const [id,txt] of F.AVATARS||[['initials','Initials']]){const opt=el('option','',txt);opt.value=id;choice.append(opt)}choice.value=p.avatar;label('Avatar',choice);
 nameInput.oninput=()=>paintAvatar(choice.value,nameInput.value);choice.onchange=()=>paintAvatar(choice.value,nameInput.value);
 const save=el('button','profile-save','Save profile'),cancel=el('button','','Cancel');save.type=cancel.type='button';editor.append(save,cancel);
 edit.onclick=()=>{editor.hidden=false;edit.hidden=true;status.textContent=''};cancel.onclick=()=>{profileKey=null;renderProfile(model.snapshot())};
 save.onclick=()=>{try{model.refresh();if(JSON.stringify(F.profileOf(model.snapshot()))!==signature)throw Error('Profile changed in another window. Reopen the editor and try again.');model.setProfile({name:nameInput.value,motto:mottoInput.value,avatar:choice.value});profileKey=null;renderProfile(model.snapshot());parent.querySelector('.profile-status').textContent='Profile saved.'}catch(e){status.textContent=e.message}};
 parent.append(el('div','profile-at-a-glance'));syncProfileStats(s);parent.append(el('p','small','Your profile is stored with your test journal, on this device. It does not affect combat.'))}
 let shopTab='equipment',shopMessage='',shopContext=null;
 function renderShop(s){
  const parent=wins.shop.body,api=window.DungeonCampaignShop,a=api?.availability?.()||{ok:false,stage:1,reason:'Open the campaign to trade.'};const context=a.battleId+'|'+a.ok;if(shopContext!==context){shopMessage='';shopContext=context}parent.replaceChildren();
  const head=el('div','shop-header');head.append(el('strong','','The Adventurer’s Merchant'),el('p','small','Supplies for the road ahead. Equipment stock changes with each dungeon.'));parent.append(head);
  const totals=el('div','summary');totals.append(el('b','','🪙 '+s.gold.toLocaleString()+' Gold'),el('b','','🎒 '+s.backpack.length+'/'+s.capacity));parent.append(totals);
  parent.append(el('p','shop-locked',a.ok?'The merchant is open for trade.':a.reason));
  const tabs=el('div','shop-tabs');parent.append(tabs);for(const [id,label] of [['equipment','Gear'],['potions','Potions'],['sell','Sell'],['upgrades','Upgrades']]){const button=el('button',shopTab===id?'active':'',label);button.type='button';button.setAttribute('aria-pressed',String(shopTab===id));button.onclick=()=>{shopTab=id;shopMessage='';renderShop(model.snapshot())};tabs.append(button)}
  const result=el('p','shop-status',shopMessage);result.setAttribute('role','status');parent.append(result);
  function transact(fn,success){try{const r=fn();shopMessage=r?.ok?success(r.result):r?.reason||'Trade unavailable.'}catch(e){shopMessage=e.message}renderSafe()}
  function action(label,reason,fn,cls='shop-buy'){const b=el('button',cls,label);b.type='button';b.disabled=!!reason;b.title=reason||label;b.onclick=fn;return b}
  const blocked=a.ok?'':a.reason;
  if(shopTab==='equipment'){
   heading(parent,'Dungeon '+a.stage+' stock');const grid=el('div','shop-stock');parent.append(grid);
   for(const offer of F.merchantStock?.(a.stage)||[]){const d=F.catalog[offer.id],card=el('div','shop-card'),icon=el('span','ico',d.icon),rarity=el('span','rarity',d.rarity+' '+rarityMark(d));F.paintIcon?.(icon,d,document);card.style.setProperty('--rarity',rarityColors[d.rarity]);rarity.style.setProperty('--rarity',rarityColors[d.rarity]);const sold=!!s.receipts[F.merchantStockToken?.(a.battleId,offer.id)],reason=blocked||(sold?'Sold during this visit.':s.backpack.length>=s.capacity?'Backpack full.':s.gold<offer.price?'Not enough Gold.':'');card.append(icon,el('div','name',d.name),rarity,el('div','sub',F.equipmentBonusText?.(d)||''),requirement(d),action(sold?'Sold out':'Buy · '+offer.price+' Gold',reason,()=>transact(()=>api.buy(offer.id),()=>d.name+' purchased. Check your backpack.')));if(reason&&!sold&&a.ok)card.append(el('span','sub',reason));grid.append(card)}
   parent.append(el('p','small','One of each offer per victory. You may buy gear before you meet its required level. Epic and Legendary items remain adventure discoveries.'));
  }else if(shopTab==='potions'){
   const price=F.merchantPrices?.potion||25;for(const [id,d] of Object.entries(F.catalog).filter(([,d])=>d.kind==='potion')){const count=s.potions[id]||0,r=row(parent,d,count+'/'+F.POTION_LIMIT,'Restore up to 30'),reason=blocked||(count>=F.POTION_LIMIT?'Potion pouch full.':s.gold<price?'Not enough Gold.':'');r.append(action('Buy '+price,reason,()=>transact(()=>api.buy(id),()=>d.name+' purchased.')))}
  }else if(shopTab==='sell'){
   const items=[...s.backpack,...s.pending];if(!items.length)parent.append(el('p','small','No spare equipment to sell.'));for(const x of items){const d=F.catalog[x.id],pending=s.pending.some(y=>y.uid===x.uid),r=row(parent,d,'',pending?'Pending reward':'Backpack');r.append(action('Sell +'+d.sell,blocked,()=>{if(confirm('Sell '+d.name+' for '+d.sell+' Gold?'))transact(()=>api.sell(x.uid),n=>d.name+' sold for '+n+' Gold.');},'shop-sale'))}
   parent.append(el('p','small','Worn gear cannot be sold. Unequip it first.'));
  }else{
   const offer=F.merchantUpgrade?.(s.capacity);if(offer){const card=el('div','shop-upgrade');card.append(el('strong','','Expanded backpack'),el('p','',offer.from+' → '+offer.to+' equipment slots'),action('Upgrade · '+offer.price+' Gold',blocked||(s.gold<offer.price?'Not enough Gold.':''),()=>transact(()=>api.expand(offer.from),r=>'Backpack expanded to '+r.to+' slots.')));parent.append(card)}else parent.append(el('p','small','Maximum merchant backpack capacity reached.'));parent.append(el('p','small','Expansions are permanent in the shared test journal; potion limits stay separate.'))
  }
 }
 function badge(id,n){const b=$('[data-count="'+id+'"]');b.hidden=!n;b.textContent=n}
 function gearOrder(a,b){
  const da=F.catalog[a.id],db=F.catalog[b.id],tiers=F.RARITIES||['Common','Uncommon','Rare','Epic','Legendary'];
  if(bagSort==='rarity')return tiers.indexOf(db.rarity)-tiers.indexOf(da.rarity)||b.uid-a.uid;
  if(bagSort==='slot')return F.SLOTS.indexOf(da.slot)-F.SLOTS.indexOf(db.slot)||tiers.indexOf(db.rarity)-tiers.indexOf(da.rarity)||b.uid-a.uid;
  if(bagSort==='name')return da.name.localeCompare(db.name)||b.uid-a.uid;
  return b.uid-a.uid;
 }
 function gearMatches(x){const d=F.catalog[x.id];return bagFilter==='all'||(bagFilter==='eligible'&&eligible(d))||(bagFilter==='locked'&&!eligible(d))||d.rarity===bagFilter||d.slot===bagFilter}
 function bagAction(panel,label,handler,reason='',cls=''){const b=el('button',cls,label);b.type='button';b.disabled=!!reason;b.title=reason||label;b.onclick=handler;panel.append(b);return b}
 function bagItemDetails(parent,s,x,pending){
  const d=F.catalog[x.id],old=s.equipped[d.slot],prior=old&&F.catalog[old.id],bonus=F.equipmentBonus?.(d),prevBonus=F.equipmentBonus?.(prior);
  const ready=eligible(d),oldActive=prior&&eligible(prior),delta=(bonus?.percent||0)-(oldActive?prevBonus?.percent||0:0);
  const detail=el('div','bag-detail');detail.style.setProperty('--rarity',rarityColors[d.rarity]);detail.setAttribute('aria-label',d.name+' item actions');
  detail.append(el('div','bag-detail-title',d.name+' · '+(slotLabels[d.slot]||d.slot)),el('span','',F.equipmentBonusText?.(d)||''),requirement(d));
  const compare=el('div','bag-compare');compare.append(el('div','bag-compare-title','Currently equipped'));
  if(prior){row(compare,prior,'',F.equipmentBonusText?.(prior)||(oldActive?'':'Inactive'));if(!oldActive)compare.append(el('div','sub','Inactive at your current level'))}else compare.append(el('div','','Empty slot'));
  if(bonus){const change=el('div','bag-delta',(delta>0?'▲ +'+delta:delta<0?'▼ '+delta:'No change · 0')+' percentage points'+(!ready?' when eligible':''));change.dataset.direction=delta>0?'up':delta<0?'down':'same';compare.append(change)}detail.append(compare);
  if(prior)detail.append(el('div','sub',pending&&s.backpack.length>=s.capacity?'Replaced gear will be held in Pending Rewards.':'Replaced gear will return to your backpack.'));
  if(!ready)detail.append(el('p','small','Your level: '+adventureLevel()+'. You can keep this item until eligible.'));
  const actions=el('div','bag-actions');detail.append(actions);
  const shop=window.DungeonCampaignShop,trade=shop?.availability?.();
  function transact(fn,success){
   try{model.refresh();const now=model.snapshot(),current=[...now.backpack,...now.pending].find(y=>y.uid===x.uid&&y.id===x.id);
    if(!current)throw Error('Item no longer available. Select another item.');
    const message=fn(now);selectedGear=null;bagMessage=message||success;
   }catch(e){bagMessage=e.message}
   renderSafe();
  }
  bagAction(actions,ready?'Equip':'🔒 Equip · level '+(F.equipmentLevel?.(d)||'?'),()=>transact(now=>{
   if((now.equipped[d.slot]?.uid||null)!==(old?.uid||null))throw Error('Equipped item changed. Review the comparison and try again.');
   model.equip(x.uid);return d.name+' equipped.';
  }),ready?'':levelLabel(d),'bag-equip');
  if(pending)bagAction(actions,'Move to bag',()=>transact(()=>{model.transferPending(x.uid);return d.name+' moved to backpack.'}),s.backpack.length>=s.capacity?'Backpack full. Free a slot first.':'','bag-transfer');
  bagAction(actions,'Sell +'+d.sell+' Gold',()=>{if(!confirm('Sell '+d.name+' for '+d.sell+' Gold?'))return;transact(()=>{const result=shop.sell(x.uid);if(!result?.ok)throw Error(result?.reason||'Trade unavailable.');return d.name+' sold for '+result.result+' Gold.'})},trade?.ok?'':trade?.reason||'Visit the merchant after a victory.','bag-sell');
  if(!trade?.ok)detail.append(el('p','small','Selling opens after a dungeon victory.'));
  if(pending&&s.backpack.length>=s.capacity)detail.append(el('p','small','Backpack full — you can equip directly, or free space to move this reward.'));
  bagAction(actions,'Discard',()=>{if(!confirm('Permanently discard '+d.name+'?'))return;transact(()=>{model.dispose(x.uid,false);return d.name+' discarded.'})},'','bag-discard');
  bagAction(actions,'Close',()=>{selectedGear=null;bagMessage='';renderBag(model.snapshot())},'','bag-close');
  parent.append(detail);
 }
 function bagGearRow(parent,s,x,pending=false){
  const d=F.catalog[x.id];if(!d)return;
  const key=gearKey(x),expanded=selectedGear===key,b=row(parent,d,'',F.equipmentBonusText?.(d),'button');b.type='button';b.className='row bag-item';b.dataset.gearUid=String(x.uid);b.style.setProperty('--rarity',rarityColors[d.rarity]);b.setAttribute('aria-expanded',String(expanded));b.setAttribute('aria-label',d.name+' '+d.rarity+(seenGear.has(key)?'':' · New')+' · '+(expanded?'Close details':'View actions'));
  if(!seenGear.has(key))b.append(el('span','bag-new','NEW'));b.append(el('span','bag-more',expanded?'▴':'›'));
  b.onclick=()=>{selectedGear=expanded?null:key;bagMessage='';seenGear.add(key);persist();renderBag(model.snapshot())};
  if(expanded)bagItemDetails(parent,s,x,pending);
 }
 function renderBag(s){
  const bag=wins.bag.body,scroll=bag.scrollTop;
  const currentKeys=new Set(ownedGear(s).map(gearKey));seenGear=new Set([...seenGear].filter(k=>currentKeys.has(k)));
  if(selectedGear&&!currentKeys.has(selectedGear))selectedGear=null;
  bag.replaceChildren();
  if(model.warning)bag.append(el('p','pending',model.warning));
  const result=el('div','bag-status',bagMessage);result.setAttribute('role','status');bag.append(result);
  const stats=el('div','summary');stats.append(el('b','','🪙 '+s.gold+' Gold'),el('b','','🎒 '+s.backpack.length+'/'+s.capacity),el('span','','Level '+adventureLevel()));bag.append(stats);
  const pending=F.pendingStatus?.(s)||{count:s.pending.length,limit:3,blocked:s.pending.length>=3,resolve:Math.max(0,s.pending.length-2)};
  if(!pending.blocked)renderPotions(bag,s);
  // Pending rewards are never hidden by the backpack filters, even if a legacy save exceeds capacity.
  if(s.pending.length){heading(bag,'Pending rewards ('+pending.count+'/'+pending.limit+')');bag.append(el('div','pending',pending.blocked?'Resolve '+pending.resolve+' '+(pending.resolve===1?'item':'items')+' before the next dungeon or Vault round. No rewards will be lost.':'Equip eligible gear directly, move it into available space, or discard/sell it.'));for(const x of [...s.pending].sort(gearOrder))bagGearRow(bag,s,x,true)}
  if(pending.blocked)renderPotions(bag,s);
  heading(bag,'Backpack');
  const controls=el('div','bag-controls');
  function select(label,values,value,onChange){const l=el('label','',label),sel=el('select');sel.setAttribute('aria-label',label);for(const [v,t] of values){const o=el('option','',t);o.value=v;sel.append(o)}sel.value=value;sel.onchange=()=>{onChange(sel.value);selectedGear=null;bagMessage='';persist();renderBag(model.snapshot())};l.append(sel);controls.append(l)}
  select('Sort',[['newest','Newest first'],['rarity','Highest rarity'],['slot','Equipment slot'],['name','Name A–Z']],bagSort,v=>bagSort=v);
  select('Filter',[['all','All equipment'],['eligible','Ready to equip'],['locked','Level locked'],...(F.RARITIES||[]).map(v=>[v,v]),...(F.SLOTS||[]).map(v=>[v,slotLabels[v]||v])],bagFilter,v=>bagFilter=v);
  bag.append(controls);
  const items=s.backpack.filter(gearMatches).sort(gearOrder);if(!items.length)bag.append(el('p','small',s.backpack.length?'No equipment matches this filter.':'Your backpack is empty.'));for(const x of items)bagGearRow(bag,s,x);
  heading(bag,'Recent finds');const recent=recentFinds(5);if(!recent.length)bag.append(el('p','small','No rewards yet.'));for(const r of recent)row(bag,F.catalog[r.id],'×'+r.qty,r.source==='vault'?'Treasure Vault':r.source==='monster'?'Monster reward':r.source==='shop'?'Merchant purchase':'Test reward');
  journal(bag);bag.scrollTop=scroll||0;lastShopAvailable=!!window.DungeonCampaignShop?.availability?.()?.ok;persist();
 }
 function render(){
  model.refresh();shownLevel=adventureLevel();const s=model.snapshot(),collection=wins.case.body,trophy=wins.trophy.body;
  collection.replaceChildren();trophy.replaceChildren();
  renderBag(s);renderGear(s);renderProfile(s);if(state.open.shop)renderShop(s);
  collection.append(el('div','summary',Object.keys(s.collection).length+' unique collectibles'));for(const [id,n] of Object.entries(s.collection))row(collection,F.catalog[id],'×'+n);if(!Object.keys(s.collection).length)collection.append(el('p','small','No collectibles yet.'));journal(collection);
  trophy.append(el('div','summary','Shared journal trophies · '+Object.keys(s.trophies).length+'/5'));for(const [id,d] of Object.entries(F.trophies))row(trophy,{...d,icon:s.trophies[id]?d.icon:'🔒',locked:!s.trophies[id],mastery:s.trophies[id]?(d.max===1?3:s.trophies[id]):0},s.trophies[id]?d.max>1?'Tier '+s.trophies[id]:'Earned':'Locked');journal(trophy);
  const last=recentFinds(5),lastSeenIndex=last.findIndex(r=>r.token===lastSeenToken);
  unread=lastSeenIndex<0?last.length:lastSeenIndex;
  const newRarity=unread?F.catalog[last[0]?.id]?.rarity:null;
  const bagBadge=$('[data-count="bag"]');badge('bag',s.pending.length||unread);
  bagBadge.style.background=rarityColors[newRarity]||'#f1bf69';badge('case',Object.keys(s.collection).length);badge('trophy',Object.keys(s.trophies).length);const compact=$('.compact-count');compact.hidden=!(s.pending.length||unread);compact.textContent=s.pending.length||unread;compact.style.background=rarityColors[newRarity]||'#f1bf69';$('.compact').setAttribute('aria-label','Expand possessions dock'+(s.pending.length?', '+s.pending.length+' pending rewards':unread?', '+unread+' recent finds':''));
 }
 $('.compact').onclick=()=>{if(mobile()){if(quickOpen)closeQuick();else{model.refresh();quickOpen=true;renderQuick()}}else{state.visibility='expanded';sync()}};$('.collapse').onclick=()=>{state.visibility='compact';names.forEach(n=>state.open[n]=false);settingsOpen=false;sync()};
 all('[data-open]').forEach(b=>b.onclick=()=>state.open[b.dataset.open]?close(b.dataset.open):open(b.dataset.open));
 $('.prefs-btn').onclick=()=>settingsOpen?close('prefs'):openPrefs();
 dock.addEventListener('mouseenter',()=>{if(!mobile()&&state.hoverExpand&&state.visibility==='compact'){state.visibility='expanded';sync()}});
 dock.addEventListener('mouseleave',()=>{if(!mobile()&&state.hoverExpand&&state.autoHide&&!names.some(n=>state.open[n])&&!settingsOpen){state.visibility='compact';sync()}});
 drag($('.grip'),dock,r=>state.dock={x:r.x,y:r.y});
 window.addEventListener('resize',()=>{if(mobile()){const first=names.find(n=>state.open[n]);names.forEach(n=>state.open[n]=!settingsOpen&&n===first)}sync()});
 function renderSafe(){try{render()}catch(e){console.warn('Loot panel render failed',e);profileKey=null;for(const id of names){const b=wins[id].body;b.replaceChildren(el('p','pending','Loot data could not be displayed. Reopen the integration test while online to refresh the game files.'));journal(b)}}}
 window.addEventListener('storage',e=>{if((e.key===F.STORAGE_KEY||e.key===F.CAMPAIGN_SAVE_KEY))renderSafe()});window.addEventListener('dungeon-player-framework-change',renderSafe);window.addEventListener('focus',renderSafe);
 window.addEventListener('dungeon-campaign-combat-change',()=>{syncPotionButtons();syncProfileStats();if(state.open.shop)renderShop(model.snapshot());const available=!!window.DungeonCampaignShop?.availability?.()?.ok;if(state.open.bag&&selectedGear&&available!==lastShopAvailable)renderBag(model.snapshot())});
 window.DungeonLootDock={openShop:()=>open('shop'),openBag:()=>{open('bag');wins.bag.body.scrollTop=0}};
 function mirrorCampaignTrophies(){
  try{
   const raw=JSON.parse(localStorage.getItem('dungeon-match-integration-test-save-v1')||'null');
   const t=raw?.state?.trophies;if(!t||raw?.format!=='dungeon-match')return;
   const tiers={clarity:t.clarityTier||(t.clarity?1:0),sigil:t.sigilTier||0,dice:t.diceEmblem?1:0,rune:t.runeTier||0,vault:t.vaultExplorer?1:0};
   model.refresh();
   for(const [id,tier] of Object.entries(tiers))if(Number.isInteger(tier)&&tier>0&&tier<=F.trophies[id].max&&tier>(model.snapshot().trophies[id]||0))model.grantTrophy({id,tier,source:'test',token:'campaign-trophy:'+id+':'+tier});
  }catch(e){console.warn('Test trophy mirror unavailable',e)}
 }
 window.addEventListener('dungeon-integration-campaign-saved',()=>{mirrorCampaignTrophies();if(shownLevel!==adventureLevel())renderSafe()});
 sync();mirrorCampaignTrophies();renderSafe();
})();
