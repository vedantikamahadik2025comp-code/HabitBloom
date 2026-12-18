import {db} from "./db";
import {z} from "zod";
const settings=z.object({theme:z.enum(["light","dark"]),timezone:z.string().max(80).refine(zone=>{try{Intl.DateTimeFormat("en-US",{timeZone:zone});return true;}catch{return false;}},"Choose a valid IANA timezone."),notifications:z.boolean(),focusMinutes:z.number().int().min(1).max(120),shortMinutes:z.number().int().min(1).max(120),longMinutes:z.number().int().min(1).max(120)});
export async function updatePreferences(userId:string,input:unknown){const data=settings.parse(input);return db.userPreference.upsert({where:{userId},create:{...data,userId},update:data});}
export async function updateProfile(userId:string,input:unknown){const {name}=z.object({name:z.string().trim().min(2).max(60)}).parse(input);return db.user.update({where:{id:userId},data:{name},select:{name:true,email:true}});}
export async function markNotificationsRead(userId:string){return db.notification.updateMany({where:{userId,readAt:null},data:{readAt:new Date()}});}
