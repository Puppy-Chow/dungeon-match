const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/vault-campaign-bridge.html','utf8');
const code=html.slice(html.indexOf('const vaultBridgeParams='),html.indexOf('let hasSigilCheckpoint='));
const F=require('./player-framework.js');const storage=new Map(), timers=[];
class E {
 constructor(tag){this.tag=tag;this.children=[];this.parent=null;this.attrs={};this.dataset={};this.style={setProperty(){}};this.disabled=false;this.hidden=false;this.classes=new Set();this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x)}}
 append(...items){for(const x of items){this.children.push(x);if(x instanceof E)x.parent=this}}
 replaceChildren(){for(const x of this.children)if(x instanceof E)x.parent=null;this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 get isConnected(){return this.connected||!!this.parent?.isConnected}
 click(){if(!this.disabled)this.onclick?.()}
}
let game=new E('div'),actionsRoot=new E('div');game.connected=actionsRoot.connected=true;
const root={game,actions:actionsRoot,heading:new E('h2'),description:new E('p')};
let messages=[],reduced=false;
const c=vm.createContext({URLSearchParams,location:{search:'?bridge=campaign&mode=campaign&stage=25&token=test-token-123',origin:'https://example.test'},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)||null},document:{createElement:t=>new E(t)},$:id=>root[id],status:()=>{},boardAction:()=>{},parent:{postMessage:(...v)=>messages.push(v)},window:{DungeonPlayerFramework:F,matchMedia:()=>({matches:reduced})},sidequestDisplay:{motion:false},setTimeout:(f,ms)=>timers.push({f,ms}),console,confirm:()=>true});
vm.runInContext(code,c);
const run=(s)=>vm.runInContext(s,c);
const flush=()=>{while(timers.length){timers.sort((a,b)=>a.ms-b.ms);timers.shift().f()}};
const find=(el,klass)=>el?.className===klass?el:el?.children?.filter(x=>x instanceof E).map(x=>find(x,klass)).find(Boolean);
const buttons=()=>find(game,'vault-main-actions').children;
const chest=i=>find(game,'vault-chests').children[i];
const img=i=>chest(i).children[0].children[1];
const icon=i=>chest(i).children[0].children[2];
const result=()=>find(game,'vault-result').textContent;
run('vaultNew();vault.prizes=["health-potion","baby-dragon","empty-chest"];vaultDraw()');
assert.equal(run('vault.phase'),'choose');
assert.equal(chest(0).attrs['aria-label'],'Red chest');
assert.equal(img(0).src,run('vaultChestSprites.Red.closed'));
run('vaultPick(0)');
assert.equal(run('vault.phase'),'deal');
assert(buttons().every(b=>b.disabled));
const r=run('vault.reveal');
assert.equal(icon(r).hidden,true);
assert(result().includes('opening'));
timers.sort((a,b)=>a.ms-b.ms).shift().f();
assert.equal(img(r).src,run('vaultChestSprites[vaultColors[vault.reveal]].halfEmpty'));
flush();
assert(buttons().every(b=>!b.disabled));
assert.equal(icon(r).hidden,false);
assert(result().includes('Keep or switch?'));
buttons()[1].click();
assert.equal(run('vault.phase'),'result');
assert.equal(run('vault.discoveries.length'),1);
assert.equal(run('vaultReadLedger().length'),1);
assert(buttons().every(b=>b.disabled));
const picked=run('vault.selected');
assert.equal(icon(picked).hidden,true);
assert(!find(game,'vault-visit-progress').textContent.includes(run('vaultById[vault.discoveries[0]].icon')));
flush();
assert.equal(icon(picked).hidden,false);
assert(buttons().every(b=>!b.disabled));
assert.equal(run('vaultReadLedger().length'),1);
run('vaultStart()'); // reload/reopen must not reanimate or grant duplicates
assert.equal(timers.length,0); assert.equal(run('vaultReadLedger().length'),1);assert.equal(icon(picked).hidden,false);
buttons()[0].click();assert.equal(run('vault.phase'),'end');
run('vaultClaim()');run('vaultClaim()');assert.equal(messages.length,1);assert.equal(messages[0][0].type,'claim');
run('vaultNew();vault.prizes=["health-potion","baby-dragon","empty-chest"];vaultDraw()');
c.sidequestDisplay.motion=true;run('vaultPick(0)');assert.equal(timers.length,0);assert(buttons().every(b=>!b.disabled));
buttons()[0].click();assert.equal(run('vault.discoveries[0]'),'health-potion');assert.equal(icon(0).textContent,'❤️');
for(const id of run('vaultCatalog.map(i=>i.id)')){
  c.id=id;
  const info=run('vaultPrizeVisual("Red",vaultById[id],true,false)');
  assert.equal(info.image.src,run('vaultById[id].type==="gold"?vaultChestSprites.Red.openFull:vaultChestSprites.Red.openEmpty'));
  assert.equal(info.icon.hidden,run('vaultById[id].type==="gold"'));
}
assert.equal(run('vaultPrizeVisual("Red",{type:"gold",icon:"🪙"},true,false).image.src'),run('vaultChestSprites.Red.openFull'));
c.sidequestDisplay.motion=false;run('vaultNew();vaultPick(0)');run('vaultNew()');flush();assert.equal(run('vault.phase'),'choose');assert.equal(run('vault.selected'),-1);
c.sidequestDisplay.motion=true;
run('vaultNew();vault.prizes=["golden-dragon","baby-dragon","empty-chest"];vaultDraw();vaultPick(0);vaultClaimChest(false)');
assert.equal(run('vaultOwner.snapshot().collection["golden-dragon"]'),1);
let receiptCount=run('Object.keys(vaultOwner.snapshot().receipts).length');
run('vaultStart()');assert.equal(run('vaultOwner.snapshot().collection["golden-dragon"]'),1);
assert.equal(run('Object.keys(vaultOwner.snapshot().receipts).length'),receiptCount);
// Simulate a crash after the journal award but before the Vault final state is saved.
run('vaultNew();vault.prizes=["gold-25","baby-dragon","empty-chest"];vaultDraw();vaultPick(0);vault.pendingClaim={chosen:0,switched:false};vaultSave();vaultOwner.grant({id:"gold-25",source:"vault",token:vaultRewardToken(vault)})');
let g=run('vaultOwner.snapshot().gold');run('vaultStart()');assert.equal(run('vault.phase'),'result');assert.equal(run('vaultOwner.snapshot().gold'),g);
assert.equal(run('vaultReadLedger().filter(e=>e.rewardToken===vaultRewardToken(vault)).length'),1);
// A hidden chest must never expose the rarity aura before opening.
assert.equal(run('vaultPrizeVisual("Blue",vaultById["golden-dragon"],false,false).aura.hidden'),true);
assert.equal(run('vaultPrizeVisual("Blue",vaultById["golden-dragon"],true,false).visual.dataset.rarity'),'Legendary');
console.log('PASS: Vault keep/switch, licensed sprite frames, all catalog reward types, reduced motion, claim guard, duplicate-free reload and crash recovery, hidden rarity, real Gold and collectible grants.');
