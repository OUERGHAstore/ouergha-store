"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    if (!supabase) { setMessage("Supabase is not configured yet. Follow the setup guide."); return; }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else { setSignedIn(true); setMessage("Signed in. Admin data tools are the next setup step."); }
  }

  return <main className="wrap"><nav className="nav"><a className="brand" href="/">OUERGHA</a><a className="pill" href="/">STORE</a></nav><section className="admin-card"><div className="kicker">PRIVATE AREA</div><h2>Admin login</h2><p className="muted">Sign in with the store owner's Supabase Auth account.</p>{signedIn ? <div className="notice">You are signed in. Product and order management will be enabled after the database schema is installed.</div> : <form onSubmit={signIn}><label className="field">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label className="field">Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></label><button className="cta" type="submit">SIGN IN</button></form>}<p className="muted">{message}</p><div className="notice">For security, admin access uses server-managed Supabase authentication. No password is stored in the website source code.</div></section></main>;
}