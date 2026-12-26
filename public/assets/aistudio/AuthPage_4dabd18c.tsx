import { FormEvent, useState } from "react";
import { apiRequest, setAccessToken } from "../api/client";
import type { CurrentUser, UserRole } from "../types";
interface Props { mode: "login" | "register"; onBack: () => void; onSuccess: (user: CurrentUser) => void; onSwitch: () => void; }
export default function AuthPage({ mode, onBack, onSuccess, onSwitch }: Props) {
  const [role,setRole] = useState<Exclude<UserRole,"admin">>("business");
  const [fullName,setFullName] = useState(""); const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [organizationName,setOrganizationName] = useState(""); const [organizationType,setOrganizationType] = useState("bakery");
  const [address,setAddress] = useState(""); const [phone,setPhone] = useState(""); const [error,setError] = useState(""); const [success,setSuccess] = useState(""); const [loading,setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setLoading(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const body = mode === "login" ? { email,password } : { fullName,email,password,role,profile:{ name:organizationName,type:organizationType,address,contactPhone:phone } };
      const result = await apiRequest<{data:{user:CurrentUser;accessToken:string}}>(path,{method:"POST",body:JSON.stringify(body)});
      if (mode === "register") { setSuccess("Your registration was submitted. An Admin must activate your account before you can log in."); return; }
      setAccessToken(result.data.accessToken); onSuccess(result.data.user);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); } finally { setLoading(false); }
  }
  return <main className="auth-shell"><button className="brand auth-brand" onClick={onBack}><span className="brand-mark">f</span>foodbridge</button><div className="auth-card"><button className="back-link" onClick={onBack}>← Back to home</button><div className="eyebrow">WELCOME TO FOODBRIDGE</div><h1>{mode === "login" ? "Welcome back." : "Join the community."}</h1><p className="muted">{mode === "login" ? "Log in to continue to your FoodBridge account." : "Create an account to start sharing or receiving food."}</p>
    <form onSubmit={submit} className="auth-form">{mode === "register" && <><label>Your full name<input required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="e.g. Sara Ahmad"/></label><label>I am joining as<select value={role} onChange={e=>{const v=e.target.value as Exclude<UserRole,"admin">;setRole(v);setOrganizationType(v==="business"?"bakery":"NGO");}}><option value="business">A Business</option><option value="receiving_organization">A Receiving Organization</option></select></label><label>{role === "business" ? "Business name" : "Organization name"}<input required value={organizationName} onChange={e=>setOrganizationName(e.target.value)} placeholder="Organization name"/></label><label>{role === "business" ? "Business type" : "Organization type"}<select value={organizationType} onChange={e=>setOrganizationType(e.target.value)}>{(role === "business" ? ["restaurant","bakery","supermarket","other"] : ["NGO","orphanage","elderly_care_home"]).map(item=><option key={item} value={item}>{item.replaceAll("_"," ")}</option>)}</select></label><label>Phone number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number"/></label><label>Address<input required value={address} onChange={e=>setAddress(e.target.value)} placeholder="Organization address"/></label></>}
      <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
      {error && <div className="form-error">{error}</div>}{success && <div className="success-message">{success} <button type="button" onClick={onSwitch}>Go to login</button></div>}<button className="button button-green full-width" disabled={loading || Boolean(success)}>{loading?"Please wait…":mode === "login"?"Log in":"Create account"} <span>→</span></button></form>
      <p className="switch-auth">{mode === "login" ? "New to FoodBridge?" : "Already have an account?"} <button onClick={onSwitch}>{mode === "login" ? "Create an account" : "Log in"}</button></p><p className="small-note">New organization accounts need Admin activation before using donation features.</p></div></main>;
}
