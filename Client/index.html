const http=require("http");
const express=require("express");
const WebSocket=require("ws");
const crypto=require("crypto");
const path=require("path");

const app=express(), server=http.createServer(app), wss=new WebSocket.Server({server});
const PORT=process.env.PORT||3000;
app.use(express.static(path.join(__dirname,"../Client")));
app.get("/health",(req,res)=>res.json({ok:true,service:"winzo-conquer",mode:"free-play"}));

const rooms=new Map(), SUITS=["♠","♥","♦","♣"], RANKS=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
const rankNum=r=>r==="A"?1:r==="J"?11:r==="Q"?12:r==="K"?13:Number(r);
const baseValue=r=>r==="A"?11:["J","Q","K"].includes(r)?10:Number(r);
const clone=o=>JSON.parse(JSON.stringify(o));
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeDeck(){
  const d=[];
  for(let deck=0;deck<2;deck++){
    for(const s of SUITS)for(const r of RANKS)d.push({id:crypto.randomUUID(),rank:r,suit:s});
    d.push({id:crypto.randomUUID(),rank:"JOKER",suit:"★"});
    d.push({id:crypto.randomUUID(),rank:"JOKER",suit:"★"});
  }
  return shuffle(d);
}
function send(ws,obj){if(ws&&ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function error(ws,message){send(ws,{type:"error",message});}
function evaluateMeld(cards){
  if(!Array.isArray(cards)||cards.length<3)return null;
  const jokers=cards.filter(c=>c.rank==="JOKER");
  if(jokers.length>1)return null;
  const natural=cards.filter(c=>c.rank!=="JOKER");
  if(!natural.length)return null;
  // Sets: three or four of one rank, with distinct suits.
  if(cards.length<=4&&natural.every(c=>c.rank===natural[0].rank)&&new Set(natural.map(c=>c.suit)).size===natural.length){
    if(jokers.length===0||natural.length<4){
      const used=new Set(natural.map(c=>c.suit));
      const missing=SUITS.find(s=>!used.has(s));
      return {kind:"set",points:natural.reduce((n,c)=>n+baseValue(c.rank),0)+(jokers.length?baseValue(natural[0].rank):0),
        jokerAs:jokers.length?{rank:natural[0].rank,suit:missing}:null};
    }
  }
  // Runs: same suit, consecutive ranks. Ace may be low (A-2-3) or high (Q-K-A).
  if(natural.every(c=>c.suit===natural[0].suit)&&new Set(natural.map(c=>c.rank)).size===natural.length){
    const vals=natural.map(c=>rankNum(c.rank));
    const candidates=[];
    for(const aceMode of ["low","high"]){
      const v=vals.map((n,i)=>natural[i].rank==="A"&&aceMode==="high"?14:n).sort((a,b)=>a-b);
      const min=v[0],max=v[v.length-1];
      if(max-min<=cards.length-1){
        const missing=[];
        for(let n=min;n<=max;n++)if(!v.includes(n))missing.push(n);
        if(missing.length===jokers.length&&max-min+1===cards.length){
          candidates.push({vals:v,missing,aceMode});
        }
      }
      if(jokers.length===1){
        for(let start=Math.max(1,max-cards.length+1);start<=min;start++){
          const seq=Array.from({length:cards.length},(_,i)=>start+i);
          const miss=seq.filter(n=>!v.includes(n));
          if(miss.length===1&&v.every(n=>seq.includes(n)))candidates.push({vals:v,missing:miss,aceMode});
        }
      }
    }
    if(candidates.length){
      const chosen=candidates[0], missing=chosen.missing[0];
      const jokerRank=missing===14||missing===1?"A":missing===11?"J":missing===12?"Q":missing===13?"K":String(missing);
      const aceLow=chosen.aceMode==="low"&&(natural.some(c=>c.rank==="A")||jokerRank==="A");
      const points=natural.reduce((n,c)=>n+(c.rank==="A"?(aceLow?1:11):baseValue(c.rank)),0)+(jokers.length?(jokerRank==="A"?(aceLow?1:11):baseValue(jokerRank)):0);
      return {kind:"run",points,jokerAs:jokers.length?{rank:jokerRank,suit:natural[0].suit}:null};
    }
  }
  return null;
}
function partitionIntoMelds(cards){
  if(!cards.length)return [];
  const first=cards[0],rest=cards.slice(1);
  for(let mask=0;mask<(1<<rest.length);mask++){
    const group=[first],remaining=[];
    for(let i=0;i<rest.length;i++){if(mask&(1<<i))group.push(rest[i]);else remaining.push(rest[i]);}
    if(group.length<3)continue;
    const ev=evaluateMeld(group);if(!ev)continue;
    const tail=partitionIntoMelds(remaining);
    if(tail)return [{cards:group,ev},...tail];
  }
  return null;
}
function handMeldOptions(hand){
  const out=[],n=hand.length;
  // Hands are at most 15 cards, so exhaustive subsets are bounded.
  for(let mask=1;mask<(1<<n);mask++){
    const count=popcount(mask);if(count<3)continue;
    const cards=[];for(let i=0;i<n;i++)if(mask&(1<<i))cards.push(hand[i]);
    const ev=evaluateMeld(cards);
    if(ev)out.push({cardIds:cards.map(c=>c.id),kind:ev.kind,points:ev.points});
  }
  return out.sort((a,b)=>b.points-a.points||a.cardIds.length-b.cardIds.length).slice(0,80);
}
function popcount(x){let n=0;while(x){x&=x-1;n++;}return n;}
function publicState(room,playerId){
  const p=room.players.find(x=>x.id===playerId);
  return {code:room.code,started:room.started,isHost:room.hostId===playerId,currentPlayerId:room.currentPlayerId,
    deckCount:room.deck.length,discardCount:room.discard.length,discardTop:room.discard.at(-1)||null,
    hasDrawn:!!p?.hasDrawn,mustDiscardFirst:!!p?.mustDiscardFirst,lastDrawnCardId:p?.lastDrawnCardId||null,hasOpened:!!p?.hasOpened,hand:p?p.hand:[],
    melds:room.melds.map(m=>({id:m.id,ownerName:m.ownerName,kind:m.kind,cards:m.cards})),
    meldOptions:p?handMeldOptions(p.hand):[],
    players:room.players.map(x=>({id:x.id,name:x.name,cardCount:x.hand.length,isBot:!!x.isBot,hasOpened:!!x.hasOpened}))};
}
function broadcast(room){for(const p of room.players)if(p.ws)send(p.ws,{type:"state",state:publicState(room,p.id)});}
function newCode(){let c;do{c=crypto.randomBytes(3).toString("hex").toUpperCase();}while(rooms.has(c));return c;}
function current(room){return room.players.find(p=>p.id===room.currentPlayerId);}
function nextTurn(room){
  const previous=current(room);if(previous)previous.lastDrawnCardId=null;
  const i=room.players.findIndex(p=>p.id===room.currentPlayerId);
  room.currentPlayerId=room.players[(i+1)%room.players.length].id;
  const p=current(room);if(p){p.hasDrawn=false;p.lastDrawnCardId=null;}
  room.turnToken=(room.turnToken||0)+1;
}
function finishRound(room,winner,concealed=false){
  room.started=false;room.winnerId=winner.id;room.turnToken++;
  const message=concealed?`${winner.name} wins with a concealed hand!`:`${winner.name} wins the round!`;
  for(const p of room.players)send(p.ws,{type:"roundEnd",message,winnerId:winner.id,concealed});
  broadcast(room);
}
function dealAndStart(room){
  if(room.started||room.players.length<2||room.players.length>5)return false;
  room.deck=makeDeck();room.discard=[];room.melds=[];room.anyOpened=false;
  for(const p of room.players){p.hand=[];p.hasDrawn=false;p.mustDiscardFirst=false;p.lastDrawnCardId=null;p.hasOpened=false;}
  const starter=room.players[0];
  starter.hand.push(room.deck.pop());
  for(let n=0;n<13;n++)for(const p of room.players)p.hand.push(room.deck.pop());
  room.discard.push(room.deck.pop());room.started=true;room.currentPlayerId=starter.id;starter.mustDiscardFirst=true;room.turnToken++;
  broadcast(room);scheduleBotTurn(room);return true;
}
function recycleStock(room){
  if(room.deck.length)return true;
  if(room.discard.length<2)return false;
  const top=room.discard.pop();room.deck=shuffle(room.discard);room.discard=[top];return true;
}
function takeFromHand(p,ids){
  if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return null;
  const cards=ids.map(id=>p.hand.find(c=>c.id===id));
  if(cards.some(c=>!c))return null;
  p.hand=p.hand.filter(c=>!ids.includes(c.id));return cards;
}
function createMeld(room,p,cards,ev){
  const meld={id:crypto.randomUUID(),ownerName:p.name,kind:ev.kind,cards:cards.map(c=>({...c,...(c.rank==="JOKER"?{wildAs:ev.jokerAs}: {})}))};
  room.melds.push(meld);return meld;
}
function tryMeld(room,p,ids){
  const cards=ids.map(id=>p.hand.find(c=>c.id===id));
  if(cards.some(c=>!c))return {error:"Select cards that are in your hand."};
  const ev=evaluateMeld(cards);if(!ev)return {error:"Those cards do not form a valid set or suited run."};
  return {cards,ev};
}
function addToMeld(meld,card){
  const trial=[...meld.cards,card];
  // Preserve an existing joker's declared identity while validating.
  const naturalized=trial.map(c=>c.rank==="JOKER"&&c.wildAs?{...c,rank:c.wildAs.rank,suit:c.wildAs.suit,_joker:true}:c);
  const shape=evaluateMeld(naturalized);
  if(!shape)return null;
  const cards=trial.map(c=>c.rank==="JOKER"&&!c.wildAs?{...c,wildAs:shape.jokerAs}:c);
  return {kind:shape.kind,cards};
}
function scheduleBotTurn(room){
  const bot=current(room);if(!room.started||!bot?.isBot)return;
  const token=room.turnToken;
  setTimeout(()=>{
    if(!room.started||room.turnToken!==token||current(room)?.id!==bot.id)return;
    if(bot.mustDiscardFirst){
      const idx=bot.hand.reduce((best,c,i)=>baseValue(c.rank==="JOKER"?"10":c.rank)>baseValue(bot.hand[best].rank==="JOKER"?"10":bot.hand[best].rank)?i:best,0);
      const [discarded]=bot.hand.splice(idx,1);room.discard.push(discarded);bot.mustDiscardFirst=false;
      nextTurn(room);broadcast(room);scheduleBotTurn(room);return;
    }
    if(!recycleStock(room)){nextTurn(room);broadcast(room);scheduleBotTurn(room);return;}
    const drawn=room.deck.pop();bot.hand.push(drawn);bot.lastDrawnCardId=drawn.id;bot.hasDrawn=true;
    // Basic opponent: play the highest-value valid meld once opened, then discard.
    if(bot.hasOpened){
      const options=handMeldOptions(bot.hand);
      const option=options.find(o=>o.cardIds.length>=3&&o.cardIds.length<bot.hand.length);
      if(option){const r=tryMeld(room,bot,option.cardIds);if(r){const cards=takeFromHand(bot,option.cardIds);createMeld(room,bot,cards,r.ev);}}
    }else{
      const options=handMeldOptions(bot.hand), total=options[0]?.points||0;
      if(total>=41){const r=tryMeld(room,bot,options[0].cardIds);const cards=takeFromHand(bot,options[0].cardIds);createMeld(room,bot,cards,r.ev);bot.hasOpened=true;room.anyOpened=true;}
    }
    if(!bot.hand.length){finishRound(room,bot,true);return;}
    const idx=bot.hand.reduce((best,c,i)=>baseValue(c.rank==="JOKER"?"10":c.rank)>baseValue(bot.hand[best].rank==="JOKER"?"10":bot.hand[best].rank)?i:best,0);
    if(bot.hand.length){const [discarded]=bot.hand.splice(idx,1);room.discard.push(discarded);}
    if(!bot.hand.length){finishRound(room,bot);return;}
    nextTurn(room);broadcast(room);scheduleBotTurn(room);
  },650);
}
function handle(ws,msg){
  if(!msg||typeof msg!=="object")return error(ws,"Invalid request.");
  if(msg.type==="resume"){
    const code=String(msg.code||"").toUpperCase(),room=rooms.get(code);
    if(!room)return error(ws,"Your previous room is no longer available. Create or join a room again.");
    const p=room.players.find(x=>x.id===ws.playerId&&!x.isBot);
    if(!p)return error(ws,"This player session is not registered in that room. Join the room again.");
    if(p.ws&&p.ws!==ws){const old=p.ws;p.ws=null;try{old.close();}catch{}}
    p.ws=ws;ws.roomCode=room.code;send(ws,{type:"resumed",code:room.code});broadcast(room);return;
  }
  if(msg.type==="create"||msg.type==="join"){
    const name=String(msg.name||"").trim().slice(0,18);if(!name)return error(ws,"Enter your player name.");
    let room;
    if(msg.type==="create"){
      const code=newCode();room={code,hostId:ws.playerId,players:[],deck:[],discard:[],melds:[],started:false,currentPlayerId:null,turnToken:0};
      rooms.set(code,room);
    }else{room=rooms.get(String(msg.code||"").toUpperCase());if(!room)return error(ws,"Room not found.");}
    if(room.started)return error(ws,"This game has already started.");
    if(room.players.length>=5)return error(ws,"This room is full.");
    if(room.players.some(p=>p.id===ws.playerId))return error(ws,"You are already in this room.");
    room.players.push({id:ws.playerId,name,ws,hand:[],hasDrawn:false,hasOpened:false,isBot:false});ws.roomCode=room.code;
    if(msg.type==="create"){
      const count=msg.botCount===undefined?0:Number(msg.botCount);
      if(!Number.isInteger(count)||count<0||count>4){room.players.pop();rooms.delete(room.code);return error(ws,"Choose between zero and four computer opponents.");}
      for(let i=1;i<=count;i++)room.players.push({id:`bot-${crypto.randomUUID()}`,name:`Computer ${i}`,ws:null,hand:[],hasDrawn:false,hasOpened:false,isBot:true});
    }
    broadcast(room);if(room.players.length>=2&&room.players.some(p=>p.isBot))dealAndStart(room);return;
  }
  const room=rooms.get(ws.roomCode);if(!room)return error(ws,"Join or create a room first.");
  const p=room.players.find(x=>x.id===ws.playerId);if(!p)return error(ws,"Player session not found.");
  if(msg.type==="start"){
    if(room.hostId!==p.id)return error(ws,"Only the room host can start the game.");
    if(room.started)return error(ws,"Game already started.");
    if(room.players.length<2)return error(ws,"At least two players are required.");
    dealAndStart(room);return;
  }
  if(!room.started)return error(ws,"The host has not started the game yet.");
  if(room.currentPlayerId!==p.id)return error(ws,"It is not your turn.");
  if(msg.type==="draw"){
    if(p.hasDrawn)return error(ws,"You have already drawn this turn.");
    if(p.mustDiscardFirst)return error(ws,"Discard one of your original 14 cards before drawing.");
    const fromDiscard=!!msg.fromDiscard;
    if(fromDiscard){
      if(!room.discard.length)return error(ws,"The discard pile is empty.");
      const top=room.discard.at(-1);
      if(!p.hasOpened){
        // Before opening, the top discard must be used immediately in a complete 41+ opening.
        const candidate=Array.isArray(msg.openCardIds)?msg.openCardIds:[];
        if(!candidate.includes(top.id))return error(ws,"You may take the discard only when you immediately use it to open with 41+ points.");
        if(new Set(candidate).size!==candidate.length)return error(ws,"A card can only be used once.");
        const cards=candidate.map(id=>id===top.id?top:p.hand.find(c=>c.id===id));
        if(cards.some(c=>!c))return error(ws,"One or more selected cards are not in your hand.");
        const groups=partitionIntoMelds(cards);
        if(!groups)return error(ws,"The discard and selected cards must form complete valid melds.");
        const total=groups.reduce((sum,g)=>sum+g.ev.points,0);
        if(total<41)return error(ws,`Your opening melds total ${total} points. You need at least 41.`);
        if(cards.length>=p.hand.length+1)return error(ws,"Keep at least one card in your hand for the required discard.");
        room.discard.pop();p.hand.push(top);p.hasDrawn=true;p.lastDrawnCardId=top.id;
        for(const g of groups){const used=takeFromHand(p,g.cards.map(c=>c.id));createMeld(room,p,used,g.ev);}
        p.hasOpened=true;room.anyOpened=true;
        broadcast(room);return;
      }
      const drawn=room.discard.pop();p.hand.push(drawn);p.lastDrawnCardId=drawn.id;
    }else{
      if(!recycleStock(room))return error(ws,"No cards remain in the stock.");
      const drawn=room.deck.pop();p.hand.push(drawn);p.lastDrawnCardId=drawn.id;
    }
    p.hasDrawn=true;broadcast(room);return;
  }
  if(msg.type==="meld"){
    if(!p.hasDrawn)return error(ws,"Draw a card before melding.");
    const groups=Array.isArray(msg.meldGroups)?msg.meldGroups:[msg.cardIds];
    if(!groups.length||groups.some(g=>!Array.isArray(g)||g.length<3))return error(ws,"Select one or more complete melds.");
    const allIds=groups.flat();
    if(new Set(allIds).size!==allIds.length)return error(ws,"A card cannot be used in more than one meld.");
    const prepared=[];let total=0;
    for(const ids of groups){
      const result=tryMeld(room,p,ids);if(result.error)return error(ws,result.error);
      prepared.push(result);total+=result.ev.points;
    }
    if(!p.hasOpened&&total<41)return error(ws,`Your opening melds total ${total} points. You need at least 41.`);
    if(allIds.length>=p.hand.length)return error(ws,"Keep at least one card in your hand. You must discard one card separately at the end of your turn.");
    for(let i=0;i<groups.length;i++){
      const cards=takeFromHand(p,groups[i]);createMeld(room,p,cards,prepared[i].ev);
    }
    p.hasOpened=true;room.anyOpened=true;
    broadcast(room);return;
  }
  if(msg.type==="layoff"){
    if(!p.hasDrawn)return error(ws,"Draw a card before adding to a meld.");
    if(!p.hasOpened)return error(ws,"You must open with 41 points before adding to table melds.");
    const card=p.hand.find(c=>c.id===msg.cardId),meld=room.melds.find(m=>m.id===msg.meldId);
    if(!card||!meld)return error(ws,"Card or table meld not found.");
    if(p.hand.length<=1)return error(ws,"Keep one card to make your final discard.");
    const updated=addToMeld(meld,card);if(!updated)return error(ws,"That card cannot extend this meld.");
    p.hand=p.hand.filter(c=>c.id!==card.id);meld.cards=updated.cards;meld.kind=updated.kind;
    broadcast(room);return;
  }
  if(msg.type==="swapJoker"){
    if(!p.hasDrawn||!room.anyOpened)return error(ws,"You can swap a Joker after any player has opened, and only after drawing.");
    const source=room.melds.find(m=>m.id===msg.sourceMeldId);
    const target=msg.targetMeldId&&msg.targetMeldId!=="new"?room.melds.find(m=>m.id===msg.targetMeldId):null;
    const natural=p.hand.find(c=>c.id===msg.cardId);
    if(!source||!natural)return error(ws,"Choose a source meld and a natural replacement card.");
    if(target&&source.id===target.id)return error(ws,"Choose a different destination meld.");
    const newIds=Array.isArray(msg.newMeldCardIds)?msg.newMeldCardIds:[];
    if(p.hand.length<=newIds.length+1)return error(ws,"Keep one card to make your final discard.");
    const ji=source.cards.findIndex(c=>c.rank==="JOKER"&&c.wildAs&&c.wildAs.rank===natural.rank&&c.wildAs.suit===natural.suit);
    if(ji<0)return error(ws,"That natural card does not replace a Joker in the selected meld.");
    const sourceTrial=source.cards.filter((_,i)=>i!==ji).concat(natural);
    if(!evaluateMeld(sourceTrial))return error(ws,"The natural card cannot replace that Joker.");
    const joker=source.cards[ji],released={id:joker.id,rank:"JOKER",suit:"★"};
    let destinationResult,newMeldCards=[];
    if(target){
      destinationResult=addToMeld(target,released);
      if(!destinationResult)return error(ws,"The released Joker cannot extend the selected destination meld.");
    }else{
      if(newIds.length<2||new Set(newIds).size!==newIds.length||newIds.includes(natural.id))return error(ws,"To create a new meld, select the replacement card first, then at least two more cards.");
      newMeldCards=newIds.map(id=>p.hand.find(c=>c.id===id));
      if(newMeldCards.some(c=>!c))return error(ws,"One or more new-meld cards are not in your hand.");
      const ev=evaluateMeld([...newMeldCards,released]);
      if(!ev)return error(ws,"The released Joker and selected cards do not form a valid new meld.");
      destinationResult={ev,cards:[...newMeldCards,released]};
    }
    source.cards=sourceTrial;
    if(target)target.cards=destinationResult.cards;
    else createMeld(room,p,destinationResult.cards,destinationResult.ev);
    const removeIds=new Set([natural.id,...newIds]);p.hand=p.hand.filter(c=>!removeIds.has(c.id));
    broadcast(room);return;
  }
  if(msg.type==="discard"){
    if(!p.hasDrawn&&!p.mustDiscardFirst)return error(ws,"Draw a card before discarding.");
    if(p.mustDiscardFirst&&p.hasDrawn)return error(ws,"The starting player must discard one of the original 14 cards before drawing.");
    const idx=p.hand.findIndex(c=>c.id===msg.cardId);if(idx<0)return error(ws,"That card is not in your hand.");
    const [card]=p.hand.splice(idx,1);room.discard.push(card);
    p.mustDiscardFirst=false;
    if(!p.hand.length){finishRound(room,p);return;}
    nextTurn(room);broadcast(room);scheduleBotTurn(room);return;
  }
  error(ws,"Unknown action.");
}
wss.on("connection",(ws,req)=>{
  let requestedId="";try{requestedId=new URL(req.url,"http://localhost").searchParams.get("pid")||"";}catch{}
  ws.playerId=/^[a-f0-9-]{20,64}$/i.test(requestedId)?requestedId:crypto.randomUUID();
  send(ws,{type:"welcome",playerId:ws.playerId});
  ws.on("message",raw=>{try{handle(ws,JSON.parse(raw.toString()));}catch(e){console.error(e);error(ws,"Server could not process that action.");}});
  ws.on("close",()=>{const room=rooms.get(ws.roomCode);if(room){const p=room.players.find(x=>x.id===ws.playerId);if(p&&p.ws===ws)p.ws=null;broadcast(room);}});
});
server.listen(PORT,()=>console.log(`WINZO CONQUER server listening on ${PORT}`));
