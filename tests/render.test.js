// Checks rendering paths without browser dependencies. Browser smoke test separately checks real UI interactions.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const Heist=require('../core');
const nodes=new Map();
const make=()=>({innerHTML:'',textContent:'',value:'',hidden:false,classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelector(){return null}});
const doc={querySelector(s){if(!nodes.has(s))nodes.set(s,make());return nodes.get(s)},addEventListener(){},createElement(){return make()}};
const ctx=vm.createContext({Heist,document:doc,window:{addEventListener(){},scrollTo(){}},localStorage:{getItem(){return null},setItem(){}},location:{hash:'',protocol:'file:'},navigator:{},console,setTimeout,clearTimeout,URL,Blob,FormData,confirm:()=>true,Date,Math});
vm.runInContext(fs.readFileSync(require.resolve('../app.js'),'utf8'),ctx);
assert.match(doc.querySelector('#view').innerHTML,/Good to see you/);
for(const p of ['nutrition','training','activities','recovery','analytics','journal','settings','today']){
 vm.runInContext('page='+JSON.stringify(p)+'; render()',ctx);
 assert(doc.querySelector('#view').innerHTML.length>500,p+' rendered');
}
vm.runInContext("state.plan=H.plan({start:'2026-12-21',raceDate:'2027-04-25',base:20,longRun:8,days:4,healthy:true}); page='training'; render()",ctx);
assert.match(doc.querySelector('#view').innerHTML,/Full training cycle/);
vm.runInContext("state.meals.push(H.mealEntry(state.foods[0],170,date,'Lunch'));page='nutrition';render()",ctx);assert.match(doc.querySelector('#view').innerHTML,/170/);
vm.runInContext("quickTab='run';modal('Quick log',quickForm())",ctx);assert.match(doc.querySelector('#modalBody').innerHTML,/Describe your run/);
console.log('All dashboard rendering checks passed.');
