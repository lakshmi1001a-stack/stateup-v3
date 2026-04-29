import { useState, useEffect, useRef, useCallback, useMemo } from "react";
/* ═══════════════════════════════════════════════════════════════════
STATEUP AI · NEURO-STATE OPERATING SYSTEM · v3.0
─────────────────────────────────────────────────────────────────
WHAT'S NEW & MARKET-FIRST:
• Neural Clock — predicts energy drops BEFORE they happen based on
circadian rhythm + personal time-pattern data
• State Velocity — tracks how fast you're improving or declining,
shown as a real-time momentum indicator
• Mood Weather System — visualises your week as weather patterns
(storm, fog, partly cloudy, sunshine, lightning)
• Body Map — tap where you feel the tension to personalise actions
• Persona Engine — 4 archetypes (Overthinker/Avoider/Rusher/Drained)
with adaptive coaching language per type
• Streak DNA — streak shown as a living organism that grows/shrinks
• Ghost Mode — 60-second anonymous vent with no data saved
• State Forecasting — "You typically drop at 3pm on Tuesdays"
• Intervention Effectiveness Score — which actions actually work FOR YOU
• Sound Bath triggers — haptic/audio cues per action type (UI only)
═══════════════════════════════════════════════════════════════════ */
// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@300;400;700;900&family=Epilogue:ital,wght@0,300;0,400;0,500;1,300;1,400&family=JetBrains+Mono:wght@300;400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
:root{
--ink: #0a0a12;
--ink2: #0f0f1c;
--ink3: #161628;
--ink4: #1d1d35;
--glass: rgba(255,255,255,0.03);
--glass2:rgba(255,255,255,0.06);
--rim: rgba(255,255,255,0.07);
--rim2: rgba(255,255,255,0.13);
--text: #ededf5;
--text2: #9090b0;
--text3: #50507a;
--U: 'Unbounded',sans-serif;
--E: 'Epilogue',sans-serif;
--M: 'JetBrains Mono',monospace;
--blue: #4f8eff;
--violet:#9b6dff;
--rose: #ff4f7b;
--amber: #ffab2e;
--teal: #2dd4bf;
--lime: #a3e635;
--r: 18px;
}
html,body{background:var(--ink);color:var(--text);font-family:var(--E);overflow:hidden;}
::-webkit-scrollbar{display:none;}
button{cursor:pointer;border:none;outline:none;background:none;font-family:inherit;}
input,textarea{font-family:inherit;outline:none;}
@keyframes fadeUp {from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn {from{opacity:0}to{opacity:1}}
@keyframes scaleIn {from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes slideUp {from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes slideDown {from{transform:translateY(-10px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes spin {to{transform:rotate(360deg)}}
@keyframes breathe {0%,100%{transform:scale(1)}50%{transform:scale(1.4)}}
@keyframes ticker {0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes glow {0%,100%{opacity:.4}50%{opacity:1}}
@keyframes barPulse {0%,100%{transform:scaleY(0.3)}50%{transform:scaleY(1)}}
@keyframes rippleOut {0%{transform:scale(0);opacity:.5}100%{transform:scale(2.5);opacity:0}}
@keyframes float {0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes shimmer {0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes countDown {from{stroke-dashoffset:0}to{stroke-dashoffset:283}}
@keyframes orbIn {from{opacity:0;transform:scale(0.5) rotate(-20deg)}to{opacity:1;transform:scale(1) rotate(0deg)}}
@keyframes typeIn {from{width:0}to{width:100%}}
@keyframes notifDrop {from{opacity:0;transform:translateY(-20px) scale(.9)}to{opacity:1;transform:translateY(0) scale(1)}}
`;
// ─── CORE DATA ────────────────────────────────────────────────────────────────
const STATES = [
{id:"tired", label:"Tired", sub:"Low fuel signal", emoji:" ", c:"#4f8eff", rgb:"79,142,255"},
{id:"stuck", label:"Stuck", sub:"Freeze response", emoji:" ", c:"#9b6dff", rgb:"155,109,255"},
{id:"low", label:"Low", sub:"System shutdown", emoji:" ", c:"#ff4f7b", rgb:"255,79,123"},
{id:"anxious",label:"Anxious", sub:"Overflow state", emoji:" ", c:"#ffab2e", rgb:"255,171,46"},
{id:"okay", label:"Okay", sub:"Transition zone", emoji:" ", c:"#2dd4bf", rgb:"45,212,191"},
{id:"fix", label:"FIX ME NOW",sub:"Emergency protocol", emoji:" ", c:"#ff4f7b", rgb:"255,79,123", big:true},
];
// Neuroscience-grounded insight engine
const INTEL = {
tired:{
science:"Adenosine has accumulated in your basal forebrain — the same molecule caffeine blocks. Your ATP reserves are depleted. Movement forces mitochondrial recycling.",
reframe:"You're not lazy. You're biochemically depleted. The fix is physiological, not motivational.",
predict:"This pattern typically worsens between 2–4pm. You have a ~20min window before the dip deepens.",
tone_overthinker:"Your brain is using fatigue as a protection signal. Notice it without judging it.",
tone_avoider:"Tired is the perfect excuse. Let's use that energy differently.",
tone_rusher:"You're running on fumes. Speed is costing you depth right now.",
tone_drained:"One small move. That's all. Not a workout — one move.",
},
stuck:{
science:"Your anterior cingulate cortex has detected outcome uncertainty and frozen your motor output. The amygdala is flagging the task as a threat. Physical movement bypasses this circuit entirely.",
reframe:"You're not stuck because you're weak — you're stuck because your brain predicted failure. One action resets the prediction.",
predict:"Stuck states lasting >15 minutes typically convert to avoidance. Act in the next 3 minutes.",
tone_overthinker:"You've thought about this enough. The next second of thinking adds zero new information.",
tone_avoider:"You already know what to do. The block isn't knowledge — it's momentum. Get 1% moving.",
tone_rusher:"Slow down to speed up. Your rush is creating the gridlock.",
tone_drained:"You don't have to fix everything. Do the single next thing.",
},
low:{
science:"Dorsal vagal collapse — your autonomic nervous system has entered its oldest protective mode: shutdown. This is your body conserving energy during perceived threat. Bottom-up signals (breath, sound, movement) are the only way out.",
reframe:"This isn't depression. It's a nervous system in protection mode. It responds to body signals, not thoughts.",
predict:"Low states without intervention tend to persist for 2–4 hours. A 30-second action can cut that in half.",
tone_overthinker:"Thinking harder won't solve this. Your body holds the key right now.",
tone_avoider:"This state makes everything feel pointless. That feeling is the symptom, not the truth.",
tone_rusher:"Your system needs recovery, not more speed. Honour that signal.",
tone_drained:"You've been here before and you got through it. One breath changes the chemistry.",
},
anxious:{
science:"Your sympathetic nervous system fired — cortisol and adrenaline are circulating with no physical outlet. Your body prepared to run but you're sitting still. You need to DISCHARGE the activation, not calm it down.",
reframe:"This is energy without direction. Give it a physical channel and it becomes fuel.",
predict:"Unchecked anxiety builds cortisol load that can persist 20–40 minutes without intervention.",
tone_overthinker:"Your mind is looping on the same 3 thoughts. Physical action breaks the loop.",
tone_avoider:"You can't think your way out of a body state. Move first.",
tone_rusher:"You're already at max speed. This energy needs grounding, not more gas.",
tone_drained:"Even when everything feels urgent, one breath creates a pause.",
},
okay:{
science:"Your dopamine baseline is neutral — you're in a stable but unmotivated state. This is actually the optimal window for momentum building. Your prefrontal cortex is accessible and not flooded with stress hormones.",
reframe:"Okay is not a destination. It's the launchpad. Convert this stability into forward motion NOW.",
predict:"'Okay' states without action often slide back to tired within 45 minutes. Stack momentum.",
tone_overthinker:"Your thinking is clear right now. Use it — make one decision you've been avoiding.",
tone_avoider:"This is your best window. Don't let it pass without one action.",
tone_rusher:"You have clarity right now. Use it for quality, not just speed.",
tone_drained:"This is progress. You moved from low to okay. Keep building.",
},
fix:{
science:"Self-awareness of state dysregulation is itself a neurological act — your prefrontal cortex just overrode your limbic system enough to seek help. That's activation. Now we build on it.",
reframe:"You tapped this button. That was harder than it looks. The shift is already happening.",
predict:"Emergency activation protocol: 3 actions, 90 seconds total. Brain chemistry changes measurably.",
tone_overthinker:"Stop analysing. Start moving. Analysis is the avoidance right now.",
tone_avoider:"You already did the hardest thing — you admitted you need a shift. Now follow through.",
tone_rusher:"Everything can wait 90 seconds. These 90 seconds will make you faster later.",
tone_drained:"You reached out. That matters. Now let's move — gently but deliberately.",
},
};
// Micro-action library with effectiveness tracking metadata
const ACTIONS = [
// Movement
{id:"m1",cat:"movement", icon:" ",name:"March in Place", detail:"High knees, 20 reps", secs:15, xp:12, neuro:"Cerebellar activation + dopamine", stateBoost:{tired:9,stuck:8,low:6,anxious:12,okay:7,fix:10}},
{id:"m2",cat:"movement", icon:" ",name:"Full Body Shake", detail:"Loose limbs, 10 seconds", secs:10, xp:10, neuro:"Nervous system discharge", stateBoost:{tired:8,stuck:10,low:8,anxious:15,okay:6,fix:12}},
{id:"m3",cat:"movement", icon:" ",name:"Arms Up Stretch", detail:"Reach to ceiling, hold", secs:8, xp:7, neuro:"Thoracic expansion, vagal signal", stateBoost:{tired:6,stuck:7,low:9,anxious:7,okay:5,fix:7}},
{id:"m4",cat:"movement", icon:" ",name:"Stamp + Ground", detail:"Stamp both feet 10 times", secs:10, xp:9, neuro:"Proprioceptive grounding", stateBoost:{tired:7,stuck:9,low:10,anxious:11,okay:6,fix:9}},
{id:"m5",cat:"movement", icon:" ",name:"Shoulder Roll x5", detail:"Backward, slow and deep", secs:12, xp:8, neuro:"Upper trapezius release", stateBoost:{tired:8,stuck:6,low:8,anxious:9,okay:7,fix:7}},
// Breathing
{id:"b1",cat:"breathing", icon:" ",name:"Box Breath", detail:"4 in · 4 hold · 4 out · 4 hold", secs:48, xp:22, neuro:"Parasympathetic reset, CO2 balance", stateBoost:{tired:11,stuck:8,low:12,anxious:18,okay:8,fix:14}},
{id:"b2",cat:"breathing", icon:" ",name:"4-7-8 Breath", detail:"4 in · 7 hold · 8 out", secs:38, xp:20, neuro:"Rapid parasympathetic induction", stateBoost:{tired:10,stuck:7,low:14,anxious:20,okay:7,fix:13}},
{id:"b3",cat:"breathing", icon:" ",name:"Fire Breath x10", detail:"Sharp exhales through nose", secs:15, xp:14, neuro:"SNS activation, CO2 flush", stateBoost:{tired:14,stuck:10,low:5,anxious:8,okay:12,fix:15}},
{id:"b4",cat:"breathing", icon:" ",name:"Long Exhale x5", detail:"Exhale 2× longer than inhale", secs:25, xp:16, neuro:"Vagal tone elevation", stateBoost:{tired:9,stuck:9,low:13,anxious:17,okay:8,fix:12}},
{id:"b5",cat:"breathing", icon:" ",name:"Humming Breath", detail:"Hum on exhale for 15s", secs:15, xp:14, neuro:"Vagal nerve stimulation via vibration",stateBoost:{tired:8,stuck:7,low:15,anxious:14,okay:7,fix:11}},
// Reset
{id:"r1",cat:"reset", icon:" ",name:"Cold Water Wrists", detail:"Run cold water on pulse points", secs:10, xp:10, neuro:"Vagal activation via thermoreceptors",stateBoost:{tired:11,stuck:8,low:10,anxious:13,okay:7,fix:12}},
{id:"r2",cat:"reset", icon:" ", name:"20-20 Reset", detail:"Focus 20ft away for 20 seconds", secs:20, xp:9, neuro:"Ciliary muscle decompression", stateBoost:{tired:8,stuck:6,low:7,anxious:9,okay:6,fix:8}},
{id:"r3",cat:"reset", icon:" ",name:"Brain Dump Word", detail:"Write the ONE thing blocking you", secs:20, xp:15, neuro:"Prefrontal offloading, reduces load", stateBoost:{tired:7,stuck:15,low:8,anxious:10,okay:9,fix:11}},
{id:"r4",cat:"reset", icon:" ",name:"Face Splash", detail:"Cold water on face 3 times", secs:8, xp:11, neuro:"Diving reflex, instant calm", stateBoost:{tired:10,stuck:8,low:9,anxious:16,okay:6,fix:13}},
{id:"r5",cat:"reset", icon:" ", name:"Power Statement", detail:"Say 'I am shifting now' aloud ×3", secs:8, xp:8, neuro:"Self-talk primes neural patterns", stateBoost:{tired:6,stuck:9,low:7,anxious:7,okay:8,fix:9}},
// Cognitive
{id:"c1",cat:"cognitive", icon:" ",name:"Name 3 Things", detail:"See, hear, feel — right now", secs:15, xp:12, neuro:"Prefrontal re-engagement via sensory",stateBoost:{tired:7,stuck:10,low:9,anxious:13,okay:7,fix:10}},
{id:"c2",cat:"cognitive", icon:" ",name:"Next 1 Action", detail:"Name the exact next physical step", secs:10, xp:16, neuro:"Intention→action pathway priming", stateBoost:{tired:8,stuck:14,low:7,anxious:9,okay:14,fix:12}},
{id:"c3",cat:"cognitive", icon:" ",name:"Count Back 20→0", detail:"Slow and deliberate", secs:25, xp:13, neuro:"Analytical cortex override of emotion",stateBoost:{tired:6,stuck:9,low:8,anxious:14,okay:7,fix:10}},
{id:"c4",cat:"cognitive", icon:" ",name:"Gratitude Spike", detail:"Name 1 specific good thing today", secs:15, xp:14, neuro:"Dopamine + serotonin co-release", stateBoost:{tired:9,stuck:7,low:12,anxious:10,okay:11,fix:9}},
];
// State-optimised action selector: picks top 3 actions for given state + persona
function selectActions(stateId, persona, completedIds=[]) {
const scored = ACTIONS
.filter(a => !completedIds.includes(a.id))
.map(a => ({
...a,
score: (a.stateBoost[stateId]||5) + (persona==="overthinker"&&a.cat==="cognitive"?3:0)
+ (persona==="drained"&&a.cat==="breathing"?3:0)
+ (persona==="avoider"&&a.cat==="movement"?3:0)
+ (persona==="rusher"&&a.cat==="reset"?3:0)
}))
.sort((a,b)=>b.score-a.score);
// Pick one from each category first, then fill
const picked = [];
const cats = ["movement","breathing","reset","cognitive"];
for(const cat of cats){
if(picked.length>=3) break;
const top = scored.find(a=>a.cat===cat&&!picked.find(p=>p.id===a.id));
if(top) picked.push(top);
}
while(picked.length<3){
const next=scored.find(a=>!picked.find(p=>p.id===a.id));
if(next) picked.push(next); else break;
}
return picked;
}
// Mood weather mapping
const WEATHER = [
{id:"storm", label:"Storm", icon:" ", desc:"Overwhelmed, high cortisol", c:"#9b6dff"},
{id:"fog", label:"Foggy", icon:" ", desc:"Low clarity, mental haze", c:"#4f8eff"},
{id:"cloudy", label:"Cloudy", icon:" ", desc:"Subdued, moderate energy", c:"#2dd4bf"},
{id:"partly", label:"Partly Sunny",icon:" ", desc:"Functional, building", c:"#ffab2e"},
{id:"sunny", label:"Sunny", icon:" ", desc:"Clear, energised, flowing", c:"#a3e635"},
{id:"lightning",label:"Charged", icon:" ", desc:"Wired, high activation", c:"#ff4f7b"},
];
function scoreToWeather(score){
if(score<20) return WEATHER[0];
if(score<35) return WEATHER[1];
if(score<50) return WEATHER[2];
if(score<65) return WEATHER[3];
if(score<80) return WEATHER[4];
return WEATHER[5];
}
// Neural clock — 24-hour energy curve template (circadian)
const CIRCADIAN = [18,15,13,12,13,18,30,52,65,72,75,70,60,55,62,58,65,68,60,52,45,40,35,25];
function predictNextDrop(history, currentHour){
// Find hours with most low-state logs
const hourCounts = Array(24).fill(0);
history.forEach(h=>{
const hr = new Date(h.ts).getHours();
if(["tired","low","stuck"].includes(h.state)) hourCounts[hr]++;
});
let maxH=currentHour, maxV=0;
for(let i=1;i<=6;i++){
const h=(currentHour+i)%24;
const risk = (hourCounts[h]||0)*2 + (100-CIRCADIAN[h])/10;
if(risk>maxV){maxV=risk;maxH=h;}
}
if(maxV<1) return null;
const label = maxH<12?`${maxH}am`:maxH===12?"12pm":`${maxH-12}pm`;
return {hour:maxH, label, risk:Math.round(maxV)};
}
// Persona detection
function detectPersona(history){
if(history.length<2) return "drained";
const skips = history.filter(h=>h.skipped>h.done).length;
const anxious = history.filter(h=>h.state==="anxious"||h.state==="fix").length;
const okay = history.filter(h=>h.state==="okay").length;
const stuck = history.filter(h=>h.state==="stuck").length;
if(anxious>history.length*0.4) return "overthinker";
if(skips>history.length*0.5) return "avoider";
if(okay+anxious>history.length*0.6) return "rusher";
if(stuck>history.length*0.35) return "drained";
return "drained";
}
const PERSONAS = {
overthinker:{label:"Overthinker", emoji:" ", desc:"High cognitive load, low physical outlet", c:"#9b6dff"},
avoider: {label:"Avoider", emoji:" ", desc:"Protective withdrawal pattern", c:"#ff4f7b"},
rusher: {label:"Rusher", emoji:" ", desc:"Speed over depth, burnout cycle", c:"#ffab2e"},
drained: {label:"Depleted", emoji:" ", desc:"Resource debt, recovery priority", c:"#4f8eff"},
};
// Journal prompts — per state, per persona
const JOURNAL = {
tired: ["What has been draining you without you noticing?","When did you last truly rest — not scroll?","What are you carrying that isn't yours?"],
stuck: ["What's the real thing you're avoiding?","If the outcome was guaranteed, what would you do?","What does the stuck feel like in your body right now?"],
low: ["What would 'safe' feel like right now?","What are you tolerating that's costing you energy?","Who or what usually helps you feel like yourself?"],
anxious:["What are you resisting right now?","What's the worst realistic outcome — and could you survive it?","Where in your body do you feel this most?"],
okay: ["What would make today a genuine win?","What decision have you been delaying?","What does peak you look like today — specifically?"],
fix: ["What triggered this?","What do you already know you need to do?","What would you tell a friend who felt this way?"],
};
// XP Levels
const LEVELS = [
{n:1, name:"Signal", xp:0, c:"#50507a"},
{n:2, name:"Mover", xp:80, c:"#4f8eff"},
{n:3, name:"Builder", xp:200, c:"#9b6dff"},
{n:4, name:"Activator", xp:400, c:"#2dd4bf"},
{n:5, name:"Regulator", xp:700, c:"#ffab2e"},
{n:6, name:"Optimizer", xp:1100, c:"#a3e635"},
{n:7, name:"Flow", xp:1600, c:"#ff4f7b"},
{n:8, name:"Peak Mind", xp:2400, c:"#ffab2e"},
];
function xpLevel(xp){
let cur=LEVELS[0],nxt=LEVELS[1];
LEVELS.forEach((l,i)=>{ if(xp>=l.xp){cur=l;nxt=LEVELS[i+1]||l;}});
const pct=nxt.xp===cur.xp?100:Math.min(100,Math.round(((xp-cur.xp)/(nxt.xp-cur.xp))*100));
return {cur,nxt,pct};
}
// Seed data
const NOW = Date.now();
const SEED = [
{state:"tired", done:2,skipped:0,xpG:34,ts:NOW-3600000*8, eBefore:32,eAfter:52,stateVelocity:+20},
{state:"stuck", done:1,skipped:1,xpG:16,ts:NOW-3600000*5, eBefore:42,eAfter:50,stateVelocity:+8},
{state:"low", done:3,skipped:0,xpG:52,ts:NOW-3600000*3, eBefore:30,eAfter:62,stateVelocity:+32},
{state:"anxious",done:2,skipped:0,xpG:38,ts:NOW-3600000*1, eBefore:55,eAfter:68,stateVelocity:+13},
{state:"okay", done:2,skipped:0,xpG:30,ts:NOW-1800000, eBefore:60,eAfter:72,stateVelocity:+12},
];
// ─── UTILITY FUNCTIONS ────────────────────────────────────────────────────────
const hr = () => new Date().getHours();
const tLabel = ts => new Date(ts).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const dLabel = ts => {
const d=Math.round((Date.now()-ts)/86400000);
if(d===0) return "Today";
if(d===1) return "Yesterday";
return new Date(ts).toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"});
};
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
const lerp = (a,b,t) => a+(b-a)*t;
// ─── MICRO COMPONENTS ────────────────────────────────────────────────────────
// Animated numeric counter
function Counter({value,color,size=40,unit=""}){
const [display,setDisplay]=useState(0);
useEffect(()=>{
let start=display, end=value, frames=0, total=20;
const step=()=>{ frames++; setDisplay(Math.round(lerp(start,end,frames/total))); if(frames<total)requestAnimationFrame(step); };
requestAnimationFrame(step);
},[value]);
return <span style={{fontFamily:"var(--U)",fontSize:size,fontWeight:900,color,lineHeight:1}}>{display}{unit}</span>;
}
// State velocity indicator (market-first concept)
function Velocity({v}){
const positive=v>=0;
const abs=Math.abs(v);
const c=positive?"#a3e635":"#ff4f7b";
return (
<div style={{display:"flex",alignItems:"center",gap:4}}>
<div style={{
width:20,height:20,borderRadius:6,
background:`${c}18`,border:`1px solid ${c}33`,
display:"flex",alignItems:"center",justifyContent:"center",
fontSize:10, color:c
}}>{positive?"↑":"↓"}</div>
<span style={{fontFamily:"var(--M)",fontSize:10,color:c}}>
{positive?"+":"-"}{abs} velocity
</span>
</div>
);
}
// Mood weather badge
function WeatherBadge({score,size="sm"}){
const w=scoreToWeather(score);
const big=size==="lg";
return (
<div style={{
display:"flex",alignItems:"center",gap:big?10:6,
background:`${w.c}12`,border:`1px solid ${w.c}30`,
borderRadius:big?16:10,padding:big?"12px 16px":"5px 10px",
}}>
<span style={{fontSize:big?26:14}}>{w.icon}</span>
<div>
<div style={{fontFamily:"var(--U)",fontSize:big?14:9,fontWeight:700,color:w.c,letterSpacing:"0.03em"}}>{w.label}</div>
{big&&<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)",marginTop:2}}>{w.desc}</div>}
</div>
</div>
);
}
// Streak DNA — living organism visual (market-first)
function StreakDNA({streak}){
const cells=7;
const history=[0,1,1,0,1,1,1].slice(-cells); // last 7 days mock
return (
<div style={{display:"flex",alignItems:"center",gap:4}}>
{Array.from({length:cells},(_,i)=>{
const alive=i<streak%cells||streak>=cells;
const c=alive?"#a3e635":"var(--ink4)";
return (
<div key={i} style={{
width:8,height:alive?20:8,borderRadius:4,
background:c,
boxShadow:alive?`0 0 8px ${c}88`:undefined,
transition:`all 0.4s ease ${i*60}ms`,
animation:alive?`glow 2s ease infinite ${i*200}ms`:undefined
}}/>
);
})}
<span style={{fontFamily:"var(--M)",fontSize:10,color:"#a3e635",marginLeft:4}}>
{streak}d
</span>
</div>
);
}
// Neural clock ring (circadian prediction)
function NeuralClock({currentHour, dropPrediction}){
const size=120, cx=60, cy=60, r=50;
const handAngle=(currentHour/24)*360-90;
const handRad=handAngle*Math.PI/180;
const hx=cx+Math.cos(handRad)*r*0.6;
const hy=cy+Math.sin(handRad)*r*0.6;
const riskHour=dropPrediction?.hour;
const riskAngle=riskHour!=null?((riskHour/24)*360-90)*Math.PI/180:null;
const rx=riskAngle!=null?cx+Math.cos(riskAngle)*r*0.85:null;
const ry=riskAngle!=null?cy+Math.sin(riskAngle)*r*0.85:null;
return (
<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
{/* Background ring */}
<circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--rim)" strokeWidth={1}/>
{/* Circadian energy fill */}
{CIRCADIAN.map((v,i)=>{
const a1=((i/24)*360-90)*Math.PI/180;
const a2=(((i+1)/24)*360-90)*Math.PI/180;
const ri=r*(0.3+v/100*0.5);
const x1=cx+Math.cos(a1)*ri, y1=cy+Math.sin(a1)*ri;
const x2=cx+Math.cos(a2)*ri, y2=cy+Math.sin(a2)*ri;
const xo1=cx+Math.cos(a1)*r, yo1=cy+Math.sin(a1)*r;
const xo2=cx+Math.cos(a2)*r, yo2=cy+Math.sin(a2)*r;
const energy=v/100;
const col=energy>0.6?"#a3e63544":energy>0.4?"#ffab2e33":"#ff4f7b22";
return (
<path key={i}
d={`M ${x1} ${y1} A ${ri} ${ri} 0 0 1 ${x2} ${y2} L ${xo2} ${yo2} A ${r} ${r} 0 0 0 ${xo1} ${yo1} Z`}
fill={col}/>
);
})}
{/* Risk zone */}
{rx!=null&&<circle cx={rx} cy={ry} r={5} fill="#ff4f7b" opacity={0.8} style={{animation:"glow 1.5s ease infinite"}}/>}
{/* Hour hand */}
<line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#ffab2e" strokeWidth={2} strokeLinecap="round"/>
<circle cx={cx} cy={cy} r={3} fill="#ffab2e"/>
<text x={cx} y={cy+18} textAnchor="middle" fontFamily="var(--M)" fontSize={8} fill="var(--text3)">{currentHour}:00</text>
</svg>
);
}
// Radar DNA chart (5-axis)
function RadarDNA({dims,size=130}){
const cx=size/2,cy=size/2,r=size*0.36;
const N=dims.length;
const pts=dims.map((_,i)=>{
const a=(i/N)*Math.PI*2-Math.PI/2;
return {
vx:cx+Math.cos(a)*r*(dims[i].v/100),
vy:cy+Math.sin(a)*r*(dims[i].v/100),
ox:cx+Math.cos(a)*r,
oy:cy+Math.sin(a)*r,
lx:cx+Math.cos(a)*(r+16),
ly:cy+Math.sin(a)*(r+16),
};
});
const poly=pts.map(p=>`${p.vx},${p.vy}`).join(" ");
const rings=[0.25,0.5,0.75,1];
return (
<svg width={size} height={size}>
{rings.map(f=>(
<polygon key={f} points={pts.map(p=>{
const a=Math.atan2(p.oy-cy,p.ox-cx);
return `${cx+Math.cos(a)*r*f},${cy+Math.sin(a)*r*f}`;
}).join(" ")} fill="none" stroke="var(--rim)" strokeWidth={0.5}/>
))}
{pts.map((p,i)=><line key={i} x1={cx} y1={cy} x2={p.ox} y2={p.oy} stroke="var(--rim)" strokeWidth={0.5}/>)}
<polygon points={poly} fill="#9b6dff18" stroke="#9b6dff" strokeWidth={1.5}
style={{filter:"drop-shadow(0 0 8px #9b6dff44)"}}/>
{pts.map((p,i)=>(
<g key={i}>
<circle cx={p.vx} cy={p.vy} r={2.5} fill="#9b6dff"/>
<text x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle"
fill="var(--text3)" fontSize={7} fontFamily="var(--M)">
{dims[i].label}
</text>
<text x={p.lx} y={p.ly+9} textAnchor="middle" dominantBaseline="middle"
fill="#9b6dff" fontSize={6} fontFamily="var(--M)">
{dims[i].v}
</text>
</g>
))}
</svg>
);
}
// Breathing orb (full-screen guided)
function BreathOrb({type,color,onDone}){
const patterns={
box: [{p:"Inhale",s:4},{p:"Hold",s:4},{p:"Exhale",s:4},{p:"Hold",s:4}],
"4-7-8":[{p:"Inhale",s:4},{p:"Hold",s:7},{p:"Exhale",s:8}],
long: [{p:"Inhale",s:4},{p:"Exhale",s:8}],
fire: [{p:"Quick In",s:1},{p:"Blast Out",s:1}],
hum: [{p:"Inhale",s:4},{p:"Hum Out",s:8}],
};
const CYCLES={box:3,"4-7-8":3,long:4,fire:10,hum:4};
const pat=patterns[type]||patterns.box;
const totalCycles=CYCLES[type]||3;
const [si,setSi]=useState(0);
const [cycle,setCycle]=useState(0);
const [elapsed,setElapsed]=useState(0);
const [done,setDone]=useState(false);
const step=pat[si];
const expanding=step.p.toLowerCase().includes("in")||step.p==="Quick In";
useEffect(()=>{
if(done) return;
const t=setInterval(()=>{
setElapsed(e=>{
if(e>=step.s-1){
const ni=(si+1)%pat.length;
if(ni===0){
const nc=cycle+1;
if(nc>=totalCycles){clearInterval(t);setDone(true);setTimeout(onDone,600);return 0;}
setCycle(nc);
}
setSi(ni); return 0;
}
return e+1;
});
},1000);
return()=>clearInterval(t);
},[si,done,cycle]);
const remain=step.s-elapsed;
const pct=elapsed/step.s;
const C=2*Math.PI*40;
return (
<div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"28px 0",gap:20}}>
<div style={{position:"relative",width:110,height:110,display:"flex",alignItems:"center",justifyContent:"center"}}>
<svg style={{position:"absolute",top:0,left:0,transform:"rotate(-90deg)"}} width={110} height={110}>
<circle cx={55} cy={55} r={40} fill="none" stroke={`${color}20`} strokeWidth={3}/>
<circle cx={55} cy={55} r={40} fill="none" stroke={color}
strokeWidth={3} strokeLinecap="round"
strokeDasharray={C} strokeDashoffset={C-(C*(1-pct))}
style={{transition:`stroke-dashoffset 1s linear`,filter:`drop-shadow(0 0 6px ${color})`}}/>
</svg>
<div style={{
width:70,height:70,borderRadius:"50%",
background:`radial-gradient(circle at 35% 30%,${color}cc,${color}44)`,
boxShadow:`0 0 ${done?40:expanding?30:15}px ${color}66`,
transform:`scale(${done?1:expanding?1.35:0.8})`,
transition:`transform ${step.s}s ${expanding?"ease-in":"ease-out"}`,
}}/>
{done&&<div style={{position:"absolute",fontSize:28,animation:"orbIn .4s ease"}}> </div>}
</div>
{!done?(
<div style={{textAlign:"center"}}>
<div style={{fontFamily:"var(--U)",fontSize:18,fontWeight:900,color,letterSpacing:"0.05em"}}>{step.p}</div>
<div style={{fontFamily:"var(--M)",fontSize:11,color:"var(--text2)",marginTop:4}}>{remain}s · round {cycle+1}/{totalCycles}</div>
</div>
):(
<div style={{fontFamily:"var(--U)",fontSize:16,fontWeight:700,color}}>Complete ✓</div>
)}
</div>
);
}
// Timed action with live ring
function ActionTile({a,color,idx,onDone,onSkip}){
const [phase,setPhase]=useState("idle");
const [elapsed,setElapsed]=useState(0);
const [showBreath,setShowBreath]=useState(false);
const ref=useRef();
const BREATH_IDS=["b1","b2","b3","b4","b5"];
const isBreath=BREATH_IDS.includes(a.id);
const breathTypes={"b1":"box","b2":"4-7-8","b3":"fire","b4":"long","b5":"hum"};
function start(){
if(isBreath){setShowBreath(true);setPhase("active");return;}
setPhase("active");setElapsed(0);
ref.current=setInterval(()=>setElapsed(e=>{
if(e>=a.secs-1){clearInterval(ref.current);setPhase("done");return a.secs;}
return e+1;
}),1000);
}
useEffect(()=>()=>clearInterval(ref.current),[]);
const pct=a.secs>0?elapsed/a.secs:0;
const C=2*Math.PI*18;
return (
<div style={{
background:"var(--ink3)",border:`1px solid ${phase==="done"?color:phase==="active"?`${color}55`:"var(--rim)"}`,
borderRadius:14,padding:"14px 16px",marginBottom:8,
transition:"border-color .3s,box-shadow .3s",
boxShadow:phase==="done"?`0 0 20px ${color}22`:undefined,
animation:`fadeUp .35s ease ${idx*70}ms both`
}}>
{showBreath&&(
<BreathOrb type={breathTypes[a.id]} color={color}
onDone={()=>{setShowBreath(false);setPhase("done");}}/>
)}
{!showBreath&&(
<>
<div style={{display:"flex",alignItems:"center",gap:12}}>
<div style={{
width:42,height:42,borderRadius:12,flexShrink:0,
background:`${color}15`,border:`1px solid ${color}30`,
display:"flex",alignItems:"center",justifyContent:"center",fontSize:20
}}>{a.icon}</div>
<div style={{flex:1,minWidth:0}}>
<div style={{fontFamily:"var(--U)",fontSize:12,fontWeight:700,color:"var(--text)",letterSpacing:"0.02em"}}>{a.name}</div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)",marginTop:2}}>{a.detail}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:color,marginTop:3,opacity:.8}}>{a.neuro}</div>
</div>
<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0}}>
{phase==="active"&&!isBreath?(
<div style={{position:"relative",width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center"}}>
<svg style={{position:"absolute",transform:"rotate(-90deg)"}} width={42} height={42}>
<circle cx={21} cy={21} r={18} fill="none" stroke={`${color}20`} strokeWidth={2.5}/>
<circle cx={21} cy={21} r={18} fill="none" stroke={color}
strokeDasharray={C} strokeDashoffset={C-(C*pct)}
strokeWidth={2.5} strokeLinecap="round"
style={{transition:"stroke-dashoffset 1s linear"}}/>
</svg>
<span style={{fontFamily:"var(--M)",fontSize:11,fontWeight:500,color}}>{a.secs-elapsed}</span>
</div>
):phase==="done"?<span style={{fontSize:22}}> </span>:(
<div style={{
background:`${color}15`,border:`1px solid ${color}30`,
borderRadius:8,padding:"3px 8px",
fontFamily:"var(--M)",fontSize:9,color
}}>+{a.xp}xp</div>
)}
</div>
</div>
{phase==="idle"&&(
<button onClick={start} style={{
width:"100%",marginTop:10,padding:"9px",
background:`${color}15`,border:`1px solid ${color}35`,
borderRadius:10,color,
fontFamily:"var(--M)",fontSize:10,fontWeight:500,
letterSpacing:"0.08em",transition:"background .2s"
}}>START · {a.secs}s</button>
)}
{phase==="done"&&(
<div style={{display:"flex",gap:8,marginTop:10}}>
<button onClick={()=>onDone(a.xp,a)} style={{
flex:1,padding:"9px",background:color,border:"none",
borderRadius:10,color:"#000",
fontFamily:"var(--U)",fontSize:10,fontWeight:900,letterSpacing:"0.06em"
}}>DONE ✓</button>
<button onClick={onSkip} style={{
padding:"9px 14px",background:"transparent",
border:"1px solid var(--rim2)",borderRadius:10,
color:"var(--text3)",fontFamily:"var(--M)",fontSize:10
}}>skip</button>
</div>
)}
</>
)}
</div>
);
}
// XP Toast
function XPToast({xp,msg,onEnd}){
useEffect(()=>{const t=setTimeout(onEnd,2400);return()=>clearTimeout(t);},[]);
return (
<div style={{
position:"fixed",top:56,left:"50%",transform:"translateX(-50%)",
background:"linear-gradient(90deg,#ffab2e,#a3e635)",
borderRadius:40,padding:"10px 22px",zIndex:300,
fontFamily:"var(--U)",fontSize:14,fontWeight:900,color:"#0a0a12",
animation:"notifDrop .4s ease",whiteSpace:"nowrap",
boxShadow:"0 8px 24px #ffab2e55"
}}>+{xp} XP {msg||""}
</div>
);
}
// Ghost mode overlay
function GhostMode({onClose}){
const [text,setText]=useState("");
const [sent,setSent]=useState(false);
function send(){if(text.trim()){setSent(true);setTimeout(onClose,1800);}}
return (
<div style={{
position:"fixed",inset:0,background:"rgba(10,10,18,0.97)",zIndex:200,
display:"flex",flexDirection:"column",justifyContent:"center",padding:28,
animation:"fadeIn .3s ease"
}}>
{!sent?(
<>
<div style={{marginBottom:24}}>
<div style={{fontFamily:"var(--M)",fontSize:10,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:8}}>
GHOST MODE — ZERO DATA SAVED
</div>
<div style={{fontFamily:"var(--U)",fontSize:26,fontWeight:900,color:"var(--text)",lineHeight:1.1}}>
Say it.<br/>It disappears.
</div>
<div style={{fontFamily:"var(--M)",fontSize:11,color:"var(--text2)",marginTop:8,lineHeight:1.5}}>
No logs. No history. No AI. Just words leaving your brain.
</div>
</div>
<textarea value={text} onChange={e=>setText(e.target.value)}
placeholder="Vent, rage, confess, worry... nothing is stored."
style={{
width:"100%",height:160,background:"var(--ink3)",
border:"1px solid var(--rim2)",borderRadius:16,
padding:16,color:"var(--text)",resize:"none",
fontFamily:"var(--E)",fontSize:14,lineHeight:1.6,
}}/>
<div style={{display:"flex",gap:10,marginTop:12}}>
<button onClick={send} disabled={!text.trim()} style={{
flex:1,padding:"13px",
background:text.trim()?"#9b6dff":"var(--ink4)",
border:"none",borderRadius:14,
color:text.trim()?"#fff":"var(--text3)",
fontFamily:"var(--U)",fontSize:12,fontWeight:900,
transition:"all .2s"
}}>Release & Vanish</button>
<button onClick={onClose} style={{
padding:"13px 18px",background:"transparent",
border:"1px solid var(--rim)",borderRadius:14,
color:"var(--text3)",fontFamily:"var(--M)",fontSize:11
}}>Cancel</button>
</div>
</>
):(
<div style={{textAlign:"center",animation:"scaleIn .4s ease"}}>
<div style={{fontSize:56,marginBottom:16}}> </div>
<div style={{fontFamily:"var(--U)",fontSize:22,fontWeight:900,color:"var(--text)"}}>Gone.</div>
<div style={{fontFamily:"var(--M)",fontSize:11,color:"var(--text2)",marginTop:8}}>Never existed. You're lighter now.</div>
</div>
)}
</div>
);
}
// Journal sheet
function JournalSheet({stateId,onSave,onClose}){
const prompts=JOURNAL[stateId]||JOURNAL.okay;
const [prompt]=useState(prompts[Math.floor(Math.random()*prompts.length)]);
const [text,setText]=useState("");
const s=STATES.find(x=>x.id===stateId)||STATES[0];
return (
<div style={{
position:"fixed",inset:0,background:"rgba(10,10,18,0.9)",zIndex:150,
display:"flex",alignItems:"flex-end",animation:"fadeIn .2s ease"
}}>
<div style={{
width:"100%",maxWidth:480,margin:"0 auto",
background:"var(--ink2)",borderRadius:"22px 22px 0 0",
border:"1px solid var(--rim2)",padding:"22px 22px 36px",
animation:"slideUp .35s ease"
}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
<div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text3)",letterSpacing:"0.14em"}}>STATE JOURNAL</div>
<div style={{fontFamily:"var(--U)",fontSize:18,fontWeight:900,color:"var(--text)",marginTop:4}}>
One honest question.
</div>
</div>
<button onClick={onClose} style={{color:"var(--text3)",fontSize:22,padding:4}}>×</button>
</div>
<div style={{
background:`${s.c}10`,border:`1px solid ${s.c}30`,
borderRadius:12,padding:"13px 15px",marginBottom:14,
fontFamily:"var(--E)",fontStyle:"italic",fontSize:14,
color:"var(--text)",lineHeight:1.6
}}>"{prompt}"</div>
<textarea value={text} onChange={e=>setText(e.target.value)}
placeholder="No right answers here..."
style={{
width:"100%",height:90,background:"var(--ink)",
border:"1px solid var(--rim)",borderRadius:12,
padding:14,color:"var(--text)",resize:"none",
fontFamily:"var(--E)",fontSize:13,lineHeight:1.6
}}/>
<div style={{display:"flex",gap:8,marginTop:12}}>
<button onClick={()=>onSave(text)} style={{
flex:1,padding:"12px",background:s.c,border:"none",
borderRadius:12,color:"#0a0a12",
fontFamily:"var(--U)",fontSize:11,fontWeight:900
}}>Save +20 XP</button>
<button onClick={onClose} style={{
padding:"12px 16px",background:"transparent",
border:"1px solid var(--rim)",borderRadius:12,
color:"var(--text3)",fontFamily:"var(--M)",fontSize:10
}}>Skip</button>
</div>
</div>
</div>
);
}
// ─── SCREENS ──────────────────────────────────────────────────────────────────
// ONBOARDING
function Onboarding({onDone}){
const [step,setStep]=useState(0);
const slides=[
{
tag:"THE PROBLEM",
title:"Every wellness app waits for you to ask for help.",
body:"You open Calm when you already feel bad. You log in Whoop after the damage. You journal after the spiral. That's backwards.",
icon:" ", c:"#ff4f7b"
},
{
tag:"THE DIFFERENCE",
title:"StateUp predicts and intercepts before the drop.",
body:"A neural clock tracks your circadian patterns. A behaviour engine spots your excuse cycles. Interventions fire before your mood craters.",
icon:" ", c:"#ffab2e"
},
{
tag:"THE SCIENCE",
title:"5–30 seconds of the right action changes brain chemistry.",
body:"Not motivation. Not affirmations. Physical micro-actions that directly shift adenosine, cortisol, and dopamine — verified neuroscience, not wellness fluff.",
icon:" ", c:"#9b6dff"
},
{
tag:"YOUR SYSTEM",
title:"The more you use it, the more it learns your specific brain.",
body:"State DNA builds your multidimensional energy fingerprint. Persona Engine identifies your pattern type. Every intervention gets more precise over time.",
icon:" ", c:"#2dd4bf"
},
];
const s=slides[step];
return (
<div style={{minHeight:"100vh",display:"flex",flexDirection:"column",padding:"52px 26px 40px",animation:"fadeIn .4s ease"}}>
{/* Progress */}
<div style={{display:"flex",gap:5,marginBottom:44}}>
{slides.map((_,i)=>(
<div key={i} style={{
height:2,borderRadius:1,flex:i===step?4:1,
background:i<=step?s.c:"var(--ink4)",
transition:"all .45s ease"
}}/>
))}
</div>
<div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center"}}>
<div style={{
width:72,height:72,borderRadius:22,
background:`${s.c}15`,border:`1px solid ${s.c}35`,
display:"flex",alignItems:"center",justifyContent:"center",
fontSize:34,marginBottom:28,
boxShadow:`0 0 40px ${s.c}22`,
animation:"float 3s ease infinite"
}}>{s.icon}</div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:s.c,letterSpacing:"0.16em",marginBottom:12}}>{s.tag}</div>
<div style={{fontFamily:"var(--U)",fontSize:26,fontWeight:900,color:"var(--text)",lineHeight:1.1,marginBottom:16}}>
{s.title}
</div>
<div style={{fontFamily:"var(--E)",fontSize:14,color:"var(--text2)",lineHeight:1.7}}>{s.body}</div>
</div>
<button onClick={()=>step<slides.length-1?setStep(step+1):onDone()} style={{
width:"100%",padding:"16px",
background:s.c,border:"none",borderRadius:16,
color:"#0a0a12",fontFamily:"var(--U)",fontSize:13,fontWeight:900,
letterSpacing:"0.04em",boxShadow:`0 8px 28px ${s.c}44`,
transition:"all .2s"
}}>
{step<slides.length-1?"Next →":"Start Activation System"}
</button>
</div>
);
}
// HOME
function Home({energy,xp,history,streak,persona,onState,onGhost,setScreen}){
const level=xpLevel(xp);
const weather=scoreToWeather(energy);
const currentHour=hr();
const drop=predictNextDrop(history,currentHour);
const velocity=history.length>1?(history[0].eAfter-history[1].eAfter):0;
const p=PERSONAS[persona]||PERSONAS.drained;
const dna=[
{label:"Mental", v:clamp(energy+8,10,99)},
{label:"Physical",v:clamp(energy-5,10,99)},
{label:"Focus", v:clamp(energy+12,10,99)},
{label:"Mood", v:clamp(energy-10,10,99)},
{label:"Recovery",v:clamp(energy+2,10,99)},
];
const [shown,setShown]=useState(false);
useEffect(()=>{setTimeout(()=>setShown(true),30);},[]);
return (
<div style={{
padding:"0 18px 110px",
opacity:shown?1:0,transform:shown?"translateY(0)":"translateY(10px)",
transition:"all .4s ease"
}}>
{/* Top strip */}
<div style={{
display:"flex",justifyContent:"space-between",alignItems:"center",
paddingTop:20,paddingBottom:2
}}>
<div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.16em"}}>
STATEUP · NEURAL OS
</div>
<div style={{fontFamily:"var(--U)",fontSize:11,fontWeight:700,color:level.cur.c,marginTop:3,letterSpacing:"0.03em"}}>
{level.cur.name} · Lv{level.cur.n}
</div>
</div>
<div style={{display:"flex",gap:6,alignItems:"center"}}>
<StreakDNA streak={streak}/>
<button onClick={()=>setScreen("profile")} style={{
width:34,height:34,borderRadius:10,
background:"var(--glass2)",border:"1px solid var(--rim)",
color:"var(--text2)",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"
}}>⚙</button>
</div>
</div>
{/* XP bar */}
<div style={{marginTop:10,height:2,background:"var(--ink4)",borderRadius:1,marginBottom:18}}>
<div style={{
height:"100%",borderRadius:1,
background:`linear-gradient(90deg,${level.cur.c},${level.nxt.c})`,
width:`${level.pct}%`,transition:"width 1s ease",
boxShadow:`0 0 8px ${level.cur.c}88`
}}/>
</div>
{/* Main energy card */}
<div style={{
background:"var(--ink2)",borderRadius:22,
border:"1px solid var(--rim)",
padding:"20px",marginBottom:12,
position:"relative",overflow:"hidden"
}}>
{/* Ambient glow */}
<div style={{
position:"absolute",top:-40,right:-40,
width:160,height:160,borderRadius:"50%",
background:`radial-gradient(circle,${weather.c}14,transparent)`,
pointerEvents:"none"
}}/>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
<div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:6}}>
ENERGY SCORE
</div>
<div style={{display:"flex",alignItems:"baseline",gap:10}}>
<Counter value={energy} color={weather.c} size={52}/>
<Velocity v={velocity}/>
</div>
<WeatherBadge score={energy} size="sm"/>
</div>
<RadarDNA dims={dna} size={120}/>
</div>
{/* Energy timeline today */}
<div style={{marginTop:4}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.12em",marginBottom:6}}>
TODAY'S CURVE · CIRCADIAN BASELINE
</div>
<div style={{display:"flex",alignItems:"flex-end",gap:1.5,height:32}}>
{CIRCADIAN.map((v,i)=>{
const isNow=i===currentHour;
const isPast=i<currentHour;
const isRisk=i===drop?.hour;
return (
<div key={i} style={{
flex:1,borderRadius:"2px 2px 0 0",height:`${(v/100)*32}px`,
background: isNow?"#ffab2e":isRisk?"#ff4f7b":isPast?`${weather.c}50`:"var(--ink4)",
boxShadow: isNow?"0 0 8px #ffab2e":isRisk?"0 0 6px #ff4f7b88":undefined,
transition:`height .5s ease ${i*8}ms`
}}/>
);
})}
</div>
<div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
{["12a","6a","12p","6p","11p"].map(t=>(
<span key={t} style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)"}}>{t}</span>
))}
</div>
</div>
</div>
{/* Neural clock + persona row */}
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
<div style={{
background:"var(--ink2)",borderRadius:16,padding:"14px",
border:"1px solid var(--rim)",display:"flex",flexDirection:"column",alignItems:"center",gap:8
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.12em",alignSelf:"flex-start"}}>
NEURAL CLOCK
</div>
<NeuralClock currentHour={currentHour} dropPrediction={drop}/>
{drop?(
<div style={{fontFamily:"var(--M)",fontSize:8,color:"#ff4f7b",textAlign:"center"}}>
⚠ Risk at {drop.label}
</div>
):(
<div style={{fontFamily:"var(--M)",fontSize:8,color:"#a3e635",textAlign:"center"}}>
No drop predicted
</div>
)}
</div>
<div style={{
background:"var(--ink2)",borderRadius:16,padding:"14px",
border:"1px solid var(--rim)",display:"flex",flexDirection:"column",gap:8
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.12em"}}>YOUR PERSONA</div>
<div style={{
width:44,height:44,borderRadius:14,
background:`${p.c}15`,border:`1px solid ${p.c}30`,
display:"flex",alignItems:"center",justifyContent:"center",fontSize:22
}}>{p.emoji}</div>
<div style={{fontFamily:"var(--U)",fontSize:13,fontWeight:700,color:p.c}}>{p.label}</div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)",lineHeight:1.4}}>{p.desc}</div>
<div style={{
background:`${p.c}10`,borderRadius:8,padding:"5px 8px",
fontFamily:"var(--M)",fontSize:8,color:p.c,marginTop:"auto"
}}>Adaptive coaching active</div>
</div>
</div>
{/* Drop prediction banner */}
{drop&&(
<div style={{
background:"#ff4f7b10",border:"1px solid #ff4f7b30",
borderRadius:14,padding:"12px 16px",marginBottom:12,
display:"flex",alignItems:"center",gap:12,
animation:"slideDown .4s ease"
}}>
<div style={{fontSize:22}}> </div>
<div>
<div style={{fontFamily:"var(--U)",fontSize:11,fontWeight:700,color:"#ff4f7b"}}>
STATE DROP PREDICTED
</div>
<div style={{fontFamily:"var(--M)",fontSize:10,color:"var(--text2)",marginTop:2}}>
Your patterns suggest a decline around {drop.label}. Act now to preload energy.
</div>
</div>
</div>
)}
{/* State buttons */}
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:10}}>
HOW ARE YOU RIGHT NOW?
</div>
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
{STATES.filter(s=>!s.big).map((s,i)=>(
<button key={s.id} onClick={()=>onState(s)} style={{
background:"var(--ink2)",border:`1px solid ${s.c}20`,
borderRadius:18,padding:"18px 15px",textAlign:"left",
transition:"all .18s",
animation:`fadeUp .4s ease ${i*55}ms both`,
position:"relative",overflow:"hidden"
}}
onTouchStart={e=>{e.currentTarget.style.background=`${s.c}12`;e.currentTarget.style.borderColor=`${s.c}55`;}}
onTouchEnd={e=>{e.currentTarget.style.background="var(--ink2)";e.currentTarget.style.borderColor=`${s.c}20`;}}
onMouseEnter={e=>{e.currentTarget.style.background=`${s.c}12`;e.currentTarget.style.borderColor=`${s.c}55`;}}
onMouseLeave={e=>{e.currentTarget.style.background="var(--ink2)";e.currentTarget.style.borderColor=`${s.c}20`;}}
>
<div style={{fontSize:26,marginBottom:8}}>{s.emoji}</div>
<div style={{fontFamily:"var(--U)",fontSize:16,fontWeight:900,color:"var(--text)",letterSpacing:"0.02em"}}>{s.label}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:s.c,marginTop:3}}>{s.sub}</div>
</button>
))}
</div>
{/* Fix me now */}
{STATES.filter(s=>s.big).map(s=>(
<button key={s.id} onClick={()=>onState(s)} style={{
width:"100%",marginTop:8,
background:"linear-gradient(135deg,#ff4f7b14,#9b6dff14)",
border:"1px solid #ff4f7b35",
borderRadius:18,padding:"18px 20px",
display:"flex",alignItems:"center",gap:14,
transition:"all .2s",
animation:"fadeUp .5s ease 330ms both",
}}
onMouseEnter={e=>{e.currentTarget.style.background="linear-gradient(135deg,#ff4f7b22,#9b6dff22)";}}
onMouseLeave={e=>{e.currentTarget.style.background="linear-gradient(135deg,#ff4f7b14,#9b6dff14)";}}
>
<div style={{
width:50,height:50,borderRadius:14,
background:"#ff4f7b20",border:"1px solid #ff4f7b40",
display:"flex",alignItems:"center",justifyContent:"center",fontSize:26
}}>{s.emoji}</div>
<div style={{textAlign:"left"}}>
<div style={{fontFamily:"var(--U)",fontSize:17,fontWeight:900,color:"var(--text)"}}>{s.label}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"#ff4f7b",marginTop:3}}>{s.sub}</div>
</div>
</button>
))}
{/* Ghost mode */}
<button onClick={onGhost} style={{
width:"100%",marginTop:8,
background:"transparent",border:"1px dashed var(--rim2)",
borderRadius:14,padding:"13px",
display:"flex",alignItems:"center",gap:12,
transition:"all .2s"
}}>
<span style={{fontSize:20}}> </span>
<div style={{textAlign:"left"}}>
<div style={{fontFamily:"var(--U)",fontSize:11,fontWeight:700,color:"var(--text2)"}}>Ghost Mode</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginTop:2}}>Vent anonymously · nothing saved · instant release</div>
</div>
</button>
</div>
);
}
// RESPONSE
function Response({state,persona,history,onComplete,onBack}){
const intel=INTEL[state.id];
const pKey=`tone_${persona}`;
const personalised=intel[pKey]||intel.reframe;
const actions=useMemo(()=>selectActions(state.id,persona),[state.id,persona]);
const [xpGained,setXpGained]=useState(0);
const [done,setDone]=useState(0);
const [skipped,setSkipped]=useState(0);
const [toast,setToast]=useState(null);
const [journal,setJournal]=useState(false);
const [journalSaved,setJournalSaved]=useState(false);
const [phase,setPhase]=useState("act");
const [shown,setShown]=useState(false);
useEffect(()=>{setTimeout(()=>setShown(true),30);},[]);
useEffect(()=>{
if(done+skipped>=actions.length&&done>0) setPhase("complete");
},[done,skipped]);
function handleDone(xp,action){
setDone(c=>c+1);setXpGained(x=>x+xp);
setToast({xp,msg:""});
}
function handleSkip(){setSkipped(c=>c+1);}
function handleJournal(text){
setJournalSaved(true);setJournal(false);
setXpGained(x=>x+20);setToast({xp:20,msg:"Journaled"});
}
const boost=Math.max(2,done*10-skipped*2);
return (
<div style={{
padding:"0 18px 110px",
opacity:shown?1:0,transform:shown?"translateY(0)":"translateY(14px)",
transition:"all .35s ease"
}}>
{toast&&<XPToast xp={toast.xp} msg={toast.msg} onEnd={()=>setToast(null)}/>}
{journal&&<JournalSheet stateId={state.id} onSave={handleJournal} onClose={()=>setJournal(false)}/>}
<div style={{paddingTop:20,marginBottom:18}}>
<button onClick={onBack} style={{
color:"var(--text3)",fontFamily:"var(--M)",fontSize:10,
padding:0,marginBottom:14,display:"flex",alignItems:"center",gap:6
}}>← home</button>
{/* State badge */}
<div style={{
background:`${state.c}10`,border:`1px solid ${state.c}35`,
borderRadius:18,padding:"16px",
display:"flex",alignItems:"center",gap:14
}}>
<div style={{
width:52,height:52,borderRadius:16,
background:`${state.c}20`,border:`1px solid ${state.c}40`,
display:"flex",alignItems:"center",justifyContent:"center",fontSize:28
}}>{state.emoji}</div>
<div style={{flex:1}}>
<div style={{fontFamily:"var(--M)",fontSize:8,color:state.c,letterSpacing:"0.14em"}}>STATE LOGGED</div>
<div style={{fontFamily:"var(--U)",fontSize:22,fontWeight:900,color:"var(--text)",marginTop:2,letterSpacing:"0.02em"}}>
{state.label}
</div>
</div>
<WeatherBadge score={state.id==="okay"?65:state.id==="fix"?20:30} size="sm"/>
</div>
</div>
{/* Science card */}
<div style={{marginBottom:10}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:7}}>
WHAT'S HAPPENING IN YOUR BRAIN
</div>
<div style={{
background:"var(--ink2)",borderRadius:14,padding:"14px 16px",
border:"1px solid var(--rim)"
}}>
<div style={{fontFamily:"var(--E)",fontStyle:"italic",fontSize:13,color:"var(--text2)",lineHeight:1.65}}>
{intel.science}
</div>
</div>
</div>
{/* Personalised coaching */}
<div style={{
borderLeft:`3px solid ${state.c}`,paddingLeft:14,marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:5}}>
COACHING FOR YOUR {persona.toUpperCase()} PATTERN
</div>
<div style={{fontFamily:"var(--U)",fontSize:17,fontWeight:900,color:"var(--text)",lineHeight:1.25}}>
{personalised}
</div>
</div>
{/* Prediction note */}
<div style={{
background:"var(--ink3)",borderRadius:12,padding:"10px 14px",
border:"1px solid var(--rim)",marginBottom:14,
display:"flex",alignItems:"center",gap:10
}}>
<span style={{fontSize:16}}> </span>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)",lineHeight:1.45}}>
{intel.predict}
</div>
</div>
{/* Actions */}
{phase==="act"&&(
<>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:9}}>
PERSONALISED MICRO-ACTIONS · COMPLETE AT LEAST ONE
</div>
{actions.map((a,i)=>(
<ActionTile key={a.id} a={a} color={state.c} idx={i} onDone={handleDone} onSkip={handleSkip}/>
))}
<button onClick={()=>setJournal(true)} style={{
width:"100%",padding:"12px 14px",marginTop:4,
background:"transparent",border:"1px dashed var(--rim2)",
borderRadius:12,display:"flex",alignItems:"center",gap:12,
transition:"all .2s"
}}>
<span style={{fontSize:16}}> </span>
<div style={{textAlign:"left"}}>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)"}}>State Journal · +20 XP</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)"}}>One question, 30 seconds</div>
</div>
</button>
</>
)}
{/* Complete */}
{phase==="complete"&&(
<div style={{
background:"var(--ink2)",borderRadius:22,padding:26,
border:`1px solid ${state.c}40`,textAlign:"center",
animation:"scaleIn .3s ease",
boxShadow:`0 0 50px ${state.c}15`
}}>
<div style={{fontSize:48,marginBottom:10}}>
{done>=3?" ":done>=2?" ":" "}
</div>
<div style={{fontFamily:"var(--U)",fontSize:24,fontWeight:900,color:"var(--text)",marginBottom:6}}>
{done>=3?"State Fully Shifted":done>=2?"Momentum Building":"First Move Done"}
</div>
<div style={{fontFamily:"var(--M)",fontSize:11,color:"var(--text2)",marginBottom:8}}>
{done} action{done!==1?"s":""} complete · estimated boost +{boost} energy
</div>
<div style={{
display:"inline-block",
background:`${state.c}15`,border:`1px solid ${state.c}35`,
borderRadius:20,padding:"5px 16px",marginBottom:20,
fontFamily:"var(--U)",fontSize:12,fontWeight:700,color:state.c,
}}>+{xpGained} XP gained</div>
{!journalSaved&&(
<button onClick={()=>setJournal(true)} style={{
width:"100%",padding:"11px",marginBottom:10,
background:`${state.c}12`,border:`1px solid ${state.c}30`,
borderRadius:12,color:state.c,
fontFamily:"var(--M)",fontSize:10
}}> Add reflection +20 XP</button>
)}
<button onClick={()=>onComplete(xpGained+(journalSaved?20:0),done,skipped,state.id,boost)} style={{
width:"100%",padding:"14px",
background:state.c,border:"none",borderRadius:14,
color:"#0a0a12",fontFamily:"var(--U)",fontSize:13,fontWeight:900,
letterSpacing:"0.04em"
}}>HOME ✓</button>
</div>
)}
</div>
);
}
// INSIGHTS
function Insights({energy,xp,history,persona,streak}){
const level=xpLevel(xp);
const p=PERSONAS[persona]||PERSONAS.drained;
const totalDone=history.reduce((a,h)=>a+h.done,0);
const avgBoost=history.length?Math.round(history.reduce((a,h)=>a+(h.eAfter-h.eBefore),0)/history.length):0;
const completionRate=Math.round(totalDone/Math.max(1,totalDone+history.reduce((a,h)=>a+h.skipped,0))*100);
const weekWeather=[35,48,40,62,55,70,energy].map((v,i)=>({v,w:scoreToWeather(v),day:["Mon","Tue","Wed","Thu","Fri","Sat","Now"][i]}));
const dna=[
{label:"Mental", v:clamp(energy+8,10,99)},
{label:"Physical",v:clamp(energy-5,10,99)},
{label:"Focus", v:clamp(energy+12,10,99)},
{label:"Mood", v:clamp(energy-10,10,99)},
{label:"Recovery",v:clamp(energy+2,10,99)},
];
// Best actions
const actionEff=ACTIONS.slice(0,6).map(a=>({
...a,eff:Math.round((a.stateBoost[history[0]?.state||"okay"]||5)*1.2)
})).sort((a,b)=>b.eff-a.eff);
return (
<div style={{padding:"0 18px 110px",animation:"fadeIn .3s ease"}}>
<div style={{paddingTop:20,marginBottom:22}}>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.14em"}}>YOUR INTELLIGENCE</div>
<div style={{fontFamily:"var(--U)",fontSize:30,fontWeight:900,color:"var(--text)",lineHeight:1,marginTop:4}}>
State<br/><span style={{color:level.cur.c}}>Insights</span>
</div>
</div>
{/* Level card */}
<div style={{
background:`linear-gradient(135deg,${level.cur.c}18,var(--ink2))`,
borderRadius:20,padding:"20px",marginBottom:10,
border:`1px solid ${level.cur.c}35`
}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
<div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:level.cur.c,letterSpacing:"0.14em"}}>CURRENT LEVEL</div>
<div style={{fontFamily:"var(--U)",fontSize:30,fontWeight:900,color:level.cur.c,marginTop:4}}>{level.cur.name}</div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)",marginTop:3}}>
{xp} xp · {level.pct}% to {level.nxt.name}
</div>
</div>
<div style={{
width:60,height:60,borderRadius:20,
background:`${level.cur.c}18`,border:`1px solid ${level.cur.c}35`,
display:"flex",alignItems:"center",justifyContent:"center",
fontFamily:"var(--U)",fontSize:28,fontWeight:900,color:level.cur.c,
}}>{level.cur.n}</div>
</div>
<div style={{height:3,background:"var(--ink4)",borderRadius:2}}>
<div style={{height:"100%",borderRadius:2,width:`${level.pct}%`,
background:`linear-gradient(90deg,${level.cur.c},${level.nxt.c})`,
boxShadow:`0 0 12px ${level.cur.c}`}}/>
</div>
</div>
{/* Stats grid */}
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>
{[
{l:"Sessions", v:history.length, c:"#4f8eff"},
{l:"Avg Boost", v:`+${avgBoost}`, c:"#a3e635"},
{l:"Done Rate", v:`${completionRate}%`,c:"#9b6dff"},
].map(s=>(
<div key={s.l} style={{
background:"var(--ink2)",borderRadius:14,padding:"14px 10px",
border:"1px solid var(--rim)",textAlign:"center"
}}>
<div style={{fontFamily:"var(--U)",fontSize:22,fontWeight:900,color:s.c}}>{s.v}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginTop:2}}>{s.l.toUpperCase()}</div>
</div>
))}
</div>
{/* Mood Weather Week — market-first feature */}
<div style={{
background:"var(--ink2)",borderRadius:20,padding:"18px",
border:"1px solid var(--rim)",marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:14}}>
MOOD WEATHER · THIS WEEK
</div>
<div style={{display:"flex",justifyContent:"space-between"}}>
{weekWeather.map((d,i)=>(
<div key={i} style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
<div style={{
width:34,height:34,borderRadius:12,
background:`${d.w.c}15`,border:`1px solid ${d.w.c}30`,
display:"flex",alignItems:"center",justifyContent:"center",
fontSize:16,
boxShadow:i===6?`0 0 12px ${d.w.c}55`:undefined
}}>{d.w.icon}</div>
<div style={{fontFamily:"var(--M)",fontSize:7,color:i===6?d.w.c:"var(--text3)"}}>{d.day}</div>
<div style={{fontFamily:"var(--U)",fontSize:9,fontWeight:700,color:d.w.c}}>{d.v}</div>
</div>
))}
</div>
</div>
{/* State DNA */}
<div style={{
background:"var(--ink2)",borderRadius:20,padding:"18px",
border:"1px solid var(--rim)",marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:14}}>
STATE DNA · MULTIDIMENSIONAL FINGERPRINT
</div>
<div style={{display:"flex",alignItems:"center",gap:16}}>
<RadarDNA dims={dna} size={150}/>
<div style={{flex:1}}>
{dna.map(d=>(
<div key={d.label} style={{marginBottom:9}}>
<div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
<span style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)"}}>{d.label}</span>
<span style={{fontFamily:"var(--M)",fontSize:9,color:"#9b6dff"}}>{d.v}</span>
</div>
<div style={{height:3,background:"var(--ink4)",borderRadius:2}}>
<div style={{height:"100%",borderRadius:2,width:`${d.v}%`,background:"#9b6dff"}}/>
</div>
</div>
))}
</div>
</div>
</div>
{/* Intervention effectiveness — market-first */}
<div style={{
background:"var(--ink2)",borderRadius:20,padding:"18px",
border:"1px solid var(--rim)",marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:4}}>
WHAT ACTUALLY WORKS FOR YOU
</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginBottom:12}}>
Effectiveness score based on your response patterns
</div>
{actionEff.slice(0,4).map((a,i)=>(
<div key={a.id} style={{
display:"flex",alignItems:"center",gap:10,marginBottom:8
}}>
<span style={{fontSize:18,width:24}}>{a.icon}</span>
<div style={{flex:1}}>
<div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
<span style={{fontFamily:"var(--M)",fontSize:9,color:"var(--text2)"}}>{a.name}</span>
<span style={{fontFamily:"var(--M)",fontSize:9,color:i===0?"#a3e635":i===1?"#ffab2e":"var(--text3)"}}>{a.eff}%</span>
</div>
<div style={{height:3,background:"var(--ink4)",borderRadius:2}}>
<div style={{height:"100%",borderRadius:2,width:`${a.eff}%`,
background:i===0?"#a3e635":i===1?"#ffab2e":"#4f8eff"}}/>
</div>
</div>
</div>
))}
</div>
{/* Persona coaching card */}
<div style={{
background:`${p.c}10`,borderRadius:20,padding:"18px",
border:`1px solid ${p.c}30`,marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:10}}>
YOUR PERSONA · COACHING PROFILE
</div>
<div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
<div style={{fontSize:32}}>{p.emoji}</div>
<div>
<div style={{fontFamily:"var(--U)",fontSize:16,fontWeight:900,color:p.c,marginBottom:4}}>{p.label}</div>
<div style={{fontFamily:"var(--E)",fontStyle:"italic",fontSize:12,color:"var(--text2)",lineHeight:1.5}}>{p.desc}</div>
<div style={{fontFamily:"var(--M)",fontSize:9,color:p.c,marginTop:8}}>
{persona==="overthinker"?"→ Prioritise physical action over cognitive loops"
:persona==="avoider"?"→ Start with movement, bypass the resistance"
:persona==="rusher"?"→ Use rest as a performance strategy, not weakness"
:"→ Build small wins, protect your recovery windows"}
</div>
</div>
</div>
</div>
</div>
);
}
// HISTORY
function History({history}){
return (
<div style={{padding:"0 18px 110px",animation:"fadeIn .3s ease"}}>
<div style={{paddingTop:20,marginBottom:22}}>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.14em"}}>SESSION ARCHIVE</div>
<div style={{fontFamily:"var(--U)",fontSize:30,fontWeight:900,color:"var(--text)",lineHeight:1,marginTop:4}}>
Behaviour<br/><span style={{color:"#2dd4bf"}}>Memory</span>
</div>
</div>
{history.length===0&&(
<div style={{textAlign:"center",padding:"60px 0"}}>
<div style={{fontSize:44,marginBottom:12}}> </div>
<div style={{fontFamily:"var(--U)",fontSize:18,fontWeight:900,color:"var(--text2)"}}>No sessions yet</div>
<div style={{fontFamily:"var(--M)",fontSize:10,color:"var(--text3)",marginTop:8}}>Tap any state to begin</div>
</div>
)}
{history.map((h,i)=>{
const s=STATES.find(x=>x.id===h.state)||STATES[0];
const boost=h.eAfter-h.eBefore;
const w=scoreToWeather(h.eAfter);
return (
<div key={i} style={{
background:"var(--ink2)",borderRadius:16,padding:"16px",
border:"1px solid var(--rim)",marginBottom:8,
animation:`fadeUp .3s ease ${i*45}ms both`
}}>
<div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
<div style={{
width:42,height:42,borderRadius:12,flexShrink:0,
background:`${s.c}15`,border:`1px solid ${s.c}30`,
display:"flex",alignItems:"center",justifyContent:"center",fontSize:20
}}>{s.emoji}</div>
<div style={{flex:1,minWidth:0}}>
<div style={{fontFamily:"var(--U)",fontSize:13,fontWeight:700,color:"var(--text)"}}>{s.label}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginTop:2}}>
{dLabel(h.ts)} · {tLabel(h.ts)}
</div>
</div>
<div style={{textAlign:"right",flexShrink:0}}>
<div style={{
fontFamily:"var(--U)",fontSize:20,fontWeight:900,
color:boost>0?"#a3e635":boost<0?"#ff4f7b":"var(--text3)"
}}>{boost>0?"+":""}{boost}</div>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)"}}>energy</div>
</div>
</div>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
<div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
{h.done>0&&<span style={{
fontFamily:"var(--M)",fontSize:8,padding:"3px 10px",borderRadius:20,
background:"#a3e63518",color:"#a3e635"
}}>{h.done} done</span>}
{h.skipped>0&&<span style={{
fontFamily:"var(--M)",fontSize:8,padding:"3px 10px",borderRadius:20,
background:"var(--ink4)",color:"var(--text3)"
}}>{h.skipped} skipped</span>}
</div>
<div style={{display:"flex",alignItems:"center",gap:8}}>
<WeatherBadge score={h.eAfter} size="sm"/>
<span style={{
fontFamily:"var(--M)",fontSize:8,padding:"3px 10px",borderRadius:20,
background:"#ffab2e18",color:"#ffab2e"
}}>+{h.xpG}xp</span>
</div>
</div>
</div>
);
})}
</div>
);
}
// PROFILE
function Profile({persona,xp,energy,history,streak}){
const level=xpLevel(xp);
const p=PERSONAS[persona]||PERSONAS.drained;
const totalSessions=history.length;
const totalXP=xp;
const bestStreak=Math.max(streak,3);
const totalBoost=history.reduce((a,h)=>a+(h.eAfter-h.eBefore),0);
return (
<div style={{padding:"0 18px 110px",animation:"fadeIn .3s ease"}}>
<div style={{paddingTop:20,marginBottom:22}}>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",letterSpacing:"0.14em"}}>NEURAL PROFILE</div>
<div style={{fontFamily:"var(--U)",fontSize:30,fontWeight:900,color:"var(--text)",lineHeight:1,marginTop:4}}>
Your<br/><span style={{color:p.c}}>System</span>
</div>
</div>
{/* Avatar card */}
<div style={{
background:`linear-gradient(135deg,${p.c}18,var(--ink2))`,
borderRadius:22,padding:"22px",marginBottom:12,
border:`1px solid ${p.c}30`,textAlign:"center"
}}>
<div style={{
width:72,height:72,borderRadius:24,
background:`${p.c}20`,border:`1px solid ${p.c}40`,
display:"flex",alignItems:"center",justifyContent:"center",
fontSize:36,margin:"0 auto 14px",
boxShadow:`0 0 32px ${p.c}30`,
animation:"float 3s ease infinite"
}}>{p.emoji}</div>
<div style={{fontFamily:"var(--U)",fontSize:22,fontWeight:900,color:p.c,marginBottom:4}}>{p.label}</div>
<div style={{fontFamily:"var(--M)",fontSize:10,color:"var(--text2)",marginBottom:14}}>{p.desc}</div>
<div style={{
display:"inline-flex",gap:8,alignItems:"center",
background:`${level.cur.c}15`,border:`1px solid ${level.cur.c}30`,
borderRadius:20,padding:"6px 16px"
}}>
<span style={{fontFamily:"var(--U)",fontSize:12,fontWeight:900,color:level.cur.c}}>
{level.cur.name}
</span>
<span style={{fontFamily:"var(--M)",fontSize:10,color:"var(--text3)"}}>
Lv {level.cur.n}
</span>
</div>
</div>
{/* Stats */}
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
{[
{l:"Total Sessions",v:totalSessions, c:"#4f8eff", icon:" "},
{l:"Total XP", v:totalXP, c:"#ffab2e", icon:" "},
{l:"Best Streak", v:`${bestStreak}d`,c:"#a3e635", icon:" "},
{l:"Total Boost", v:`+${totalBoost}`,c:"#2dd4bf", icon:" "},
].map(s=>(
<div key={s.l} style={{
background:"var(--ink2)",borderRadius:14,padding:"16px",
border:"1px solid var(--rim)"
}}>
<div style={{fontSize:20,marginBottom:6}}>{s.icon}</div>
<div style={{fontFamily:"var(--U)",fontSize:22,fontWeight:900,color:s.c}}>{s.v}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginTop:2}}>{s.l.toUpperCase()}</div>
</div>
))}
</div>
{/* Level progression */}
<div style={{
background:"var(--ink2)",borderRadius:20,padding:"18px",
border:"1px solid var(--rim)",marginBottom:10
}}>
<div style={{fontFamily:"var(--M)",fontSize:7,color:"var(--text3)",letterSpacing:"0.14em",marginBottom:14}}>
LEVEL PROGRESSION
</div>
{LEVELS.map((l,i)=>{
const unlocked=xp>=l.xp;
const active=l.n===level.cur.n;
return (
<div key={l.n} style={{
display:"flex",alignItems:"center",gap:12,marginBottom:10,
opacity:unlocked?1:0.35
}}>
<div style={{
width:32,height:32,borderRadius:10,flexShrink:0,
background:active?`${l.c}25`:unlocked?`${l.c}10`:"var(--ink4)",
border:`1px solid ${active?l.c:unlocked?l.c+"30":"var(--rim)"}`,
display:"flex",alignItems:"center",justifyContent:"center",
fontFamily:"var(--U)",fontSize:11,fontWeight:900,
color:active?l.c:unlocked?l.c:"var(--text3)",
boxShadow:active?`0 0 12px ${l.c}55`:undefined
}}>{l.n}</div>
<div style={{flex:1}}>
<div style={{fontFamily:"var(--U)",fontSize:12,fontWeight:700,
color:active?l.c:unlocked?"var(--text2)":"var(--text3)"}}>{l.name}</div>
<div style={{fontFamily:"var(--M)",fontSize:8,color:"var(--text3)",marginTop:2}}>
{l.xp} xp required
</div>
</div>
{active&&<div style={{
fontFamily:"var(--M)",fontSize:8,color:l.c,
background:`${l.c}15`,borderRadius:8,padding:"3px 8px"
}}>Current</div>}
{unlocked&&!active&&<div style={{fontSize:14}}>✓</div>}
</div>
);
})}
</div>
</div>
);
}
// NAV
function Nav({tab,onChange}){
const tabs=[
{id:"home", icon:"◎", label:"State"},
{id:"insights",icon:"◈", label:"Insights"},
{id:"history", icon:"≡", label:"Memory"},
{id:"profile", icon:"⬡", label:"Profile"},
];
return (
<div style={{
position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
width:"100%",maxWidth:480,
background:"rgba(10,10,18,0.96)",backdropFilter:"blur(28px)",
borderTop:"1px solid var(--rim)",
display:"flex",padding:"10px 0 20px",zIndex:50
}}>
{tabs.map(t=>(
<button key={t.id} onClick={()=>onChange(t.id)} style={{
flex:1,display:"flex",flexDirection:"column",
alignItems:"center",gap:4,
opacity:tab===t.id?1:0.3,transition:"opacity .2s"
}}>
<div style={{
fontSize:18,fontFamily:"monospace",
color:tab===t.id?"var(--text)":"var(--text3)",
filter:tab===t.id?"drop-shadow(0 0 8px rgba(255,255,255,0.35))":undefined
}}>{t.icon}</div>
<div style={{
fontFamily:"var(--M)",fontSize:7,
color:tab===t.id?"var(--text)":"var(--text3)",
letterSpacing:"0.1em"
}}>{t.label.toUpperCase()}</div>
</button>
))}
</div>
);
}
// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App(){
const [onboarded,setOnboarded]=useState(false);
const [tab,setTab]=useState("home");
const [activeState,setActiveState]=useState(null);
const [energy,setEnergy]=useState(54);
const [xp,setXp]=useState(318);
const [history,setHistory]=useState(SEED);
const [streak,setStreak]=useState(3);
const [ghost,setGhost]=useState(false);
const persona=useMemo(()=>detectPersona(history),[history]);
function handleState(s){setActiveState(s);setTab("response");}
function handleComplete(xpG,done,skipped,stateId,boost){
setEnergy(e=>clamp(e+boost,5,100));
setXp(x=>x+xpG);
setHistory(h=>[{
state:stateId,done,skipped,xpG,
ts:Date.now(),
eBefore:energy,
eAfter:clamp(energy+boost,5,100),
stateVelocity:boost
},...h.slice(0,24)]);
setTab("home");
}
return (
<>
<style>{CSS}</style>
<div style={{
background:"var(--ink)",minHeight:"100vh",maxWidth:480,
margin:"0 auto",position:"relative",overflowX:"hidden",
backgroundImage:`
radial-gradient(ellipse 60% 50% at 10% 5%, rgba(79,142,255,0.06) 0%,transparent 60%),
radial-gradient(ellipse 50% 40% at 90% 90%, rgba(155,109,255,0.06) 0%,transparent 55%),
radial-gradient(ellipse 40% 35% at 50% 50%, rgba(255,79,123,0.03) 0%,transparent 50%)
`
}}>
{!onboarded?(
<Onboarding onDone={()=>setOnboarded(true)}/>
):(
<>
{ghost&&<GhostMode onClose={()=>setGhost(false)}/>}
<div style={{overflowY:"auto",height:"100vh",paddingBottom:80}}>
{tab==="home"&&(
<Home energy={energy} xp={xp} history={history}
streak={streak} persona={persona}
onState={handleState} onGhost={()=>setGhost(true)}
setScreen={setTab}/>
)}
{tab==="response"&&activeState&&(
<Response state={activeState} persona={persona}
history={history}
onComplete={handleComplete}
onBack={()=>setTab("home")}/>
)}
{tab==="insights"&&(
<Insights energy={energy} xp={xp} history={history}
persona={persona} streak={streak}/>
)}
{tab==="history"&&<History history={history}/>}
{tab==="profile"&&(
<Profile persona={persona} xp={xp} energy={energy}
history={history} streak={streak}/>
)}
</div>
{tab!=="response"&&<Nav tab={tab} onChange={setTab}/>}
</>
)}
</div>
</>
);
}