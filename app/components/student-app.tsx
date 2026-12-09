"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { workspaceNavigation } from "../lib/navigation";
import { confirmLeave } from "../lib/unsaved-changes";
import { CalendarWorkspace } from "./calendar-progress";
import { AccountPanel } from "./account-settings";
import { AccountSessionCard } from "./account-session-card";
import { LkpdSummary } from "./lkpd-summary";
import { FriendlyIcon } from "./friendly-icon";
import { BrandLogo } from "./brand-logo";
import { GroupWorkspace } from "./group-workspace";
import { NotificationCenter, SettingsButton } from "./account-settings";
import { ThemeSelect } from "./theme-select";
import { WordwallGradesSummary } from "./wordwall-grades";
import { useSession } from "./session-provider";

export function StudentApp() {
  const { user, classrooms, activeClass, setActiveClass, error, refresh } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const section = pathname === "/siswa/profil" ? "Profil" : ["/siswa/ringkasan", "/siswa/nilai", "/siswa/absen"].includes(pathname) ? "Ringkasan" : "LKPD";
  const navigate = async (href: string) => { if (await confirmLeave()) router.push(href); };
  const classroom = classrooms.find(item => item.id === activeClass);

  return <div className="app-shell student-app student-simple">
    <a href="#main-content" className="skip-link">Langsung ke isi halaman</a>
    <aside className="sidebar">
      <Link href="/siswa" className="brand" onClick={async event => { event.preventDefault(); await navigate("/siswa"); }}><BrandLogo/></Link>
      <div className="sidebar-scroll">
        <div className="workspace"><FriendlyIcon name="classroom" size={34}/><div><strong>{classroom?.name ?? "Kelas belajarmu"}</strong><small>{user?.name}</small></div></div>
        <nav aria-label="Navigasi utama siswa" style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
          {workspaceNavigation.student.map(item => <button type="button" key={item.href} className={section === item.label ? "nav-item active" : "nav-item"} aria-current={section === item.label ? "page" : undefined} onClick={() => navigate(item.href)}><FriendlyIcon name={item.icon} size={28}/><span>{item.label}</span></button>)}
        </nav>
        <p className="student-nav-help">Buka LKPD, ikuti media dan kuisnya, lalu kirim jawabanmu.</p>
      </div>
      <div className="sidebar-footer"><AccountSessionCard beforeLeave={confirmLeave}/></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div className="breadcrumb">Ruang siswa <span>/</span><strong>{section}</strong></div><div className="header-learning-actions"><NotificationCenter beforeLeave={confirmLeave}/><SettingsButton beforeLeave={confirmLeave}/></div></header>
      <main id="main-content" tabIndex={-1}>
        <div className="student-welcome"><div><p className="eyebrow">{classroom?.name ?? "SVIL"}</p><h1>{section === "LKPD" ? "Yuk, kerjakan LKPD!" : section}</h1><p>{section === "LKPD" ? "Satu halaman untuk membaca pertanyaan, melihat media, bermain kuis, dan mengirim jawaban." : "Lihat perkembangan belajar dan kehadiranmu."}</p></div>{classrooms.length > 1 && <ThemeSelect label="Kelas belajarku" value={activeClass ?? ""} onChange={async value => { if (await confirmLeave()) setActiveClass(Number(value)); }} options={classrooms.map(item => ({ value: String(item.id), label: item.name + (item.archived ? " · Arsip" : "") }))}/>}</div>
        <div className="page-content-stack">
          {error && <div className="form-error" role="alert">{error}<button className="text-button" onClick={() => refresh()}>Coba lagi</button></div>}
          {!activeClass && section !== "Profil" ? <section className="panel"><h2>Akunmu belum terhubung ke kelas</h2><p>Daftar kembali dan pilih sekolah serta kelas yang sesuai, atau hubungi admin.</p></section>
            : section === "Profil" ? <AccountPanel/>
              : section === "Ringkasan" ? <StudentSummary initialTab={pathname === "/siswa/nilai" ? "nilai" : pathname === "/siswa/absen" ? "absen" : "ringkasan"}/>
                : user?.canUseSvil === false ? <section className="panel"><h2>LKPD belum diaktifkan untuk akunmu</h2><p>Hubungi guru agar akses pembelajaran SVIL di kelas ini disiapkan.</p></section>
                  : <GroupWorkspace/>}
        </div>
        <footer className="page-footer"><span><strong>svil.</strong> Belajar bersama, tumbuh bersama.</span></footer>
      </main>
    </div>
  </div>;
}

function StudentSummary({ initialTab }: { initialTab: string }) {
  const { user } = useSession();
  const [tab, setTab] = useState(initialTab);
  return <div className="lms-workspace">
    <div className="segmented-tabs" aria-label="Ringkasan belajarku">{[["ringkasan", "Dashboard"], ["nilai", "Nilai"], ["absen", "Absen"]].map(([key, label]) => <button type="button" key={key} className={tab === key ? "selected" : ""} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
    {tab === "nilai" ? <><LkpdSummary showGrades/><WordwallGradesSummary/></>
      : tab === "absen" ? <CalendarWorkspace attendanceOnly/>
        : <><section className="panel"><h2>Halo, {user?.name}!</h2><p>LKPD, nilai, dan kehadiranmu ada di sini.</p><div className="student-shortcuts"><Link className="button primary" href="/siswa">Lanjutkan LKPD</Link><button type="button" className="button secondary" onClick={() => setTab("nilai")}>Lihat nilai</button><button type="button" className="button secondary" onClick={() => setTab("absen")}>Lihat absen</button><Link className="button secondary" href="/siswa/profil">Ubah profil</Link></div></section><LkpdSummary/></>}
  </div>;
}
