/* Dungeon Match player framework — v1 test namespace only.
   No combat hooks, production save keys, or external dependencies. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DungeonPlayerFramework = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SCHEMA = 1, BASE_CAPACITY = 12, POTION_LIMIT = 3;
  const STORAGE_KEY = 'dungeon-match-player-framework-lab-v1';
  const RARITIES = Object.freeze(['Common','Uncommon','Rare','Epic','Legendary']);
  const SLOTS = Object.freeze(['ring','necklace','hat','footwear','bottoms','tops']);
  const SOURCES = Object.freeze(['vault','monster','shop','test','test-ledger']);
  const assetPolicies = Object.freeze({
    'platform-emoji': Object.freeze({
      source:'Unicode character rendered by the player device',
      licenseStatus:'vendor-rendered-artwork',
      commercialStatus:'replace-or-pin-before-commercial-release',
      note:'The character is portable; the Apple, Google, Microsoft, Samsung or other artwork is not a project-owned asset.'
    })
  });
  // Sample equipment, Gold amounts and sell values are test fixtures, not game balancing.
  const catalog = {
    'health-potion': {name:'Health Potion',icon:'❤️',kind:'potion'},
    'mana-potion': {name:'Mana Potion',icon:'🔮',kind:'potion'},
    'shield-potion': {name:'Shield Potion',icon:'🛡️',kind:'potion'},
    'baby-dragon': {name:'Baby Dragon Plush',icon:'🐲',kind:'collectible',rarity:'Common',group:'Plushies'},
    'mimic-plush': {name:'Mimic Plush',icon:'🧸',kind:'collectible',rarity:'Rare',group:'Plushies'},
    'baby-owlbear': {name:'Baby Owlbear Plush',icon:'🦉',kind:'collectible',rarity:'Uncommon',group:'Plushies'},
    'ancient-key': {name:'Ancient Key',icon:'🗝️',kind:'collectible',rarity:'Common',group:'Curiosities'},
    moonstone: {name:'Moonstone Relic',icon:'🌙',kind:'collectible',rarity:'Epic',group:'Curiosities'},
    'sealed-scroll': {name:'Sealed Scroll',icon:'📜',kind:'collectible',rarity:'Legendary',group:'Curiosities'},
    'rubber-chicken': {name:'Rubber Chicken',icon:'🐔',kind:'zonk'},
    'empty-chest': {name:'Empty Chest',icon:'💨',kind:'empty'},
    'gold-25': {name:'25 Gold',icon:'🪙',kind:'gold',amount:25},
    'copper-ring': {name:'Copper Ring',icon:'💍',kind:'equipment',slot:'ring',rarity:'Common',sell:5},
    'moon-necklace': {name:'Moon Necklace',icon:'📿',kind:'equipment',slot:'necklace',rarity:'Uncommon',sell:10},
    'mage-hat': {name:'Mage Hat',icon:'🧙',kind:'equipment',slot:'hat',rarity:'Rare',sell:20},
    'trail-boots': {name:'Trail Boots',icon:'🥾',kind:'equipment',slot:'footwear',rarity:'Common',sell:5},
    'runic-bottoms': {name:'Runic Leggings',icon:'👖',kind:'equipment',slot:'bottoms',rarity:'Epic',sell:40},
    'dragon-top': {name:'Dragonweave Tunic',icon:'👕',kind:'equipment',slot:'tops',rarity:'Legendary',sell:80}
  };
  Object.assign(catalog,{
    'forest-dragon':{name:'Baby Forest Dragon Plush',icon:'🐲',kind:'collectible',group:'Plushies',rarity:'Uncommon'},
    'frost-dragon':{name:'Baby Frost Dragon Plush',icon:'🐲',kind:'collectible',group:'Plushies',rarity:'Rare'},
    'arcane-dragon':{name:'Baby Arcane Dragon Plush',icon:'🐲',kind:'collectible',group:'Plushies',rarity:'Epic'},
    'golden-dragon':{name:'Baby Golden Dragon Plush',icon:'🐲',kind:'collectible',group:'Plushies',rarity:'Legendary'}
  });
  const rarityColors=Object.freeze({Common:'#a1a1aa',Uncommon:'#6ed69c',Rare:'#72b5ff',Epic:'#c999ff',Legendary:'#f4c76e'});
  function rarityMark(def){const n=RARITIES.indexOf(def?.rarity)+1;return n?'◆'.repeat(n)+'◇'.repeat(5-n):''}
  const trophies = {
    clarity:{name:'Crystal of Clarity',icon:'🃏',quest:'Hall of Hidden Relics',max:3},
    sigil:{name:'Shattered Sigil Mastery',icon:'💎',quest:'Shattered Sigil',max:3},
    dice:{name:'Wayfinder Emblem',icon:'🎲',quest:'D20 Trials',max:1},
    rune:{name:'Shield Mastery',icon:'🔮',quest:'Rune Trials',max:3},
    vault:{name:'Vault Explorer',icon:'🗝️',quest:'Treasure Vault',max:1}
  };
  // All current item and trophy pictures are device-rendered emoji. Tag them
  // explicitly so release tooling can distinguish placeholders from cleared art.
  for (const value of [...Object.values(catalog),...Object.values(trophies)]) value.asset='platform-emoji';
  for (const value of [...Object.values(catalog),...Object.values(trophies)]) Object.freeze(value);
  Object.freeze(catalog); Object.freeze(trophies);
  const copy = value => JSON.parse(JSON.stringify(value));
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const item = id => typeof id==='string' && own(catalog,id) ? catalog[id] : null;
  const isInt = (n,min=0,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n)&&n>=min&&n<=max;
  const obj = v => !!v&&typeof v==='object'&&!Array.isArray(v);
  const fail = reason => {throw new Error(reason)};
  const fresh = () => ({schema:SCHEMA,revision:0,capacity:BASE_CAPACITY,gold:0,nextId:1,
    backpack:[],equipped:Object.fromEntries(SLOTS.map(x=>[x,null])),potions:{},collection:{},trophies:{},pending:[],receipts:{}});
  function validate(s) {
    if(!obj(s)||s.schema!==SCHEMA||!isInt(s.revision)||!isInt(s.capacity,BASE_CAPACITY,100)||!isInt(s.gold)||!isInt(s.nextId,1)||
       !Array.isArray(s.backpack)||s.backpack.length>s.capacity||!Array.isArray(s.pending)||!obj(s.equipped)||
       !obj(s.potions)||!obj(s.collection)||!obj(s.trophies)||!obj(s.receipts)) fail('Invalid or unsupported player data.');
    if(Object.keys(s.equipped).length!==SLOTS.length||SLOTS.some(k=>!own(s.equipped,k))) fail('Invalid equipment slots.');
    const seen = new Set();
    const gear = (x,slot=null) => {
      if(!obj(x)||!isInt(x.uid,1,s.nextId-1)||seen.has(x.uid)||item(x.id)?.kind!=='equipment'||(slot&&item(x.id).slot!==slot))fail('Invalid or duplicate equipment.');
      seen.add(x.uid);
    };
    s.backpack.forEach(x=>gear(x));s.pending.forEach(x=>gear(x));
    for(const slot of SLOTS)if(s.equipped[slot]!==null)gear(s.equipped[slot],slot);
    for(const [id,n] of Object.entries(s.potions))if(item(id)?.kind!=='potion'||!isInt(n,1,POTION_LIMIT))fail('Invalid potion count.');
    for(const [id,n] of Object.entries(s.collection))if(item(id)?.kind!=='collectible'||!isInt(n,1))fail('Invalid collection count.');
    for(const [id,n] of Object.entries(s.trophies))if(!own(trophies,id)||!isInt(n,1,trophies[id].max))fail('Invalid trophy mastery.');
    for(const [token,r] of Object.entries(s.receipts)) {
      if(!/^[A-Za-z0-9_.:|~-]{1,200}$/.test(token)||!obj(r)||!SOURCES.includes(r.source)||!['item','trophy'].includes(r.kind))fail('Invalid reward receipt.');
      if(r.kind==='item'&&(!item(r.id)||!isInt(r.qty,1,1000)))fail('Invalid item receipt.');
      if(r.kind==='trophy'&&(!own(trophies,r.id)||!isInt(r.qty,1,trophies[r.id].max)))fail('Invalid trophy receipt.');
    }
    return true;
  }
  function addInt(a,b){if(!isInt(a+b))fail('Amount exceeds supported maximum.');return a+b}
  function credit(s,n){s.gold=addInt(s.gold,n)}
  function receipt(s,token,source,kind,id,qty) {
    if(typeof token!=='string'||token==='__proto__'||!/^[A-Za-z0-9_.:|~-]{1,200}$/.test(token)||!SOURCES.includes(source))fail('Invalid reward source or identifier.');
    if(own(s.receipts,token)){
      const prev=s.receipts[token];
      if(prev.source!==source||prev.kind!==kind||prev.id!==id||prev.qty!==qty)fail('Reward identifier conflicts with an existing receipt.');
      return false;
    }
    s.receipts[token]={source,kind,id,qty};return true;
  }
  // All changes operate on a copy; validated storage is committed before UI state changes.
  function create(storage) {
    let state=fresh(), warning='';
    function read(){const raw=storage.getItem(STORAGE_KEY);if(raw===null)return fresh();const v=JSON.parse(raw);validate(v);return v}
    try{state=read()}catch(e){warning='Player data could not be loaded. Export or reset the test data before writing. '+e.message}
    function snapshot(){return copy(state)}
    function notify(){if(typeof window!=='undefined'&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('dungeon-player-framework-change'))}
    function recent(limit=5){return Object.entries(state.receipts).filter(([,r])=>r.kind==='item'&&item(r.id)&&!['empty','zonk'].includes(item(r.id).kind)&&(r.accepted===undefined||r.accepted>0||r.pending>0)).slice(-limit).reverse().map(([token,r])=>({token,...r}))}
    function commit(fn){
      if(warning)fail(warning);
      const latest=read();
      if(JSON.stringify(latest)!==JSON.stringify(state)){state=latest;fail('Another tab changed this player. Refresh the displayed data and try again.')}
      const draft=copy(state), result=fn(draft);
      if(JSON.stringify(draft)===JSON.stringify(state))return result;
      draft.revision=addInt(state.revision,1);validate(draft);
      storage.setItem(STORAGE_KEY,JSON.stringify(draft));state=draft;notify();return result;
    }
    function grant({id,qty=1,source,token}){
      const def=item(id);if(!def||!isInt(qty,1,1000))fail('Invalid item reward.');
      return commit(s=>{
        if(!receipt(s,token,source,'item',id,qty))return {duplicate:true,accepted:0,pending:0,excess:0};
        let accepted=0,pending=0,excess=0;
        if(def.kind==='equipment'){
          for(let i=0;i<qty;i++){const x={uid:s.nextId,id};s.nextId=addInt(s.nextId,1);
            if(s.backpack.length<s.capacity){s.backpack.push(x);accepted++}else{s.pending.push(x);pending++}}
        }else if(def.kind==='collectible'){s.collection[id]=addInt(s.collection[id]||0,qty);accepted=qty}
        else if(def.kind==='potion'){accepted=Math.min(qty,POTION_LIMIT-(s.potions[id]||0));excess=qty-accepted;if(accepted)s.potions[id]=(s.potions[id]||0)+accepted}
        else if(def.kind==='gold'){credit(s,def.amount*qty);accepted=qty}
        else accepted=qty; // Zonk/no prize can be logged without ownership.
        Object.assign(s.receipts[token],{accepted,pending,excess});return {duplicate:false,accepted,pending,excess};
      })
    }
    function grantTrophy({id,tier=1,source,token}){
      if(!own(trophies,id)||!isInt(tier,1,trophies[id].max))fail('Invalid trophy or tier.');
      return commit(s=>{
        if(!receipt(s,token,source,'trophy',id,tier))return false;
        s.trophies[id]=Math.max(s.trophies[id]||0,tier);return true;
      })
    }
    function locate(s,uid){const i=s.backpack.findIndex(x=>x.uid===uid);if(i>=0)return [s.backpack,i];const j=s.pending.findIndex(x=>x.uid===uid);if(j>=0)return [s.pending,j];fail('Item no longer exists.')}
    function equip(uid){return commit(s=>{
      const [list,i]=locate(s,uid), x=list[i], slot=item(x.id).slot, old=s.equipped[slot];
      list.splice(i,1);s.equipped[slot]=x;
      if(old){if(s.backpack.length<s.capacity)s.backpack.push(old);else s.pending.push(old)}
      return slot;
    })}
    function unequip(slot){return commit(s=>{
      if(!SLOTS.includes(slot)||!s.equipped[slot])fail('Nothing equipped.');
      if(s.backpack.length>=s.capacity)fail('Backpack full. Free a slot before removing gear.');
      s.backpack.push(s.equipped[slot]);s.equipped[slot]=null;
    })}
    function transferPending(uid){return commit(s=>{
      const i=s.pending.findIndex(x=>x.uid===uid);if(i<0)fail('No pending item.');
      if(s.backpack.length>=s.capacity)fail('Backpack full. Free a slot first.');
      s.backpack.push(s.pending.splice(i,1)[0]);
    })}
    function dispose(uid,sell){return commit(s=>{
      const [list,i]=locate(s,uid),[x]=list.splice(i,1);const amount=sell?item(x.id).sell:0;if(sell)credit(s,amount);return amount;
    })}
    function usePotion(id){return commit(s=>{
      if(item(id)?.kind!=='potion'||!s.potions[id])fail('No potion available.');
      if(--s.potions[id]===0)delete s.potions[id];return true;
    })}
    function exportData(){return JSON.stringify({format:'dungeon-match-player-framework-test',state},null,2)}
    function importData(raw){
      const data=JSON.parse(raw);
      if(!obj(data)||data.format!=='dungeon-match-player-framework-test')fail('Not a framework test backup.');
      validate(data.state);const draft=copy(data.state);
      draft.revision=addInt(Math.max(draft.revision,state.revision),1);
      // Never overwrites the campaign save; replacement is user-confirmed in the test UI.
      storage.setItem(STORAGE_KEY,JSON.stringify(draft));state=draft;warning='';notify();
    }
    function reset(){storage.removeItem(STORAGE_KEY);state=fresh();warning='';notify()}
    function refresh(){if(warning)return;try{state=read()}catch(e){warning='Player data could not be reloaded: '+e.message}}
    return {snapshot,recent,grant,grantTrophy,equip,unequip,transferPending,dispose,usePotion,exportData,importData,reset,refresh,get warning(){return warning}};
  }
  return Object.freeze({SCHEMA,BASE_CAPACITY,POTION_LIMIT,STORAGE_KEY,RARITIES,SLOTS,rarityColors,rarityMark,assetPolicies,catalog,trophies,create,validate,fresh});
});
