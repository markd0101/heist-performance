/* Pure functions: no network, storage or DOM. Also loaded by the Node tests. */
(function(root,factory){const core=factory();if(typeof module!=='undefined')module.exports=core;else root.Heist=core})(typeof window==='undefined'?globalThis:window,()=>{
const round=(n,d=1)=>Math.round(n*10**d)/10**d;
const dateKey=d=>{const x=d instanceof Date?d:new Date(d+'T12:00:00');return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return dateKey(x)};
const daysBetween=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);
const monday=d=>addDays(d,-((new Date(d+'T12:00:00').getDay()+6)%7));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const nval=x=>x===''||x===null||x===undefined?null:Number.isFinite(Number(x))?Number(x):null;
const nutrients=['kcal','protein','carbs','fat','fiber'];
// Illustrative per-100 g entries, editable in the food library. Branded snacks use approximate serving labels.
const rows=[
['Ground beef 90/10 (raw)',176,20,0,10,0,170,'beef|ground beef|90/10 beef|90/10 ground beef'],
['Ground beef 96/4 (raw)',137,21,0,4,0,170,'96/4 beef|96/4 ground beef'],
['Chicken breast (raw)',120,22.5,0,2.6,0,170,'chicken|chicken breast'],
['Salmon (raw)',208,20,0,13,0,170,'salmon'],
['Ground turkey (raw)',152,20,0,8,0,170,'turkey|ground turkey'],
['Pork tenderloin (raw)',120,22,0,3.5,0,170,'pork|pork tenderloin'],
['Shrimp (raw)',85,20,0,1,0,170,'shrimp'],
['Whole egg',143,12.6,.7,9.5,0,50,'egg|eggs'],
['White rice (cooked)',130,2.7,28.2,.3,.4,240,'rice|white rice|cooked rice'],
['Potato with skin (raw)',77,2,17.5,.1,2.2,300,'potatoes|potato'],
['Sweet potato (raw)',86,1.6,20,.1,3,200,'sweet potato|japanese sweet potato'],
['Broccoli (cooked)',35,2.4,7.2,.4,3.3,150,'broccoli'],
['Spinach (cooked)',23,3,3.8,.3,2.4,90,'spinach'],
['Oats (dry)',389,16.9,66.3,6.9,10.6,40,'oats|oatmeal'],
['Blueberries',57,.7,14.5,.3,2.4,75,'blueberries'],
['Raspberries',52,1.2,12,.7,6.5,100,'raspberries'],
['Banana (peeled)',89,1.1,23,.3,2.6,120,'banana|bananas'],
['Greek yogurt, plain',59,10.2,3.6,.4,0,200,'yogurt|greek yogurt'],
['Oikos Triple Zero (estimate)',60,10,4.7,0,0,150,'oikos|oikos triple zero'],
['Peanut butter',588,25,20,50,6,16,'peanut butter'],
['Sourdough bread',260,9,49,3,3,60,'bread|sourdough'],
['Whole wheat bread',247,13,41,3.4,7,60,'whole wheat bread'],
['Honey',304,.3,82,0,0,21,'honey'],
["That's It fruit bar (estimate)",286,2.9,74,0,10,35,"thats it|that's it|that's it bar|fruit bar"],
['Yoggies (estimate)',400,5,75,15,15,20,'yoggies|yoggies packet'],
['Black beans (cooked)',132,8.9,23.7,.5,8.7,100,'black beans|beans'],
['Lentils (cooked)',116,9,20,.4,7.9,100,'lentils'],
['Olive oil',884,0,0,100,0,14,'olive oil'],
['Chia seeds',486,16.5,42,31,34,15,'chia|chia seeds'],
['Premier Protein pancakes (estimate)',233,16.7,30,4.4,1.1,90,'protein pancakes|premier protein pancakes'],
['Honey Stinger waffle (estimate)',433,3.3,63,20,0,30,'honey stinger|honey stinger waffle'],
['KiZE bar (estimate)',420,20,40,26,6,50,'kize|kize bar']
];
const foods=rows.map((r,i)=>({id:'f'+i,name:r[0],kcal:r[1],protein:r[2],carbs:r[3],fat:r[4],fiber:r[5],serving:r[6],aliases:r[7],source:'Starter estimate; check your label'}));
const normalize=s=>s.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9/' ]/g,'').replace(/\s+/g,' ').trim();
function parseMeal(text,library){const result=[],unknown=[];for(let piece of text.replace(/\band\b/gi,',').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)){piece=piece.replace(/^(ate|had|log|breakfast:|lunch:|dinner:|snack:)\s*/i,'');let m=piece.match(/^(\d+(?:\.\d+)?)\s*(grams?|g|servings?)?\s+(.+)$/i)||piece.match(/^(\d+(?:\.\d+)?)\s*(g)\s*(.+)$/i);let qty=m?Number(m[1]):1, unit=m?.[2]?.toLowerCase(),name=normalize(m?m[3]:piece);let found=library.find(f=>[f.name,...(f.aliases||'').split('|')].map(normalize).includes(name));if(!found||qty<=0||qty>10000){unknown.push(piece);continue}const grams=unit?.startsWith('g')?qty:qty*found.serving;result.push({foodId:found.id,grams:round(grams),name:found.name})}return {result,unknown}}
function nutrition(items){return Object.fromEntries(nutrients.map(k=>{const xs=items.map(x=>x[k]).filter(Number.isFinite);return [k,xs.length?xs.reduce((s,x)=>s+x,0):null]}))}
function mealEntry(food,grams,date,meal){const row={id:id(),date,meal,foodId:food.id,name:food.name,grams:Number(grams)};for(const k of nutrients)row[k]=nval(food[k])===null?null:round(food[k]*grams/100,2);return row}
function parseCSV(text){const input=text.replace(/^\uFEFF/,''),rows=[];let row=[],cell='',q=false;for(let i=0;i<input.length;i++){const c=input[i];if(c==='"'){if(q&&input[i+1]==='"'){cell+='"';i++}else q=!q}else if(!q&&(c===','||c==='\n'||c==='\r')){row.push(cell);cell='';if(c!==','){if(c==='\r'&&input[i+1]==='\n')i++;if(row.some(x=>x.trim()))rows.push(row);row=[]}}else cell+=c}if(cell||row.length){row.push(cell);if(row.some(x=>x.trim()))rows.push(row)}if(q)throw Error('CSV has an unclosed quote.');const headers=rows.shift()||[];const used={};const keys=headers.map(h=>{let k=h.trim().toLowerCase();used[k]=(used[k]||0)+1;return used[k]>1?k+' #'+used[k]:k});return rows.map(r=>Object.fromEntries(keys.map((h,i)=>[h,r[i]?.trim()||''])))}
function duration(v){if(!v)return null;if(v.includes(':')){let parts=v.split(':').map(Number);return parts.length===3?parts[0]*60+parts[1]+parts[2]/60:parts[0]+parts[1]/60}return nval(v)}
function parseDate(value){if(!value)return null;const local=value.match(/^(\d{4})-(\d{2})-(\d{2})/);if(local){const key=local[0];return Number.isFinite(Date.parse(key+'T12:00:00'))?key:null}const d=new Date(value);return Number.isFinite(d.getTime())?dateKey(d):null}
function activityRows(csv,source='auto',unit='mi'){let invalid=0;const activities=[];for(const r of parseCSV(csv)){let pick=(...keys)=>keys.map(k=>r[k]).find(v=>v!==undefined&&v!=='');let date=parseDate(pick('activity date','date','start date','start time'));let rawType=pick('activity type','type','sport')||'Other';let type=/run/i.test(rawType)?'Run':/walk|hike/i.test(rawType)?'Walk':/strength|weight|lift/i.test(rawType)?'Strength':/bike|cycle|ride/i.test(rawType)?'Cycle':'Other';let dist=nval(pick('distance_mi','distance (mi)','distance (miles)','distance','distance (km)','distance_km')?.replace(/,/g,''));let km=pick('distance (km)','distance_km')!==undefined||(!pick('distance_mi','distance (mi)','distance (miles)')&&(source==='strava'||unit==='km'));let miles=dist===null?null:round(km?dist/1.609344:dist,2);let sec=pick('moving time','elapsed time');let minutes=pick('duration_min','duration (min)','duration','time','moving time (min)');let min=minutes?duration(minutes):sec?(sec.includes(':')?duration(sec):Number(sec)/60):null;let hr=nval(pick('average heart rate','avg hr','avg heart rate','heart rate','avg_hr'));if(!date||miles<0||min<0||(type==='Run'&&(!miles||!min))){invalid++;continue}activities.push({id:id(),date,type,miles,minutes:round(min||0,2),hr,source:source==='auto'?'CSV':source,title:pick('activity name','title','name')||rawType,externalId:pick('activity id','id')||'',notes:'',rpe:null})}return {activities,invalid}}
function duplicate(a,b){return (a.externalId&&b.externalId&&a.source===b.source&&a.externalId===b.externalId)||(a.date===b.date&&a.type===b.type&&a.miles!==null&&b.miles!==null&&Math.abs(a.miles-b.miles)<.12&&Math.abs(a.minutes-b.minutes)<3)}
function weekly(activities,end,weeks=8){const start=monday(end);return Array.from({length:weeks},(_,i)=>{const d=addDays(start,-7*(weeks-1-i));const a=activities.filter(x=>x.date>=d&&x.date<=addDays(d,6)&&x.type==='Run');return {date:d,miles:round(a.reduce((t,x)=>t+(x.miles||0),0),1),runs:a.length}})}
function plan({raceDate,start,base,longRun,days,healthy}){base=Number(base);longRun=Number(longRun);days=Number(days);if(!healthy)throw Error('Confirm you are adequately fueled, symptom-free, and ready to train before generating a build.');if(!Number.isFinite(base)||!Number.isFinite(longRun)||base<15||longRun<5||longRun>base||base>100||longRun>25)throw Error('Use a stable recent base of at least 15 miles/week and a recent comfortable long run of at least 5 miles; otherwise build a base with a coach first.');if(![3,4,5].includes(days))throw Error('Choose 3–5 running days.');let startMon=monday(start);const raceWeek=monday(raceDate);const weeks=daysBetween(startMon,raceWeek)/7+1;if(!Number.isFinite(weeks)||weeks<16||weeks>30)throw Error('Select a race 16–30 calendar weeks away. Do not compress the buildup.');let peak=base, long=longRun;const result=[];const runDays=days===3?[1,3,6]:days===4?[0,2,4,6]:[0,1,3,4,6];for(let w=0;w<weeks;w++){let phase='Build',target,lr;const remaining=weeks-1-w;if(remaining===0){phase='Race';target=null;lr=null}else if(remaining===1||remaining===2){phase='Taper';target=round(peak*(remaining===2?.72:.52),1);lr=Math.min(round(long*(remaining===2?.65:.45),1),target*.45)}else if(w===0){phase='Base';target=base;lr=longRun}else if(w%4===3){phase='Cutback';target=round(peak*.78,1);lr=round(Math.min(long*.75,target*.45),1)}else{peak=round(Math.min(peak+Math.min(2,peak*.06),Math.max(base,42)),1);long=round(Math.min(long+.7,18,peak*.45),1);target=peak;lr=long}const weekStart=addDays(startMon,w*7);let workouts=[];if(phase==='Race'){for(let i=0;i<7;i++){const d=addDays(weekStart,i);if(d>raceDate)continue;let race=d===raceDate;workouts.push({id:id(),date:d,type:race?'Marathon':i===1||i===3?'Easy shakeout':'Rest',miles:race?26.2:i===1||i===3?2:0,done:false,notes:race?'Only race if ready, adequately fueled and healthy.':'Keep effort comfortable.'})}}else{lr=round(Math.min(lr,target*.5),1);let other=round((target-lr)/(days-1),1);for(let i=0;i<7;i++){const isRun=runDays.includes(i);workouts.push({id:id(),date:addDays(weekStart,i),type:i===6?'Long easy run':isRun?'Easy run':i===2||i===5?'Rest / mobility':'Optional strength',miles:i===6?lr:isRun?other:0,done:false,notes:i===6?'Conversational effort; practice fueling and hydration.':isRun?'Comfortable effort. Walk breaks welcome.':'Keep strength optional and avoid fatigue before long runs.'})}}result.push({week:w+1,start:weekStart,phase,miles:round(workouts.reduce((s,x)=>s+x.miles,0),1),workouts})}return {raceDate,start:startMon,base,longRun,days,weeks:result,created:dateKey(new Date())}}
function loadSummary(activities,date){const sum=days=>activities.filter(a=>a.date<=date&&a.date>=addDays(date,1-days)&&a.rpe&&a.minutes>0).reduce((s,a)=>s+a.rpe*a.minutes,0);return {acute:round(sum(7),0),chronic:round(sum(28)/4,0)}}
function parseRun(text,date){const t=String(text).toLowerCase();const m=t.match(/(\d+(?:\.\d+)?)\s*(miles?|mi|km|kilometers?)/);const pm=t.match(/(\d{1,2}):(\d{2})\s*(?:\/mi|per mile|pace)/)||t.match(/(?:at|pace)\s*(\d{1,2}):(\d{2})/);const dur=t.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?)\b/);const hr=t.match(/(?:hr|heart rate)\s*(?:of|was|:)?\s*(\d{2,3})/)||t.match(/(\d{2,3})\s*bpm/);const effort=t.match(/(?:rpe|effort)\s*(?:of|:)?\s*(\d{1,2})/);let miles=m?Number(m[1])*(m[2].startsWith('k')?1/1.609344:1):null;let minutes=dur?Number(dur[1]):pm&&miles?(Number(pm[1])+Number(pm[2])/60)*miles:null;if(!miles||!minutes)return null;return {date,type:'Run',title:'Run',miles:round(miles,2),minutes:round(minutes,1),hr:hr?Number(hr[1]):null,rpe:effort?Number(effort[1]):null,notes:text}}
function recoveryAdvice(records,date){const r=records.find(x=>x.date===date);if(!r)return 'Log sleep, energy and soreness to guide your next session.';if(r.symptoms||r.energy==='Low'||r.soreness==='High')return 'Consider rest or easy movement rather than a harder session. Persistent fatigue, pain or illness warrants professional advice.';return 'Use your check-in alongside how you feel. Do not increase training just because a wearable score is good.'}
return {round,dateKey,addDays,daysBetween,monday,id,nval,nutrients,foods,parseMeal,nutrition,mealEntry,parseCSV,activityRows,duplicate,weekly,plan,loadSummary,recoveryAdvice,parseDate,parseRun};
});
