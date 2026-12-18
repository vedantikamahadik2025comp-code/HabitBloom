import {db} from "./db";
import {z} from "zod";
import {ApiError} from "./http";
const schema=z.object({date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),title:z.string().trim().min(1).max(100),content:z.string().trim().min(1).max(20000),mood:z.enum(["happy","calm","neutral","tired","sad"]).nullable().optional()});
export async function saveJournal(userId:string,input:unknown,id?:string){
 const data=schema.parse(input);
 if(!id)return db.journalEntry.create({data:{...data,userId}});
 const updated=await db.journalEntry.updateMany({where:{id,userId},data});if(!updated.count)throw new ApiError("Entry not found.",404);return db.journalEntry.findFirstOrThrow({where:{id,userId}});
}
export async function deleteJournal(userId:string,id:string){const result=await db.journalEntry.deleteMany({where:{userId,id}});if(!result.count)throw new ApiError("Entry not found.",404);}
