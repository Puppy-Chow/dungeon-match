const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./player-framework.js');
const code=fs.readFileSync(__dirname+'/player-loot.js','utf8');
const key='dungeon-match-player-loot-layout-test-v2',data=new Map();
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const m=F.create(storage);m.grant({id:'baby-dragon',qty:2,source:'vault',token:'test:1'});m.grant({id:'gold-25',source:'vault',token:'test:2'});m.grant({id:'copper-ring',source:'vault',token:'test:3'});
class Node{
 constructor(tag='div',cls=''){this.tag=tag;this.className=cls;this.dataset={};this.children=[];this.hidden=false;this.attrs={};this.style={setProperty(k,v){this[k]=v}};this.classList={add:x=>this.className+=' '+x};this.listeners={};this._text='';this.offsetWidth=300;this.offsetHeight=100}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join(' ')}
 append(...n){for(const x of n)this.children.push(x)}replaceChildren(...n){this.children=[];this._text='';this.append(...n)}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,fn){this.listeners[k]=fn}
 attachShadow(){this.shadowRoot=new Node('shadow');return this.shadowRoot}
 matches(sel){if(sel.startsWith('.'))return this.className.split(' ').includes(sel.slice(1));const match=sel.match(/^\[data-([a-z-]+)(?:="([^"]+)")?\]$/);return !!(match&&Object.hasOwn(this.dataset,match[1])&&(match[2]===undefined||this.dataset[match[1]]===match[2]))}
 querySelectorAll(sel){return this.children.flatMap(x=>[...(x.matches(sel)?[x]:[]),...x.querySelectorAll(sel)])}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:300,height:100}}
 set innerHTML(markup){assert(markup.includes('data-visibility="compact"'));const d=new Node('div','dock');d.dataset.visibility='compact';this.append(d);let b=new Node('button','compact');b.append(new Node('span','compact-icon'),new Node('span','compact-count'));d.append(b,new Node('button','grip expanded'));for(const id of ['bag','case','trophy']){b=new Node('button','dockbtn expanded');b.dataset.open=id;const count=new Node('span','count');count.dataset.count=id;b.append(count);d.append(b)}d.append(new Node('button','expanded prefs-btn'),new Node('button','expanded collapse'))}
}
function boot(api,mobile=false){const body=new Node('body'),warnings=[];const window={DungeonPlayerFramework:api,addEventListener(){}};const document={body,createElement:t=>new Node(t),getElementById:()=>null};vm.runInNewContext(code,{window,document,localStorage:storage,matchMedia:()=>({matches:mobile}),innerWidth:mobile?390:1100,innerHeight:800,console:{warn:(...x)=>warnings.push(x)}});const root=body.children[0].shadowRoot,$=s=>root.querySelector(s),win=id=>$('[data-win="'+id+'"]'),panel=id=>win(id).querySelector('.body');return {$,root,win,panel,warnings}}
const stale={...F,rarityColors:undefined,rarityMark:undefined,create:s=>{const model=F.create(s);delete model.recent;return model}};
for(const api of [stale,F]){
 data.delete(key);let ui=boot(api);
 assert.equal(ui.$('.dock').dataset.visibility,'compact');assert.equal(ui.$('.compact').hidden,false);
 assert(ui.root.querySelectorAll('.expanded').every(b=>b.hidden));
 ui.$('.compact').onclick();assert.equal(ui.$('.compact').hidden,true);assert(ui.root.querySelectorAll('.expanded').every(b=>!b.hidden));
 ui.$('[data-open="bag"]').onclick();assert.equal(ui.win('bag').hidden,false);assert(ui.panel('bag').textContent.includes('25 Gold'));assert(ui.panel('bag').textContent.includes('Copper Ring'));
 ui.$('[data-open="case"]').onclick();assert.equal(ui.win('bag').hidden,true);assert.equal(ui.win('case').hidden,false);assert(ui.panel('case').textContent.includes('Baby Dragon Plush'));assert(ui.panel('case').textContent.includes('×2'));
 ui.$('[data-open="trophy"]').onclick();assert.equal(ui.win('trophy').hidden,false);assert(ui.panel('trophy').textContent.includes('Crystal of Clarity'));assert.equal(ui.warnings.length,0);
 ui=boot(api);assert.equal(ui.$('.compact').hidden,true);assert.equal(ui.win('trophy').hidden,false);assert(ui.panel('trophy').textContent.includes('Crystal of Clarity'));
 ui.$('.collapse').onclick();assert.equal(ui.$('.compact').hidden,false);assert(ui.win('trophy').hidden);
 ui=boot(api,true);assert.equal(ui.$('.compact').hidden,false);assert(ui.win('trophy').hidden);ui.$('.compact').onclick();ui.$('[data-open="bag"]').onclick();ui.$('[data-open="case"]').onclick();assert(ui.win('bag').hidden);assert(!ui.win('case').hidden);
}
assert.equal(F.create(storage).snapshot().collection['baby-dragon'],2);
console.log('PASS: duplicate bag prevention, all three populated windows, cached old framework fallback, reload persistence, compact mode, mobile single panel and preserved journal.');
