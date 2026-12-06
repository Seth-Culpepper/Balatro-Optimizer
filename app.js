const SUITS=["♠","♥","♦","♣"],RANKS=["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
const HANDS=["High Card","Pair","Two Pair","Three of a Kind","Straight","Flush","Full House","Four of a Kind","Straight Flush"];
const BASE=[{chips:5,mult:1},{chips:10,mult:2},{chips:20,mult:2},{chips:30,mult:3},{chips:30,mult:4},{chips:35,mult:4},{chips:40,mult:4},{chips:60,mult:7},{chips:100,mult:8}];
const LEVELS=Object.fromEntries(HANDS.map(h=>[h,0]));
const JOKERS=[
{id:"joker",name:"Joker",desc:"+4 Mult",kind:"mult",v:4},
{id:"greedy",name:"Greedy Joker",desc:"+4 Mult per Diamond scored",kind:"suitMult",suit:"♦",v:4},
{id:"lusty",name:"Lusty Joker",desc:"+4 Mult per Heart scored",kind:"suitMult",suit:"♥",v:4},
{id:"wrathful",name:"Wrathful Joker",desc:"+4 Mult per Spade scored",kind:"suitMult",suit:"♠",v:4},
{id:"gluttonous",name:"Gluttonous Joker",desc:"+4 Mult per Club scored",kind:"suitMult",suit:"♣",v:4},
{id:"jolly",name:"Jolly Joker",desc:"+8 Mult if hand contains a Pair",kind:"handMult",hands:["Pair","Two Pair","Full House","Four of a Kind"],v:8},
{id:"zany",name:"Zany Joker",desc:"+12 Mult if hand contains Three of a Kind",kind:"handMult",hands:["Three of a Kind","Full House","Four of a Kind"],v:12},
{id:"mad",name:"Mad Joker",desc:"+10 Mult if hand contains Two Pair",kind:"handMult",hands:["Two Pair","Full House"],v:10},
{id:"crazy",name:"Crazy Joker",desc:"+12 Mult if hand contains a Straight",kind:"handMult",hands:["Straight","Straight Flush"],v:12},
{id:"droll",name:"Droll Joker",desc:"+10 Mult if hand contains a Flush",kind:"handMult",hands:["Flush","Straight Flush"],v:10},
{id:"sly",name:"Sly Joker",desc:"+50 Chips if hand contains a Pair",kind:"handChips",hands:["Pair","Two Pair","Full House","Four of a Kind"],v:50},
{id:"wily",name:"Wily Joker",desc:"+100 Chips if hand contains Three of a Kind",kind:"handChips",hands:["Three of a Kind","Full House","Four of a Kind"],v:100},
{id:"abstract",name:"Abstract Joker",desc:"+3 Mult per Joker (including itself)",kind:"jokerCount",v:3},
{id:"half",name:"Half Joker",desc:"+20 Mult if played hand has 3 or fewer cards",kind:"maxCardsMult",max:3,v:20},
{id:"mystic",name:"Mystic Summit",desc:"+15 Mult when 0 discards remain",kind:"noDiscards",v:15},
{id:"banner",name:"Banner",desc:"+30 Chips per discard remaining",kind:"discardsChips",v:30},
{id:"scholar",name:"Scholar",desc:"Aces scored give +20 Chips and +4 Mult",kind:"ace",chips:20,mult:4},
{id:"fibonacci",name:"Fibonacci",desc:"2, 3, 5, 8, A scored give +8 Mult each",kind:"fibonacci",v:8},
{id:"even",name:"Even Steven",desc:"Even-rank cards scored give +4 Mult each",kind:"even",v:4},
{id:"odd",name:"Odd Todd",desc:"Odd-rank cards scored give +31 Chips each",kind:"odd",v:31}
];
let cards=[{r:"A",s:"♠"},{r:"K",s:"♠"},{r:"Q",s:"♠"},{r:"J",s:"♠"},{r:"10",s:"♠"},{r:"4",s:"♥"},{r:"7",s:"♦"},{r:"2",s:"♣"}],playing=new Set([0,1,2,3,4]),owned=new Set(),levels={...LEVELS};
const $=id=>document.getElementById(id);
function rv(r){return RANKS.indexOf(r)+2} function chipValue(r){return r==="A"?11:["K","Q","J"].includes(r)?10:Number(r)}
function comb(a,k,start=0,p=[],o=[]){if(p.length===k){o.push([...p]);return o}for(let i=start;i<=a.length-(k-p.length);i++)comb(a,k,i+1,[...p,a[i]],o);return o}
function classify(h){
 const vals=h.map(c=>rv(c.r)).sort((a,b)=>b-a),suits=h.map(c=>c.s),counts={};vals.forEach(v=>counts[v]=(counts[v]||0)+1);
 const g=Object.entries(counts).map(([v,n])=>({v:+v,n})).sort((a,b)=>b.n-a.n||b.v-a.v),flush=suits.every(s=>s===suits[0]);
 const u=[...new Set(vals)].sort((a,b)=>b-a);let straight=false,hi=0;
 if(u.length===5){if(u[0]-u[4]===4){straight=true;hi=u[0]}else if(u.join(",")==="14,5,4,3,2"){straight=true;hi=5}}
 let type;if(straight&&flush)type="Straight Flush";else if(g[0].n===4)type="Four of a Kind";else if(g[0].n===3&&g[1].n===2)type="Full House";else if(flush)type="Flush";else if(straight)type="Straight";else if(g[0].n===3)type="Three of a Kind";else if(g[0].n===2&&g[1].n===2)type="Two Pair";else if(g[0].n===2)type="Pair";else type="High Card";
 let scoring=[];
 if(["Straight","Flush","Straight Flush","Full House"].includes(type))scoring=h;
 else if(type==="Four of a Kind")scoring=h.filter(c=>rv(c.r)===g[0].v);
 else if(type==="Three of a Kind")scoring=h.filter(c=>rv(c.r)===g[0].v);
 else if(type==="Two Pair")scoring=h.filter(c=>g.slice(0,2).some(x=>rv(c.r)===x.v));
 else if(type==="Pair")scoring=h.filter(c=>rv(c.r)===g[0].v);
 else scoring=h.filter(c=>rv(c.r)===g[0].v).slice(0,1);
 const tie=[...g.map(x=>x.v)];
 return {type,scoring,base:BASE[HANDS.indexOf(type)],tie,straightHigh:hi};
}
function jokerBonuses(hand,info){
 const scored=info.scoring;let chips=0,add=0,x=1,notes=[];
 const hasPair=["Pair","Two Pair","Full House","Four of a Kind"].includes(info.type);
 for(const id of owned){const j=JOKERS.find(x=>x.id===id);if(!j)continue;let c=0,m=0;
 switch(j.kind){
 case"mult":m=j.v;break;
 case"suitMult":m=scored.filter(x=>x.s===j.suit).length*j.v;break;
 case"handMult":if(j.hands.includes(info.type))m=j.v;break;
 case"handChips":if(j.hands.includes(info.type))c=j.v;break;
 case"jokerCount":m=j.v*owned.size;break;
 case"maxCardsMult":if(hand.length<=j.max)m=j.v;break;
 case"noDiscards":if(+$("discards").value===0)m=j.v;break;
 case"discardsChips":c=j.v*(+$("discards").value||0);break;
 case"ace":scored.filter(x=>x.r==="A").forEach(()=>{c+=j.chips;m+=j.mult});break;
 case"fibonacci":scored.filter(x=>["A","2","3","5","8"].includes(x.r)).forEach(()=>m+=j.v);break;
 case"even":scored.filter(x=>[2,4,6,8,10,12].includes(rv(x.r))).forEach(()=>m+=j.v);break;
 case"odd":scored.filter(x=>[3,5,7,9,11,13,14].includes(rv(x.r))).forEach(()=>c+=j.v);break;
 }
 chips+=c;add+=m;if(c||m)notes.push(`${j.name}: +${c} Chips, +${m} Mult`);
 }
 return {chips,add,x,notes};
}
function score(hand){
 const info=classify(hand),lv=levels[info.type]||0,baseChips=info.base.chips+lv*info.base.chipsPerLevel||info.base.chips,baseMult=info.base.mult+lv*info.base.multPerLevel||info.base.mult;
 const cardChips=info.scoring.reduce((s,c)=>s+chipValue(c.r),0),jb=jokerBonuses(hand,info);
 const chips=baseChips+cardChips+jb.chips,mult=baseMult+jb.add;
 return {...info,level:lv+1,baseChips,baseMult,cardChips,jokerChips:jb.chips,jokerMult:jb.add,chips,mult,total:Math.floor(chips*mult),jokerNotes:jb.notes};
}
function cmp(a,b){return b.total-a.total||b.chips-a.chips||b.mult-a.mult}
function renderCards(){const root=$("cardInputs");root.innerHTML="";cards.forEach((c,i)=>{let d=document.createElement("div");d.className="card "+("♥♦".includes(c.s)?"red ":"")+(playing.has(i)?"selected":"");let st=document.createElement("strong");st.textContent=c.r+c.s;let rank=document.createElement("select");RANKS.forEach(r=>{let o=new Option(r,r,r===c.r,r===c.r);rank.add(o)});rank.onchange=()=>{c.r=rank.value;renderCards()};let suit=document.createElement("select");SUITS.forEach(s=>suit.add(new Option(s,s,s===c.s,s===c.s)));suit.onchange=()=>{c.s=suit.value;renderCards()};let b=document.createElement("button");b.textContent=playing.has(i)?"Playing":"Select";b.onclick=()=>{playing.has(i)?playing.delete(i):playing.add(i);renderCards()};d.append(st,rank,suit,b);root.append(d)})}
function renderJokers(){const root=$("jokerList");root.innerHTML="";JOKERS.forEach(j=>{let l=document.createElement("label");l.className="check";let i=document.createElement("input");i.type="checkbox";i.checked=owned.has(j.id);i.onchange=()=>{i.checked?owned.add(j.id):owned.delete(j.id)};let span=document.createElement("span");span.innerHTML=`<b>${j.name}</b><br><small>${j.desc}</small>`;l.append(i,span);root.append(l)})}
function updateLevels(){ $("levelsSummary").textContent=HANDS.map(h=>`${h}: Lv.${(levels[h]||0)+1}`).join(" · ")}
function analyze(){let sel=[...playing].sort((a,b)=>a-b).map(i=>cards[i]);if(sel.length<5||sel.length>8){$("output").innerHTML='<p class="muted">Select between 5 and 8 cards. The engine compares all five-card combinations.</p>';return}
 let results=comb(sel,5).map(hand=>({...score(hand),hand})).sort(cmp),best=results[0],remaining=+$("hands").value||0,target=+$("blind").value||0;
 const out=$("output");out.innerHTML="";let d=document.createElement("div");d.className="result best";d.innerHTML=`<div><b>Best play · ${best.type} · Level ${best.level}</b><div class="muted">${best.hand.map(c=>c.r+c.s).join("  ")}</div><div class="muted">Scoring cards: ${best.scoring.map(c=>c.r+c.s).join(" ")}</div><div class="muted">Chips ${best.chips} × Mult ${best.mult}</div></div><div class="score">${best.total.toLocaleString()}</div>`;out.append(d);
 let note=document.createElement("p");note.className="muted";note.textContent=`Estimated score: ${best.total.toLocaleString()}. Blind target: ${target.toLocaleString()}. At the same score for ${remaining} remaining hands: ${(best.total*remaining).toLocaleString()} (not a prediction).`;out.append(note);
 if(best.jokerNotes.length){let n=document.createElement("p");n.className="muted";n.textContent="Applied supported Joker effects: "+best.jokerNotes.join(" · ");out.append(n)}
 let heading=document.createElement("b");heading.textContent="Next-best alternatives";out.append(heading);results.slice(1,4).forEach(x=>{let r=document.createElement("div");r.className="result";r.innerHTML=`<div><b>${x.type}</b><div class="muted">${x.hand.map(c=>c.r+c.s).join(" ")}</div></div><div class="score">${x.total.toLocaleString()}</div>`;out.append(r)});
}
function odds(){let target=$("target").value,n=Math.min(5,Math.max(1,+$("drawN").value||1));let rem=52-cards.length,success;if(SUITS.includes(target))success=13-cards.filter(c=>c.s===target).length;else success=4-cards.filter(c=>c.r===target).length;success=Math.max(0,Math.min(success,rem));let p=1;for(let i=0;i<n;i++)p*=Math.max(0,(rem-success-i)/(rem-i));let pct=(1-p)*100;$("oddsOut").textContent=`Approximate chance of drawing at least one ${SUITS.includes(target)?target:target+" card"} in ${n} draw(s): ${pct.toFixed(2)}%. Assumes a standard 52-card deck and only removes cards currently entered; it does not know discarded, destroyed, held-out or modified deck cards.`}
$("addCard").onclick=()=>{if(cards.length<8){cards.push({r:"A",s:"♠"});playing.add(cards.length-1);renderCards()}};$("clearCards").onclick=()=>{cards=[];playing.clear();renderCards()};$("analyze").onclick=analyze;$("odds").onclick=odds;$("applyLevel").onclick=()=>{levels[$("levelType").value]=Math.min(10,Math.max(0,+$("handLevel").value));updateLevels()};
$("shot").onchange=e=>{let f=e.target.files?.[0];if(!f)return;let u=URL.createObjectURL(f);$("preview").src=u;$("preview").style.display="block"};renderCards();renderJokers();updateLevels();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
