"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { useSession } from "./session-provider";
import { FriendlyIcon, type IconName } from "./friendly-icon";
import { BrandMark } from "./brand-logo";

type Summary = {
  classrooms: number;
  students: number;
  submittedWorks: number;
  reviewedWorks: number;
  learningModules: number;
  quizzes: number;
  administration: { schools: number; teachers: number; students: number } | null;
};

function Metric({ icon, label, value, color }: { icon: IconName; label: string; value: number | undefined; color: string }) {
  return <article className={"home-metric " + color}><FriendlyIcon name={icon} size={37}/><div><strong>{value ?? "—"}</strong><span>{label}</span></div></article>;
}

export function StaffHome({ onNavigate }: { onNavigate: (label: string) => void }) {
  const { user, activeClass, classrooms } = useSession();
  const admin = user!.role === "admin";
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const classroom = classrooms.find(item => item.id === activeClass);

  useEffect(() => {
    let alive = true;
    const query = !admin && activeClass ? "?classroom_id=" + activeClass : "";
    apiRequest<{ data: Summary }>("/reports/summary" + query)
      .then(result => { if (alive) { setSummary(result.data); setError(""); } })
      .catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : "Ringkasan belum dapat dimuat."); });
    return () => { alive = false; };
  }, [admin, activeClass, reload]);

  const pendingLkpd = summary ? Math.max(0, summary.submittedWorks - summary.reviewedWorks) : undefined;
  return <div className={"staff-home " + (admin ? "admin-home" : "teacher-home")}>
    <section className="staff-welcome"><div><p className="eyebrow">{admin ? "PUSAT PENGELOLAAN SVIL" : "PEMBELAJARAN KELAS"}</p>
      <h2>{admin ? "Ruang belajar siap digunakan." : "Selamat mendampingi, " + user!.name.split(" ")[0] + "."}</h2>
      <p>{admin ? "Sekolah, kelas, dan akun guru disiapkan lewat seeder. Siswa memilih sekolah serta kelas saat mendaftar." : classroom ? classroom.name + " · " + classroom.schoolName + ". Kelola LKPD dan tinjau jawaban siswa dari satu tempat." : "Akun guru belum terhubung ke kelas. Admin dapat menugaskan kelas dari menu Sekolah."}</p>
      <span className="home-scope">{admin ? "Ringkasan seluruh sekolah" : classroom?.academicYear ?? "Menunggu penugasan"} · Data aktual</span>
    </div><div className="welcome-symbol">{admin ? <BrandMark/> : <FriendlyIcon name="teacher" size={88}/>}</div></section>
    {error && <div className="form-error" role="alert">{error}<button className="text-button" onClick={() => setReload(value => value + 1)}>Muat ulang</button></div>}
    {!summary && !error && <p role="status">Memuat ringkasan…</p>}
    {admin ? <>
      <div className="home-metrics"><Metric icon="school" label="Sekolah" value={summary?.administration?.schools} color="mint"/><Metric icon="classroom" label="Kelas" value={summary?.classrooms} color="peach"/><Metric icon="teacher" label="Guru" value={summary?.administration?.teachers} color="blue"/><Metric icon="student" label="Siswa" value={summary?.administration?.students} color="lilac"/></div>
      <div className="home-information-grid"><section className="panel"><div className="section-heading"><div><p className="eyebrow">KETERSEDIAAN</p><h3>Yang sudah siap</h3></div><FriendlyIcon name="check" size={35}/></div><div className="readiness-list">
        {[ ["Sekolah terdaftar", summary?.administration?.schools ?? 0], ["Kelas aktif", summary?.classrooms ?? 0], ["LKPD tersedia", summary?.learningModules ?? 0], ["Guru terdaftar", summary?.administration?.teachers ?? 0] ].map(([label, value]) => <div className="readiness-row" key={String(label)}><span className={Number(value) > 0 ? "readiness-dot ready" : "readiness-dot"}/><span>{label}</span><strong>{summary ? value : "—"}</strong></div>)}
      </div></section><section className="panel home-actions"><p className="eyebrow">AKSES CEPAT</p><h3>Kelola kebutuhan inti</h3><button onClick={() => onNavigate("Sekolah")}><FriendlyIcon name="school" size={34}/><span><strong>Sekolah dan kelas</strong><small>Periksa daftar dan keanggotaan</small></span><FriendlyIcon name="arrow" size={20}/></button><button onClick={() => onNavigate("LKPD")}><FriendlyIcon name="lkpd" size={34}/><span><strong>LKPD dan kuis</strong><small>Atur pertanyaan, video, gambar, dan game</small></span><FriendlyIcon name="arrow" size={20}/></button><button onClick={() => onNavigate("Laporan")}><FriendlyIcon name="chart" size={34}/><span><strong>Laporan pembelajaran</strong><small>Lihat progres dan hasil kelas</small></span><FriendlyIcon name="arrow" size={20}/></button></section></div>
    </> : <>
      <div className="home-metrics"><Metric icon="student" label="Siswa di kelas" value={summary?.students} color="blue"/><Metric icon="lkpd" label="LKPD tersedia" value={summary?.learningModules} color="mint"/><Metric icon="warning" label="Jawaban perlu ditinjau" value={pendingLkpd} color="peach"/><Metric icon="quiz" label="Kuis interaktif" value={summary?.quizzes} color="lilac"/></div>
      <div className="home-information-grid"><section className="panel"><div className="section-heading"><div><p className="eyebrow">TINDAK LANJUT</p><h3>Jawaban LKPD</h3></div><FriendlyIcon name="review" size={36}/></div><button className="readiness-row" onClick={() => onNavigate("Penilaian")}><span className={Number(pendingLkpd) > 0 ? "readiness-dot ready" : "readiness-dot"}/><span>{pendingLkpd ? "Jawaban menunggu tinjauan" : "Periksa jawaban siswa"}</span><strong>{pendingLkpd ?? "—"}</strong><FriendlyIcon name="arrow" size={19}/></button><p className="soft-note">Nilai LKPD dan catatan guru tercatat pada satu alur penilaian.</p></section>
        <section className="panel home-actions"><p className="eyebrow">AKSES CEPAT</p><h3>Langkah pembelajaran</h3><button onClick={() => onNavigate("LKPD")}><FriendlyIcon name="lkpd" size={34}/><span><strong>Kelola LKPD</strong><small>Edit section, pertanyaan, video, dan gambar</small></span><FriendlyIcon name="arrow" size={20}/></button><button onClick={() => onNavigate("Kelas")}><FriendlyIcon name="people" size={34}/><span><strong>Kelola kelompok</strong><small>Pastikan anggota kelas siap mengerjakan</small></span><FriendlyIcon name="arrow" size={20}/></button><button onClick={() => onNavigate("Laporan")}><FriendlyIcon name="chart" size={34}/><span><strong>Laporan kelas</strong><small>Lihat progres dan unduh data</small></span><FriendlyIcon name="arrow" size={20}/></button></section></div>
    </>}
  </div>;
}
