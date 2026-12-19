/* Dungeon Match integration-test shared victory popup.
   Consistent across Side Quests; never awards rewards by itself. */
(()=>{'use strict';
const CSS=`
.dq-victory{width:min(440px,calc(100vw - 24px));max-height:90dvh;overflow-y:auto;margin:auto;padding:22px 18px;border:2px solid #e4bc70;border-radius:17px;background:linear-gradient(155deg,#3e2a53,#24182e);color:#f8f0ff;text-align:center;box-shadow:0 18px 75px #000c}
.dq-victory::backdrop{background:rgba(7,3,14,.78)}
.dq-victory .dq-victory-emblem{font-size:45px;line-height:1.2;margin-bottom:7px}
.dq-victory h3{margin:0;color:#ffe49b;font-size:clamp(23px,5vw,30px)}
.dq-victory .dq-victory-quest{font-weight:800;font-size:17px;color:#ecd0ff}
.dq-victory .dq-victory-reward{font-size:clamp(20px,6vw,28px);font-weight:900;color:#ffe49b;background:#4a365b;border:1px solid #d5ab73;border-radius:12px;padding:13px 8px;margin:14px 0}
.dq-victory .dq-victory-detail{font-size:13px;color:#e3d1ef}
.dq-victory .dq-victory-actions{display:grid;grid-template-columns:1fr;gap:9px;margin-top:16px}
.dq-victory .dq-victory-actions button{min-height:48px;font-weight:750}
.dq-victory button:focus-visible{outline:3px solid #ffe58b;outline-offset:3px}
`;
const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
function show(options={}){
 const o=options;
 const existing=document.querySelector('dialog.dq-victory');
 if(existing){if(existing.open)existing.close();existing.remove()}
 const dialog=document.createElement('dialog');dialog.className='dq-victory';
 const emblem=document.createElement('div');emblem.className='dq-victory-emblem';emblem.textContent=o.icon||'🏆';
 const title=document.createElement('h3');title.textContent=o.title||'Quest Complete!';title.id='dq-victory-heading';
 dialog.setAttribute('aria-labelledby',title.id);
 const quest=document.createElement('p');quest.className='dq-victory-quest';quest.textContent=o.quest||'Dungeon Match';
 const achievement=document.createElement('p');achievement.textContent=o.achievement||'Victory!';
 const reward=document.createElement('div');reward.className='dq-victory-reward';reward.textContent=o.reward||'Quest complete';
 const detail=document.createElement('p');detail.className='dq-victory-detail';detail.textContent=o.detail||'';
 const actions=document.createElement('div');actions.className='dq-victory-actions';
 const close=()=>{if(dialog.open)dialog.close();dialog.remove()};
 const primary=document.createElement('button');primary.type='button';primary.className='gold';primary.textContent=o.primaryLabel||'Continue';
 primary.onclick=()=>{primary.disabled=true;try{if(typeof o.onPrimary==='function')o.onPrimary()}finally{close()}};
 const secondary=document.createElement('button');secondary.type='button';secondary.textContent=o.secondaryLabel||'Review progress';
 secondary.onclick=()=>{close();if(typeof o.onSecondary==='function')o.onSecondary()};
 actions.append(primary,secondary);dialog.append(emblem,title,quest,achievement,reward,detail,actions);
 dialog.addEventListener('cancel',e=>{e.preventDefault();secondary.click()});
 document.body.append(dialog);dialog.showModal();primary.focus();
 return {close,dialog}
}
window.DungeonQuestCelebrate=Object.freeze({show});
})();