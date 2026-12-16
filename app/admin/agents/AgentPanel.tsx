"use client";
import { useCallback,useEffect,useRef,useState } from "react";
import { Bot,Check,Copy,Link2,RefreshCw,ShieldCheck } from "lucide-react";
import { agentApi,type AgentConfig,type Connection,type Audit } from "./api";
import ScopePicker from "./ScopePicker";

const button="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50";
const date=(value:string|null)=>value?new Date(value).toLocaleString("id-ID"):"Belum digunakan";
export default function AgentPanel(){
  const [config,setConfig]=useState<AgentConfig|null>(null);const [items,setItems]=useState<Connection[]>([]);
  const [showRevoked,setShowRevoked]=useState(false);
  const [page,setPage]=useState(1);const [total,setTotal]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
  const [connect,setConnect]=useState(false);const [client,setClient]=useState("Claude");const [copyStatus,setCopyStatus]=useState("");
  const urlRef=useRef<HTMLInputElement>(null);
  const load=useCallback(async(signal?:AbortSignal)=>{
    setLoading(true);setError("");
    try{
      const result=await agentApi<{data:AgentConfig}>("/config",{signal});setConfig(result.data);
      if(result.data.enabled){const list=await agentApi<{data:Connection[];pagination:{total:number}}>(`/connections?page=${page}&limit=10&status=${showRevoked?"all":"active"}`,{signal});setTotal(list.pagination.total);
        const lastPage=Math.max(1,Math.ceil(list.pagination.total/10));
        if(page>lastPage){setItems([]);setPage(lastPage);return;}
        setItems(list.data);}
    }catch(e){if(!signal?.aborted)setError(e instanceof Error?e.message:"Gagal memuat koneksi.");}
    finally{if(!signal?.aborted)setLoading(false);}
  },[page,showRevoked]);
  useEffect(()=>{const controller=new AbortController();void load(controller.signal);return()=>controller.abort();},[load]);
  async function copy(){try{await navigator.clipboard.writeText(config!.mcpUrl!);setCopyStatus("URL disalin.");}catch{urlRef.current?.focus();urlRef.current?.select();setCopyStatus("Pilih dan salin URL secara manual.");}}
  return <div className="space-y-6 text-[#F5F5F5]">
    <section className="rounded-2xl border border-white/10 bg-[#181818] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="flex items-center gap-2 text-lg font-bold"><Bot size={22}/> Hubungkan AI Agent</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">Kelola aplikasi lewat Claude, Hermes, atau client MCP lainnya. Setiap koneksi memiliki izin dan akses yang bisa dicabut.</p></div>
        <button type="button" className={`${button} border-[#9B5CFF]/50 bg-[#9B5CFF]/20`} disabled={!config?.enabled}
          aria-expanded={connect} aria-controls="agent-connect-guide" onClick={()=>setConnect(!connect)}><Link2 size={16}/> Connect AI Agent</button></div>
      {config&&!config.enabled&&<p role="status" className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">Integrasi agent belum diaktifkan untuk aplikasi ini. Hubungi pengelola aplikasi untuk mengaktifkannya.</p>}
      {connect&&config?.mcpUrl&&<div id="agent-connect-guide" className="mt-6 space-y-5 border-t border-white/10 pt-5">
        <fieldset><legend className="mb-2 text-sm font-semibold">Pilih client</legend><div className="flex flex-wrap gap-2">
          {["Claude","Hermes","Client MCP lain"].map(name=><label key={name} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-4 text-sm">
            <input name="agent-client" type="radio" value={name} checked={client===name} onChange={()=>setClient(name)} className="accent-[#9B5CFF]"/>{name}</label>)}
        </div></fieldset>
        <div><label htmlFor="agent-mcp-url" className="mb-2 block text-sm font-semibold">URL koneksi MCP</label><div className="flex flex-wrap gap-2">
          <input ref={urlRef} id="agent-mcp-url" name="mcp_url" readOnly value={config.mcpUrl} spellCheck={false}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-white/20 bg-black/30 px-3 text-base focus-visible:outline-2 focus-visible:outline-[#9B5CFF]"/>
          <button type="button" className={button} onClick={()=>void copy()}><Copy size={16}/> Salin URL</button></div><p role="status" className="mt-2 text-sm text-violet-300">{copyStatus}</p></div>
        {client==="Hermes"?<><p className="text-sm text-zinc-300">Jalankan perintah ini di Hermes, lalu ikuti login dan persetujuan akses:</p>
          <pre className="overflow-x-auto rounded-xl bg-black/40 p-4 text-sm"><code>{`hermes mcp add aifcm --url "${config.mcpUrl}" --auth oauth`}</code></pre></>:
          <ol className="list-decimal space-y-2 pl-5 text-sm text-zinc-300"><li>Buka pengaturan connector / remote MCP pada {client==="Claude"?"client Claude yang mendukungnya":"client agent kamu"}.</li>
            <li>Tambahkan koneksi bernama AIFCM dengan URL di atas, lalu pilih autentikasi OAuth.</li><li>Selesaikan login admin dan pilih izin pada halaman persetujuan aplikasi ini.</li></ol>}
        <p className="flex items-start gap-2 text-sm text-zinc-400"><ShieldCheck size={18} className="shrink-0"/>Koneksi muncul di bawah setelah kamu menyetujui akses. Dukungan connector mengikuti versi dan kemampuan client.</p>
        <button type="button" className={button} onClick={()=>void load()}><RefreshCw size={16}/> Periksa koneksi</button>
      </div>}
    </section>
    <section aria-labelledby="agent-connections-title" className="space-y-4"><div className="flex items-center justify-between gap-3"><h2 id="agent-connections-title" className="font-bold">Koneksi saya</h2>
      <button type="button" className={button} disabled={loading} onClick={()=>void load()}><RefreshCw size={16}/> Muat ulang</button></div>
      {config?.enabled&&<label className="inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/5">
        <input type="checkbox" checked={showRevoked} onChange={event=>{setItems([]);setPage(1);setShowRevoked(event.target.checked);}} className="h-5 w-5 accent-[#9B5CFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"/>
        Tampilkan akses dicabut
      </label>}
      {error&&<p role="alert" className="rounded-xl border border-red-400/30 p-4 text-sm text-red-300">{error}</p>}
      {loading?<p role="status" className="text-sm text-zinc-400">Memuat koneksi...</p>:config?.enabled&&items.length===0?<p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-zinc-400">{showRevoked?"Belum ada koneksi. Pilih Connect AI Agent untuk mulai.":"Belum ada koneksi aktif. Pilih Connect AI Agent atau centang Tampilkan akses dicabut untuk melihat koneksi lama."}</p>:null}
      {items.map(item=><ConnectionCard key={item.id} connection={item} onChanged={()=>load()}/>)}
      {config?.enabled&&total>10&&<nav aria-label="Halaman koneksi" className="flex items-center justify-between"><button type="button" className={button} disabled={page===1||loading} onClick={()=>setPage(p=>p-1)}>Sebelumnya</button>
        <span className="text-sm text-zinc-400">{page} / {Math.ceil(total/10)}</span><button type="button" className={button} disabled={page*10>=total||loading} onClick={()=>setPage(p=>p+1)}>Berikutnya</button></nav>}
    </section>
  </div>;
}
function ConnectionCard({connection:c,onChanged}:{connection:Connection;onChanged:()=>Promise<void>}){
  const [editing,setEditing]=useState(false);const [name,setName]=useState(c.name);const [scopes,setScopes]=useState(c.scopes);
  const [confirm,setConfirm]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [audit,setAudit]=useState<Audit[]|null>(null);
  async function save(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setMessage("");if(!scopes.length){setMessage("Pilih minimal satu izin, atau cabut akses koneksi ini.");event.currentTarget.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus();return;}setBusy(true);
    try{await agentApi(`/connections/${c.id}`,{method:"PATCH",body:{name,scopes}});setEditing(false);await onChanged();setMessage("Izin disimpan.");}catch(e){setMessage(e instanceof Error?e.message:"Gagal menyimpan.");}finally{setBusy(false);}}
  async function revoke(){setBusy(true);setMessage("");try{await agentApi(`/connections/${c.id}/revoke`,{method:"POST",body:{}});setConfirm(false);await onChanged();}catch(e){setMessage(e instanceof Error?e.message:"Gagal mencabut akses.");}finally{setBusy(false);}}
  async function history(){setBusy(true);try{const result=await agentApi<{data:Audit[]}>(`/connections/${c.id}/audit`);setAudit(result.data);}catch(e){setMessage(e instanceof Error?e.message:"Gagal memuat riwayat.");}finally{setBusy(false);}}
  return <article className="rounded-2xl border border-white/10 bg-[#181818] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{c.name}</h3>
    <p className="mt-1 text-xs text-zinc-400">Terakhir digunakan: {date(c.last_used_at)}</p></div><span className={`rounded-full px-3 py-1 text-xs ${c.revoked_at?"bg-zinc-700 text-zinc-300":c.activated_at?"bg-emerald-400/10 text-emerald-300":"bg-amber-400/10 text-amber-200"}`}>{c.revoked_at?"Akses dicabut":c.activated_at?"Terhubung":"Menunggu agent"}</span></div>
    {!editing&&<div className="my-4 flex flex-wrap gap-2">{c.scopes.map(s=><span key={s} className="rounded-lg bg-white/5 px-2 py-1 text-xs text-zinc-300">{s}</span>)}</div>}
    {editing&&<form onSubmit={save} aria-label={`Izin ${c.name}`} className="my-4 space-y-4"><div><label htmlFor={`name-${c.id}`} className="mb-2 block text-sm">Nama koneksi</label><input id={`name-${c.id}`} name="name" required maxLength={120} value={name} onChange={e=>setName(e.target.value)} className="min-h-12 w-full rounded-xl border border-white/20 bg-black/30 px-3 text-base"/></div>
      <ScopePicker available={c.scopes} value={scopes} onChange={setScopes} disabled={busy}/><p className="text-xs text-zinc-400">Izin hanya bisa dikurangi. Hubungkan ulang agent untuk menambah izin.</p>
      <div className="flex gap-2"><button type="submit" className={button} disabled={busy}><Check size={16}/> Simpan izin</button><button type="button" className={button} disabled={busy} onClick={()=>setEditing(false)}>Batal</button></div></form>}
    <div className="flex flex-wrap gap-2">{!c.revoked_at&&!editing&&<button type="button" className={button} disabled={busy} onClick={()=>{setName(c.name);setScopes(c.scopes);setEditing(true);}}>Kelola izin</button>}
      {!c.revoked_at&&!confirm&&<button type="button" className={`${button} text-red-300`} disabled={busy} onClick={()=>setConfirm(true)}>Cabut akses</button>}
      <button type="button" className={button} disabled={busy} aria-expanded={audit!==null} onClick={()=>audit?setAudit(null):void history()}>Riwayat aksi</button></div>
    {confirm&&<div className="mt-4 rounded-xl border border-red-400/25 p-4"><p className="mb-3 text-sm">Cabut akses {c.name}? Agent perlu mendapat persetujuan baru untuk terhubung lagi.</p><div className="flex flex-wrap gap-2"><button type="button" className={`${button} text-red-300`} disabled={busy} onClick={()=>void revoke()}>Ya, cabut akses</button><button type="button" className={button} disabled={busy} onClick={()=>setConfirm(false)}>Batal</button></div></div>}
    <p role="status" className="mt-3 text-sm text-amber-200">{message}</p>
    {audit&&<div className="mt-4 border-t border-white/10 pt-4"><h4 className="mb-3 text-sm font-semibold">50 aksi tulis terakhir</h4>{audit.length===0?<p className="text-sm text-zinc-400">Belum ada aksi tulis tercatat.</p>:<ul className="space-y-3">{audit.map((entry,i)=><li key={`${entry.request_id}-${entry.phase}-${i}`} className="text-xs text-zinc-400"><span className="font-medium text-zinc-200">{entry.tool_name}</span> · {entry.phase} · {date(entry.created_at)}<br/>{entry.changed_fields.join(", ")}</li>)}</ul>}</div>}
  </article>;
}
