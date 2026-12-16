"use client";
import { Suspense,useEffect,useRef,useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { agentApi,AgentApiError,type Consent } from "../api";
import ScopePicker from "../ScopePicker";
const button="min-h-12 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50";
function ConsentForm({request}:{request:string|null}){
  const [consent,setConsent]=useState<Consent|null>(null);const [scopes,setScopes]=useState<string[]>([]);
  const [name,setName]=useState("");const [error,setError]=useState("");const [login,setLogin]=useState(false);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [retry,setRetry]=useState(0);
  const errorRef=useRef<HTMLParagraphElement>(null);const validRequest=!!request&&/^[-0-9a-f]{36}$/i.test(request);
  useEffect(()=>{if(error)errorRef.current?.focus();},[error]);
  useEffect(()=>{const controller=new AbortController();
    if(!validRequest)return;
    void agentApi<{data:Consent}>(`/requests/${request}`,{signal:controller.signal}).then(result=>{setConsent(result.data);setName(result.data.clientName);setScopes(result.data.requestedScopes.filter(s=>s.endsWith(":read")));})
      .catch(e=>{if(!controller.signal.aborted){if(e instanceof AgentApiError&&e.status===401)setLogin(true);else setError(e instanceof Error?e.message:"Permintaan tidak tersedia.");}})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();
  },[request,retry,validRequest]);
  async function decide(approved:boolean){setError("");if(approved&&!scopes.length){setError("Pilih minimal satu izin atau tolak permintaan ini.");return;}setBusy(true);
    try{const result=await agentApi<{data:{redirectUrl:string}}>(`/requests/${request}/decision`,{method:"POST",body:{approved,...(approved?{scopes,name}: {})}});window.location.assign(result.data.redirectUrl);}
    catch(e){setError(e instanceof Error?e.message:"Gagal memproses persetujuan.");setBusy(false);}}
  return <main className="min-h-dvh bg-[#101010] px-4 py-12 text-zinc-100"><section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#181818] p-6 sm:p-8">
    <p className="text-xs font-bold uppercase tracking-widest text-violet-300">AIFCM · AI Agents</p><h1 className="mt-3 text-2xl font-bold">Izinkan koneksi agent?</h1>
    {validRequest&&loading&&<p role="status" className="mt-6 text-sm text-zinc-400">Memeriksa permintaan...</p>}
    {login&&<div className="mt-6 space-y-4"><p className="text-sm text-zinc-300">Login sebagai admin terlebih dahulu. Setelah login di tab baru, kembali ke halaman ini untuk melanjutkan.</p>
      <a href="/login" target="_blank" rel="noopener noreferrer" className={`${button} inline-flex`}>Login admin di tab baru</a><button type="button" className={`${button} ml-2`} onClick={()=>{setLogin(false);setLoading(true);setError("");setRetry(v=>v+1);}}>Saya sudah login</button></div>}
    {!loading&&!login&&consent&&<form className="mt-6 space-y-5" onSubmit={event=>{event.preventDefault();void decide(true);}} aria-label="Persetujuan akses agent">
      <div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="font-semibold">{consent.clientName}</p><p className="mt-1 break-all text-sm text-zinc-400">Tujuan callback: {consent.redirectHost}</p>
        <p className="mt-3 text-sm text-amber-200">Nama client diberikan oleh client sendiri dan belum diverifikasi. Lanjutkan hanya jika kamu memulai koneksi ini dan mengenali tujuan callback.</p></div>
      <div><label htmlFor="connection-name" className="mb-2 block text-sm font-semibold">Nama koneksi</label><input id="connection-name" name="name" required maxLength={120} value={name} onChange={e=>setName(e.target.value)}
        className="min-h-12 w-full rounded-xl border border-white/20 bg-black/30 px-3 text-base focus-visible:outline-2 focus-visible:outline-violet-300"/></div>
      <ScopePicker available={consent.requestedScopes} value={scopes} onChange={setScopes} disabled={busy}/>
      <p className="text-sm text-zinc-400">Kamu bisa mengurangi izin atau mencabut akses kapan saja dari menu AI Agents. Agent tidak menerima password akunmu.</p>
      <div className="flex flex-wrap gap-3"><button type="submit" disabled={busy} className={`${button} border-violet-400/50 bg-violet-500/20`}>{busy?"Memproses...":"Izinkan akses"}</button>
        <button type="button" disabled={busy} className={button} onClick={()=>void decide(false)}>Tolak</button></div>
    </form>}
    {(error||!validRequest)&&<p ref={errorRef} tabIndex={-1} role="alert" className="mt-5 rounded-xl border border-red-400/30 p-4 text-sm text-red-300">{error||"Permintaan koneksi tidak valid. Mulai ulang dari agent."}</p>}
    <Link href="/admin?tab=agents" className="mt-6 inline-block py-3 text-sm text-violet-300 underline underline-offset-4">Kembali ke AI Agents</Link>
  </section></main>;
}
function ConsentContent(){const request=useSearchParams().get("request");return <ConsentForm key={request??"missing"} request={request}/>;}
export default function AgentAuthorizePage(){return <Suspense fallback={<main className="min-h-dvh bg-[#101010] p-8 text-white">Memuat permintaan koneksi...</main>}><ConsentContent/></Suspense>;}
