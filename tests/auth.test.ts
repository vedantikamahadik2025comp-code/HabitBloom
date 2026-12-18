import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {registerUser,authenticate,issueSession,sessionUser,revokeSession,createReset,consumeReset} from "../lib/auth";
test("real PostgreSQL account, login, session, password reset and isolation",async()=>{
 const email="hb-test-"+crypto.randomUUID()+"@example.test";
 const password="safe-test-password";
 const user=await registerUser({email,name:"Test Gardener",password,timezone:"Asia/Kolkata"});
 try {
  assert.equal((await authenticate({email,password}))?.id,user.id);
  assert.equal(await authenticate({email,password:"wrong-password"}),null);
  const saved=await db.user.findUniqueOrThrow({where:{id:user.id}});
  assert.notEqual(saved.passwordHash,password);
  const session=await issueSession(user.id);
  assert.equal((await sessionUser(session))?.id,user.id);
  assert.equal(await sessionUser("fake"),null);
  const reset=await createReset(email);assert.ok(reset);
  assert.equal(await consumeReset(reset.raw,"different-password"),true);
  assert.equal(await consumeReset(reset.raw,"other-password"),false);
  assert.equal(await sessionUser(session),null);
  assert.equal((await authenticate({email,password:"different-password"}))?.id,user.id);
  const fresh=await issueSession(user.id);await revokeSession(fresh);assert.equal(await sessionUser(fresh),null);
 }finally{await db.user.delete({where:{id:user.id}});await db.$disconnect();}
});
