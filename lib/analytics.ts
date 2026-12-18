import {addDays,datesBetween,weekStart,monthStart,localDate} from "./dates";
import {scheduleAt,type ScheduleVersion} from "./schedule";
import {scheduled} from "./habits";
type Habit={id:string;name:string;active:boolean;schedule:string;weekdays:number[];weeklyTarget:number;createdAt:Date;completions:{date:string}[];scheduleHistory?:ScheduleVersion[]};
export function analytics(records:Habit[],today:string,zone:string){
 function stats(start:string,end:string){
  let target=0,done=0;
  for(const h of records){
   const completions=h.completions.filter(c=>c.date>=start&&c.date<=end);
   const days=datesBetween(start,end), flexible=new Map<string,{available:number;target:number}>();
   const fixed=new Set<string>();
   for(const d of days){
    const rule=scheduleAt(h,d);
    if(!scheduled({...h,...rule},d,zone))continue;
    if(rule.schedule==="WEEKLY"){
     const w=weekStart(d),previous=flexible.get(w)||{available:0,target:rule.weeklyTarget};
     flexible.set(w,{available:previous.available+1,target:rule.weeklyTarget});
    }else fixed.add(d);
   }
   const matched=new Map<string,number>();
   for(const c of completions){const rule=scheduleAt(h,c.date);if(rule.schedule==="WEEKLY"&&flexible.has(weekStart(c.date))){const w=weekStart(c.date);matched.set(w,(matched.get(w)||0)+1);}else fixed.add(c.date);}
   target+=fixed.size;
   for(const [w,item] of flexible)target+=Math.max(Math.min(item.target,item.available),matched.get(w)||0);
   done+=completions.length;
  }
  return {done,target,percent:target?Math.round(done/target*100):0};
 }
 const start=weekStart(today);
 const week=datesBetween(start,addDays(start,6)).map(d=>({date:d,label:new Date(d+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"short",timeZone:"UTC"}),done:records.reduce((sum,h)=>sum+h.completions.filter(c=>c.date===d).length,0)}));
 const month=datesBetween(monthStart(today),today).map(d=>({date:d,label:d.slice(8),done:records.reduce((sum,h)=>sum+h.completions.filter(c=>c.date===d).length,0)}));
 const habitWise=records.map(h=>({name:h.name,done:h.completions.length}));
 const heatmap=datesBetween(addDays(today,-83),today).map(d=>({date:d,count:records.filter(h=>h.completions.some(c=>c.date===d)).length}));
 return {today:stats(today,today),weekly:stats(start,today),monthly:stats(monthStart(today),today),week,month,habitWise,heatmap,total:records.reduce((s,h)=>s+h.completions.length,0),start:localDate(zone,new Date(today+"T12:00:00Z"))};
}
