"use client";

import { useState } from "react";
import { useSession } from "./session-provider";
import { FriendlyIcon } from "./friendly-icon";
import { LkpdLibrary } from "./lkpd-library";
import { WordwallGames } from "./wordwall-games";

export function ContentWorkspace() {
  const { activeClass } = useSession();
  const [tab, setTab] = useState("lkpd");

  return <div className="content-workspace">
    <section className="content-page-intro"><div><p className="eyebrow">PEMBELAJARAN SVIL</p><h2>LKPD dan kuis interaktif</h2><p>Pertanyaan, gambar, video, dan game belajar dikelola dalam satu ruang.</p></div><FriendlyIcon name="lkpd" size={48}/></section>
    <div className="content-tabs" aria-label="Pembelajaran SVIL">
      <button type="button" className={tab === "lkpd" ? "selected" : ""} aria-pressed={tab === "lkpd"} onClick={() => setTab("lkpd")}><FriendlyIcon name="lkpd" size={27}/><span>LKPD</span></button>
      <button type="button" className={tab === "games" ? "selected" : ""} aria-pressed={tab === "games"} onClick={() => setTab("games")}><FriendlyIcon name="quiz" size={27}/><span>Kuis interaktif</span></button>
    </div>
    {tab === "lkpd" ? <LkpdLibrary/> : activeClass ? <WordwallGames/> : <section className="panel"><h2>Pilih kelas terlebih dahulu</h2><p>Game dan pencatatan nilai ditampilkan untuk kelas aktif.</p></section>}
    <p className="helper">Konten materi dan tugas umum disembunyikan dari alur ini. Video, gambar, dan kuis yang mendukung pembelajaran tetap tersedia di dalam LKPD.</p>
  </div>;
}
