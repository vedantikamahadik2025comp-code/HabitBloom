export function localDate(zone="UTC",date=new Date()) {
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 const get=(kind:string)=>parts.find(p=>p.type===kind)?.value;
 return `${get("year")}-${get("month")}-${get("day")}`;
}
export function addDays(day:string,amount:number){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10);}
export function weekday(day:string){return new Date(day+"T12:00:00Z").getUTCDay();}
export function weekStart(day:string){return addDays(day,-((weekday(day)+6)%7));}
export function datesBetween(start:string,end:string){const result:string[]=[];for(let d=start;d<=end&&result.length<400;d=addDays(d,1))result.push(d);return result;}
export function monthStart(day:string){return day.slice(0,7)+"-01";}
export function daysInMonth(day:string){const d=new Date(monthStart(day)+"T12:00:00Z");d.setUTCMonth(d.getUTCMonth()+1);d.setUTCDate(0);return datesBetween(monthStart(day),d.toISOString().slice(0,10));}
