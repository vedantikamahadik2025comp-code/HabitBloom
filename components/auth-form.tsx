"use client";
import { useState,type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "./ui/button";
type Mode="login"|"register"|"forgot"|"reset";
const labels={login:"Welcome back",register:"Plant your first seed",forgot:"Reset your password",reset:"Choose a new password"};
export function AuthForm({mode,token}:{mode:Mode;token?:string}){
 const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);const router=useRouter();
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");const fields=Object.fromEntries(new FormData(e.currentTarget));
 try{const response=await fetch("/api/auth/"+mode,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,token,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone})});const result=await response.json();if(!response.ok)throw Error(result.error);if(mode==="forgot"){setDone(true);return;}router.replace(mode==="reset"?"/login":"/dashboard");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}}
 return <div className="panel w-full max-w-md !p-8">
 <h1 className="text-3xl font-bold mb-2">{labels[mode]}</h1>
 <p className="subtle text-sm mb-6">{mode==="register"?"Your journey starts here.":mode==="login"?"Continue growing your garden.":mode==="forgot"?"Enter the email you use for HabitBloom.":"Your new password must have at least 8 characters."}</p>
 {done?<div className="bg-muted rounded-xl p-4 text-sm" role="status">If your account exists and email delivery is configured, a reset link will be sent. <Link href="/login" className="underline">Back to login</Link></div>:<form className="space-y-4" onSubmit={submit}>
 {mode==="register"&&<label>Name<input className="mt-1.5" name="name" required minLength={2} maxLength={60} autoComplete="name"/></label>}
 {mode!=="reset"&&<label>Email<input className="mt-1.5" type="email" name="email" required autoComplete="email" maxLength={254}/></label>}
 {mode!=="forgot"&&<label>{mode==="reset"?"New password":"Password"}<input className="mt-1.5" type="password" name="password" required minLength={mode==="login"?1:8} maxLength={72} autoComplete={mode==="login"?"current-password":"new-password"}/></label>}
 {mode==="login"&&<Link href="/forgot-password" className="text-sm text-primary font-semibold block text-right">Forgot password?</Link>}
 {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
 <Button className="w-full" disabled={busy||mode==="reset"&&!token}>{busy?"Please wait…":mode==="login"?"Sign in":mode==="register"?"Create my account":mode==="forgot"?"Send reset link":"Update password"}</Button>
 </form>}
 <p className="text-sm subtle text-center mt-6">{mode==="register"?<>Already have an account? <Link className="text-primary font-semibold" href="/login">Sign in</Link></>:mode==="login"?<>New here? <Link className="text-primary font-semibold" href="/register">Create an account</Link></>:<Link className="text-primary font-semibold" href="/login">Return to sign in</Link>}</p>
 </div>;
}
