const $=id=>document.getElementById(id);
let ws,state=null,selected=new Set(),myId=null,roomCode=null,handOrder=[];
let pointerDrag=null,suppressNextClick=false,pendingDrawFlight=false,lastDiscardTopId=null,knownHandIds=new Set();
const params=new URLSearchParams(location.search);
if(params.get("room"))$("roomCode").value=params.get("room");
function connect(){
 const proto=location.protocol==="https:"?"wss":"ws",host=location.hostname==="localhost"||location.hostname==="127.0.0.1"?"localhost:3000":location.host;
 ws=new WebSocket(`${proto}://${host}`);
 ws.onopen=()=>{$("connection").textContent="Connected";};
 ws.onclose=()=>{$("connection").textContent="Disconnected · refresh to reconnect";};
 ws.onerror=()=>{$("connection").textContent="Connection error";};
 ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.type==="welcome"){myId=m.playerId;return;}
  if(m.type==="error"){$("lobbyMessage").textContent=m.message;$("gameMessage").textContent=m.message;return;}
  if(m.type==="roundEnd"){$("gameMessage").textContent=m.message;return;}
  if(m.type==="state"){state=m.state;roomCode=state.code;render();}
 };
}
function send(type,data={}){if(ws?.readyState===1)ws.send(JSON.stringify({type,...data}));}
function playerName(){const name=$("playerName").value.trim();if(!name){$("lobbyMessage").textContent="Enter your player name first.";return null;}return name;}
function enter(action,extra={}){const name=playerName();if(!name)return;$("lobbyMessage").textContent="";send(action,{name,code:$("roomCode").value.trim().toUpperCase(),...extra});}
$("createBtn").onclick=()=>enter("create");$("joinBtn").onclick=()=>enter("join");
$("computerBtn").onclick=()=>enter("create",{botCount:Number($("botCount").value)});
$("startBtn").onclick=()=>send("start");
$("drawBtn").onclick=()=>{pendingDrawFlight=true;send("draw");};
$("takeDiscardBtn").onclick=()=>{
 const top=state?.discardTop;if(!top)return;
 if(state.hasOpened)send("draw",{fromDiscard:true});
 else send("draw",{fromDiscard:true,openCardIds:[...selected,top.id]});
};
$("meldBtn").onclick=()=>{
 const ids=[...selected],options=state.meldOptions||[];
 function partition(left){
  if(!left.length)return [];
  const first=left[0];
  for(const option of options){
   if(!option.cardIds.includes(first)||!option.cardIds.every(id=>left.includes(id)))continue;
   const used=new Set(option.cardIds),tail=partition(left.filter(id=>!used.has(id)));
   if(tail)return [option.cardIds,...tail];
  }
  return null;
 }
 const groups=partition(ids);
 if(!groups){$("gameMessage").textContent="Selected cards must be divided into complete valid melds.";return;}
 send("meld",{meldGroups:groups});
};
$("layoffBtn").onclick=()=>send("layoff",{cardId:[...selected][0],meldId:$("meldTarget").value});
$("swapJokerBtn").onclick=()=>{
 const ids=[...selected],target=$("swapTarget").value;
 send("swapJoker",{cardId:ids[0],sourceMeldId:$("swapSource").value,targetMeldId:target,newMeldCardIds:target==="new"?ids.slice(1):[]});
};
$("discardBtn").onclick=()=>{
 const id=[...selected][0];if(!id)return;animateDiscardFlight(id);send("discard",{cardId:id});selected.clear();
};
$("copyInvite").onclick=async()=>{const url=`${location.origin}${location.pathname}?room=${roomCode}`;try{await navigator.clipboard.writeText(url);$("gameMessage").textContent="Invitation link copied.";}catch{$("gameMessage").textContent=url;}};
$("backBtn").onclick=()=>location.href=location.pathname;
function roomHasOpened(){return !!state?.players?.some(p=>p.hasOpened);}
function updateMeldActionButtons(){
 if(!state)return;
 const myTurn=state.started&&state.currentPlayerId===myId;
 $("layoffBtn").disabled=!myTurn||!state.hasDrawn||!state.hasOpened||selected.size!==1||!$("meldTarget").value;
 const target=$("swapTarget").value,source=$("swapSource").value;
 $("swapJokerBtn").disabled=!myTurn||!state.hasDrawn||!roomHasOpened()||selected.size<1||!source||!target||(target!=="new"&&source===target)||(target==="new"&&selected.size<3);
}
["meldTarget","swapSource","swapTarget"].forEach(id=>$(id).addEventListener("change",updateMeldActionButtons));
function cardName(c){return c.rank==="JOKER"?"JOKER":`${c.rank}${c.suit}`;}
function reorderCard(fromId,toId,after){
 if(!fromId||!toId||fromId===toId)return;
 const from=handOrder.indexOf(fromId);if(from<0)return;
 handOrder.splice(from,1);const at=handOrder.indexOf(toId)+(after?1:0);handOrder.splice(Math.max(0,at),0,fromId);render();
}
function animateCardFlight(sourceEl,targetEl,kind){
 if(!sourceEl||!targetEl)return;const from=sourceEl.getBoundingClientRect(),to=targetEl.getBoundingClientRect(),clone=sourceEl.cloneNode(true);
 clone.classList.add("flight-clone",kind==="draw"?"flight-draw":"flight-discard");
 Object.assign(clone.style,{position:"fixed",left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`,margin:"0",zIndex:"9999",pointerEvents:"none",transform:"translate(0,0) scale(1)"});
 document.body.appendChild(clone);const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2);
 const a=clone.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${kind==="draw"?.78:.62})`,opacity:kind==="draw"?1:.35}],{duration:kind==="draw"?620:520,easing:"cubic-bezier(.22,.75,.25,1)",fill:"forwards"});a.onfinish=()=>clone.remove();
}
function animateDiscardFlight(id){const source=[...$("hand").querySelectorAll("[data-card-id]")].find(el=>el.dataset.cardId===id);if(source)animateCardFlight(source,$("discardTop"),"discard");}
function animateNewlyDrawnCard(){
 if(!pendingDrawFlight)return;const c=state.hand.find(x=>!knownHandIds.has(x.id));pendingDrawFlight=false;if(!c)return;
 const target=[...$("hand").querySelectorAll("[data-card-id]")].find(el=>el.dataset.cardId===c.id);if(!target)return;
 requestAnimationFrame(()=>{if($("drawPile"))animateCardFlight($("drawPile"),target,"draw");target.classList.add("card-arrived");setTimeout(()=>target.classList.remove("card-arrived"),700);});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 $("lobby").hidden=true;$("game").hidden=false;$("roomLabel").textContent=state.code;$("deckCount").textContent=state.deckCount;$("discardCount").textContent=state.discardCount;
 const current=state.players.find(p=>p.id===state.currentPlayerId),myTurn=state.started&&state.currentPlayerId===myId;
 $("turnLabel").textContent=state.started?(myTurn?"Your turn":`Waiting for ${current?.name||"player"}`):`${state.players.length}/5 players joined`;
 $("startBtn").disabled=!state.isHost||state.started||state.players.length<2||state.players.length>5;
 $("startBtn").textContent=state.players.length<2?"Need 2 players to start":"Start game (host)";
 $("drawBtn").disabled=!myTurn||state.hasDrawn;$("takeDiscardBtn").disabled=!myTurn||state.hasDrawn||!state.discardTop;
 $("meldBtn").disabled=!myTurn||!state.hasDrawn||selected.size<3;
 $("discardBtn").disabled=!myTurn||!state.hasDrawn||selected.size!==1;
 $("tableHint").textContent=state.started?"Draw one card, make melds or add to table melds, then discard one card.":(state.players.length<2?"Waiting for at least one more player.":"The host can start the game now.");
 const count=state.players.length,mySeat=Math.max(0,state.players.findIndex(p=>p.id===myId));
 $("players").innerHTML=state.players.map((p,i)=>{const off=(i-mySeat+count)%count,angle=Math.PI/2+off*2*Math.PI/count,x=50+39*Math.cos(angle),y=50+37*Math.sin(angle);
  return `<div class="player ${p.id===state.currentPlayerId&&state.started?"active":""}" style="left:${x}%;top:${y}%">${escapeHtml(p.name)}${p.id===myId?" (You)":""}<small>${p.isBot?"Computer":"Human"} · ${p.cardCount} cards · ${p.hasOpened?"Opened":"Not opened"}</small></div>`;
 }).join("");
 const top=state.discardTop;$("discardTop").className="pile-card "+(top?"face":"empty");$("discardTop").innerHTML=top?`<span class="${["♥","♦"].includes(top.suit)?"red":""}">${cardName(top)}</span>`:"—";
 if(top&&top.id!==lastDiscardTopId){$("discardTop").classList.remove("discard-arrived");void $("discardTop").offsetWidth;$("discardTop").classList.add("discard-arrived");lastDiscardTopId=top.id;}
 const hand=$("hand"),live=new Set(state.hand.map(c=>c.id));handOrder=handOrder.filter(id=>live.has(id));for(const c of state.hand)if(!handOrder.includes(c.id))handOrder.push(c.id);
 const options=state.meldOptions||[],validIds=new Set(options.flatMap(o=>o.cardIds));
 const cardWidth=window.matchMedia("(max-width:600px)").matches?50:54;
 const step=state.hand.length>1?Math.min(cardWidth/2,Math.max(10,(hand.clientWidth-cardWidth)/(state.hand.length-1))):cardWidth;
 hand.style.setProperty("--card-overlap",`${cardWidth-step}px`);
 hand.innerHTML="";
 handOrder.map(id=>state.hand.find(c=>c.id===id)).filter(Boolean).forEach((c,index)=>{
  const el=document.createElement("div");el.className="card "+(["♥","♦"].includes(c.suit)?"red ":"")+(c.rank==="JOKER"?"joker ":"")+(selected.has(c.id)?"selected ":"")+(validIds.has(c.id)?"meldable":"");
  el.dataset.cardId=c.id;
  const fanAngle=handOrder.length>1?((index/(handOrder.length-1))-.5)*20:0;
  el.style.setProperty("--fan-angle",`${fanAngle}deg`);
  el.innerHTML=`<span class="corner">${c.rank==="JOKER"?"★":c.rank}<br>${c.rank==="JOKER"?"★":c.suit}</span><span class="suit">${c.rank==="JOKER"?"★":c.suit}</span>`;
  el.onclick=()=>{if(suppressNextClick){suppressNextClick=false;return;}if(selected.has(c.id))selected.delete(c.id);else selected.add(c.id);render();};
  el.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;pointerDrag={id:c.id,x:e.clientX,y:e.clientY,moved:false};el.setPointerCapture?.(e.pointerId);});
  el.addEventListener("pointermove",e=>{if(!pointerDrag||pointerDrag.id!==c.id)return;if(Math.abs(e.clientX-pointerDrag.x)+Math.abs(e.clientY-pointerDrag.y)>8)pointerDrag.moved=true;});
  el.addEventListener("pointerup",e=>{if(!pointerDrag||pointerDrag.id!==c.id)return;const moved=pointerDrag.moved;pointerDrag=null;if(!moved)return;suppressNextClick=true;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-card-id]");if(target&&target.dataset.cardId!==c.id){const r=target.getBoundingClientRect();reorderCard(c.id,target.dataset.cardId,e.clientX>r.left+r.width/2);}else render();setTimeout(()=>{suppressNextClick=false;},80);});
  hand.appendChild(el);
 });
 $("handCount").textContent=`${state.hand.length} cards`;
 $("meldHint").textContent=options.length?`${options.length} valid meld combination${options.length===1?"":"s"} detected. Highlighted cards can form melds.`:"No valid 3-card meld currently detected.";
 $("tableMelds").innerHTML=state.melds.length?state.melds.map(m=>`<div class="meld-group"><small>${escapeHtml(m.ownerName)} · ${m.kind}</small><div>${m.cards.map(c=>`<span class="mini-card ${["♥","♦"].includes(c.suit)?"red":""}">${cardName(c)}${c.wildAs?` (${c.wildAs.rank}${c.wildAs.suit})`:""}</span>`).join("")}</div></div>`).join(""):"<span class='small'>No melds have been played yet.</span>";
 const opts=state.melds.map(m=>`<option value="${m.id}">${escapeHtml(m.ownerName)} · ${m.kind} (${m.cards.length} cards)</option>`).join("");
 for(const id of ["meldTarget","swapSource","swapTarget"]){const el=$(id),old=el.value,placeholder=id==="meldTarget"?"Choose a meld":id==="swapSource"?"Source meld":"Destination meld";el.innerHTML=`<option value="">${placeholder}</option>`+opts+(id==="swapTarget"?"<option value=\"new\">Create new meld</option>":"");if(state.melds.some(m=>m.id===old)||id==="swapTarget"&&old==="new")el.value=old;}
  updateMeldActionButtons();
animateNewlyDrawnCard();knownHandIds=new Set(state.hand.map(c=>c.id));
}
connect();
