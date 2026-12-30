"use client";
import { useId } from "react";
const labels:Record<string,string>={"products:delete":"Hapus produk permanen","courses:delete":"Hapus course, chapter, dan lesson permanen","gallery:delete":"Hapus gallery permanen","dashboard:read":"Lihat dashboard","products:read":"Lihat produk","products:write":"Tambah / edit produk","products:publish":"Terbitkan / edit produk aktif",
  "courses:read":"Lihat course dan materi","courses:write":"Tambah / edit course dan lesson","courses:publish":"Terbitkan / edit course terbit",
  "gallery:read":"Lihat gallery","gallery:write":"Tambah / edit gallery","gallery:publish":"Terbitkan / edit gallery terbit",
  "uploads:write":"Upload file langsung ke storage (galeri & kelas)"};
export default function ScopePicker({available,value,onChange,disabled=false}:{available:string[];value:string[];onChange:(value:string[])=>void;disabled?:boolean}) {
  const prefix=useId();
  return <fieldset className="space-y-1" disabled={disabled}>
    <legend className="mb-2 text-sm font-semibold">Izin akses</legend>
    {available.map(scope=><label key={scope} htmlFor={`${prefix}-${scope}`} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/5">
      <input id={`${prefix}-${scope}`} name="scopes" type="checkbox" value={scope} checked={value.includes(scope)}
        onChange={event=>onChange(event.target.checked?[...value,scope]:value.filter(s=>s!==scope))}
        className="h-5 w-5 shrink-0 accent-[#9B5CFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"/>
      <span className="text-sm">{labels[scope]??scope}{scope.endsWith(":publish")&&<span className="ml-2 text-xs text-amber-300">Konten publik</span>}</span>
    </label>)}
  </fieldset>;
}
