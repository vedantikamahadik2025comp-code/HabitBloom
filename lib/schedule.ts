export type Schedule={active:boolean;schedule:string;weekdays:number[];weeklyTarget:number};
export type ScheduleVersion=Schedule&{effectiveDate:string};
export function scheduleAt<T extends Schedule>(habit:T&{scheduleHistory?:ScheduleVersion[]},date:string):Schedule {
 const versions=habit.scheduleHistory;
 if(!versions?.length)return habit;
 const found=versions.filter(v=>v.effectiveDate<=date).sort((a,b)=>b.effectiveDate.localeCompare(a.effectiveDate))[0];
 return found||{...habit,active:false};
}
