import { db } from "./db";
import { ApiError } from "./http";
import { lockUser, balance } from "./ledger";
export { WATER_REWARD, XP_REWARD } from "./ledger";
export function growth(completions:number,watered:number){
 const points=completions*10+Math.min(Math.max(watered,0)*2,completions*4);
 const thresholds=[0,10,25,50,85,130];
 let stage=0;for(let i=0;i<thresholds.length;i++)if(points>=thresholds[i])stage=i;
 return {points,stage,percent:Math.min(100,Math.round(points/130*100))};
}
export async function waterPlant(userId:string,habitId:string,date:string){
 return db.$transaction(async tx=>{
  await lockUser(tx,userId);
  const habit=await tx.habit.findFirst({where:{id:habitId,userId,active:true},include:{plant:true,completions:true}});
  if(!habit?.plant)throw new ApiError("Plant not found.",404);
  if(!habit.completions.length)throw new ApiError("Complete this habit once before watering its plant.");
  if(await balance(tx,userId)<1)throw new ApiError("Earn more water drops by completing habits.");
  const uniqueKey=`water:${habitId}:${date}`;
  if(await tx.waterTransaction.findUnique({where:{uniqueKey}}))throw new ApiError("This plant has already been watered today.");
  await tx.waterTransaction.create({data:{userId,habitId,date,source:"water",amount:-1,uniqueKey}});
  return {ok:true};
 });
}
export async function gardenData(userId:string){
 const [habits,water,garden]=await Promise.all([db.habit.findMany({where:{userId},include:{plant:true,completions:true},orderBy:{createdAt:"asc"}}),db.waterTransaction.findMany({where:{userId},orderBy:{createdAt:"desc"}}),db.garden.findUnique({where:{userId}})]);
 const plants=habits.map(h=>{
 const watered=-water.filter(w=>w.habitId===h.id&&["water","refund"].includes(w.source)).reduce((sum,w)=>sum+w.amount,0);
 return {id:h.id,name:h.name,species:h.plant?.species||"Daisy",active:h.active,completions:h.completions.length,watered,...growth(h.completions.length,watered)};
 });
 return {plants,water:water.reduce((sum,w)=>sum+w.amount,0),history:water.slice(0,20).map(w=>({id:w.id,source:w.source,amount:w.amount,date:w.date})),theme:garden?.theme||"meadow",decoration:garden?.decoration||"none",total:plants.reduce((sum,p)=>sum+p.completions,0),points:plants.reduce((sum,p)=>sum+p.points,0)};
}
export async function customizeGarden(userId:string,theme:string,decoration:string){
 const total=await db.habitCompletion.count({where:{habit:{userId}}});
 if(!["meadow","lavender","zen"].includes(theme)||!["none","stones","lantern"].includes(decoration))throw new ApiError("Invalid garden selection.");
 if(theme==="lavender"&&total<3||theme==="zen"&&total<10||decoration==="stones"&&total<5||decoration==="lantern"&&total<15)throw new ApiError("Keep completing habits to unlock this item.");
 return db.garden.upsert({where:{userId},create:{userId,theme,decoration},update:{theme,decoration}});
}
