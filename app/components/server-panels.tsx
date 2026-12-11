"use client";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "../lib/password-policy";
import { useState, useEffect, type FormEvent } from "react";
import { apiRequest, loadPages } from "../lib/api";
import { useSession, type LearningNote } from "./session-provider";
import { FriendlyIcon } from "./friendly-icon";
import { phaseNames } from "../lib/learning";
import { ThemeSelect } from "./theme-select";
import { useMembers } from "./lms-shared";
import { PasswordField } from "./password-field";

export function NotesReview() {
  const members=useMembers();
  const { notes, updateNote, activeClass } = useSession();
  const visibleNotes = notes.filter(n => n.classroom_id === activeClass);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const note = visibleNotes.find(n => n.id === selected);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (!note) return; setBusy(true); setMessage("");
    try { const result=await apiRequest<{data:LearningNote}>("/notes/"+note.id+"/review", { method: "PUT", body: JSON.stringify({ feedback }), successMessage:"Pesan guru berhasil disimpan.",notifyError:true }); updateNote(result.data); setMessage("Umpan balik tersimpan dan dapat dibaca siswa."); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : "Belum berhasil menyimpan."); } finally { setBusy(false); }
  };
  return <section className="panel"><div className="section-heading"><h2>Tinjau catatan belajar</h2><FriendlyIcon name="note" size={40}/></div><p>Baca cerita siswa di kelas terpilih. Beri apresiasi dan saran yang membantu; perasaan siswa tidak dinilai benar atau salah.</p>{!visibleNotes.length && <div className="soft-note">Belum ada catatan dari siswa pada kelas ini.</div>}<div className="material-library">{visibleNotes.map(n => <button disabled={busy} className={"library-item "+(selected === n.id ? "selected" : "")} key={n.id} onClick={() => { setSelected(n.id); setFeedback(n.feedback ?? ""); setMessage(""); }}><strong>{members.rows.find(m=>m.id===n.student_id)?.name??"P-"+n.student_id} · Pertemuan {n.topic+1} · {phaseNames[n.phase]}</strong><small>{n.reviewed_at ? "Sudah ditinjau" : "Menunggu tinjauan"}</small></button>)}</div>{note && <form onSubmit={submit} className="review-box"><h3>Catatan siswa</h3><p className="material-body">{note.content}</p><label htmlFor="note-feedback" className="field-label">Apresiasi dan saran</label><textarea id="note-feedback" required disabled={busy} maxLength={3000} rows={4} value={feedback} onChange={e => setFeedback(e.target.value)}/><button className="button primary" disabled={busy}>{busy ? "Menyimpan…" : "Simpan umpan balik"}</button></form>}{message && <p className="notice" role="status">{message}</p>}</section>;
}

type Summary = { classrooms: number; students: number; materials: number; notes: number; reviewedNotes: number; practiceAttempts: number; pendingPracticeReviews: number; groups: number; submittedWorks: number; reviewedWorks: number; actionPlans: number; actionJournals: number; verifiedActions: number; observations: number; learningModules: number; quizzes: number; discussions: number; openDiscussions: number; researchInstrumentsReady: boolean };
export function LiveReport() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => { let active = true; setError(""); apiRequest<{ data: Summary }>("/reports/summary").then(r => { if (active) setSummary(r.data); }).catch(e => { if (active) setError(e.message); }); return () => { active = false; }; }, [reload]);
  const download = async (kind: "notes" | "learning") => {
    setBusy(true); setError("");
    try { const blob = await apiRequest<Blob>("/reports/"+kind+".csv"); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = kind === "notes" ? "svil-catatan-belajar.csv" : "svil-kegiatan-belajar.csv"; a.click(); URL.revokeObjectURL(url); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unduhan belum berhasil."); } finally { setBusy(false); }
  };
  return <section className="panel report-panel"><div className="section-heading"><div><p className="eyebrow">DATA AKTUAL · SELURUH KELAS DALAM AKSES ANDA</p><h2>Ringkasan kegiatan belajar</h2></div><button className="button secondary" onClick={() => setReload(n => n+1)}>Perbarui</button></div>{error && <p className="form-error" role="alert">{error}</p>}{!summary && !error && <p role="status">Memuat ringkasan…</p>}{summary && <div className="report-grid">{[["Kelas", summary.classrooms], ["Siswa terdaftar", summary.students], ["Kelompok", summary.groups], ["Konten unggahan", summary.materials], ["Kuis latihan", summary.quizzes], ["LKPD utama", summary.learningModules], ["Diskusi kelas", summary.discussions], ["Diskusi terbuka", summary.openDiscussions], ["Catatan belajar", summary.notes], ["Catatan ditinjau", summary.reviewedNotes], ["Jawaban latihan", summary.practiceAttempts], ["Latihan perlu tinjauan", summary.pendingPracticeReviews], ["LKPD terkirim", summary.submittedWorks], ["LKPD selesai ditinjau", summary.reviewedWorks], ["Rencana aksi", summary.actionPlans], ["Jurnal pelaksanaan", summary.actionJournals], ["Aksi diverifikasi", summary.verifiedActions], ["Catatan observasi", summary.observations]].map(([label,value]) => <div className="report-tile" key={label}><strong className="report-number">{value}</strong><h3>{label}</h3></div>)}</div>}
    <div className="report-downloads"><button className="button primary" onClick={() => download("learning")} disabled={busy}>{busy ? "Menyiapkan…" : "Unduh kegiatan dan penilaian"}<FriendlyIcon name="arrow" size={20}/></button><button className="button secondary" onClick={() => download("notes")} disabled={busy}>Unduh catatan individu</button></div>
    <p className="helper">CSV kegiatan berisi materi, kuis, diskusi dan tanggapan, LKPD dan riwayatnya, rubrik terpisah, rencana dan jurnal aksi, jawaban latihan, tinjauan guru, serta observasi dan revisinya. Identitas memakai kode P dan K. Tinjau teks bebas sebelum menyerahkan laporan kepada peneliti.</p>
    <div className="soft-note">Ini laporan operasional pembelajaran. Pretest–posttest dan angket menunggu instrumen yang disahkan peneliti. Jumlah aktivitas tidak dipakai sebagai hasil uji efektivitas.</div></section>;
}

type School = { id: number; name: string; code: string };
export function AdminSetup() {
  const { classrooms, refresh } = useSession();
  const [schools, setSchools] = useState<School[]>([]);
  const [kind, setKind] = useState("teacher");
  const [schoolId, setSchoolId] = useState("");
  const [classId, setClassId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [createdTeacher, setCreatedTeacher] = useState<{name:string;username:string;email:string;password:string}|null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { let active = true; loadPages<School>("/schools").then(data => { if (active) setSchools(data); }).catch(e => { if (active) setMessage(e.message); }); return () => { active = false; }; }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage(""); setCreatedTeacher(null);
    try {
      const notification = {successMessage:"Data berhasil disimpan di server.",notifyError:true};
      if (kind === "school") await apiRequest("/schools", { method: "POST", body: JSON.stringify({ name, code }),...notification });
      else if (kind === "class") await apiRequest("/classrooms", { method: "POST", body: JSON.stringify({ name, school_id: Number(schoolId), academic_year: code }),...notification });
      else {
        const normalizedUsername=username.trim().toLowerCase(),normalizedEmail=email.trim().toLowerCase();
        await apiRequest("/users", { method: "POST", body: JSON.stringify({ name, username:normalizedUsername, email:normalizedEmail, password, role: "teacher", school_id: Number(schoolId), classroom_ids: [Number(classId)] }),...notification });
        setCreatedTeacher({name,username:normalizedUsername,email:normalizedEmail,password});
      }
      setPassword(""); setMessage(kind==="teacher"?"Akun guru berhasil dibuat. Data akses sementara ditampilkan di bawah.":"Data berhasil disimpan di server.");
      try {setSchools(await loadPages<School>("/schools")); await refresh();} catch {setMessage("Data sudah tersimpan. Daftar terbaru belum termuat; coba muat ulang halaman.");}
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Belum berhasil menyimpan."); } finally { setBusy(false); }
  };
  return <div className="workshop-layout"><section className="panel"><h2>Penyesuaian data sekolah</h2><p>Data awal sudah disiapkan oleh seeder. Form ini hanya untuk menambah sekolah, kelas, atau akun guru.</p><form className="material-form" onSubmit={submit}><label className="field-label" htmlFor="setup-kind">Yang ingin ditambahkan</label><ThemeSelect id="setup-kind" label="Yang ingin ditambahkan" value={kind} onChange={value => { setKind(value); setName(""); setCode(""); setMessage(""); setCreatedTeacher(null); }} options={[{ value: "teacher", label: "Akun guru" }, { value: "class", label: "Kelas" }, { value: "school", label: "Sekolah" }]}/><label className="field-label" htmlFor="setup-name">{kind === "teacher" ? "Nama lengkap guru" : kind === "class" ? "Nama kelas" : "Nama sekolah"}</label><input id="setup-name" value={name} required maxLength={80} onChange={e => setName(e.target.value)}/>{kind === "teacher" && <><label className="field-label" htmlFor="setup-username">Username guru</label><input id="setup-username" autoCapitalize="none" autoComplete="off" required minLength={3} maxLength={40} value={username} onChange={e => setUsername(e.target.value.toLowerCase())}/><label className="field-label" htmlFor="setup-email">Email guru</label><input id="setup-email" type="email" value={email} required onChange={e => setEmail(e.target.value)}/><PasswordField id="setup-password" label="Kata sandi awal · 6–12 karakter" labelClassName="field-label" fieldClassName="setup-password-field" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH} value={password} required onChange={e => setPassword(e.target.value)}/><p className="helper">Gunakan tombol Lihat sandi untuk memeriksa kata sandi awal sebelum menyimpannya.</p></>}{kind !== "school" && <><label className="field-label" htmlFor="setup-school">Sekolah</label><ThemeSelect id="setup-school" label="Sekolah" value={schoolId} required onChange={value => { setSchoolId(value); setClassId(""); }} placeholder="Pilih sekolah" options={schools.map(item => ({value: String(item.id), label: item.name}))}/></>}{kind === "teacher" && <label className="field-label" htmlFor="setup-class">Kelas penugasan</label>}{kind === "teacher" && <ThemeSelect id="setup-class" label="Kelas penugasan" required value={classId} onChange={setClassId} placeholder="Pilih kelas" options={classrooms.filter(item => item.schoolId === Number(schoolId) && !item.archived).map(item => ({value: String(item.id), label: item.name, description: item.academicYear}))}/>}{kind !== "teacher" && <><label className="field-label" htmlFor="setup-code">{kind === "school" ? "Kode sekolah unik" : "Tahun ajaran"}</label><input id="setup-code" value={code} required onChange={e => setCode(e.target.value)}/></>}<div className="form-actions"><button className="button primary" disabled={busy || (kind !== "school" && !schools.length)}>{busy ? "Menyimpan…" : "Simpan data"}<FriendlyIcon name="check"/></button></div>{message && <p className="notice" role="status">{message}</p>}</form>{createdTeacher&&<div className="teacher-credentials" role="status"><div><h3>Akun guru berhasil dibuat</h3><p>Berikan username, email, dan kata sandi ini langsung kepada guru. Kata sandi hanya tersedia sementara di halaman ini.</p></div><dl><div><dt>Nama lengkap</dt><dd>{createdTeacher.name}</dd></div><div><dt>Username</dt><dd><code>{createdTeacher.username}</code></dd></div><div><dt>Email</dt><dd><code>{createdTeacher.email}</code></dd></div><div><dt>Kata sandi awal</dt><dd><code className="teacher-initial-password">{createdTeacher.password}</code></dd></div></dl><p className="helper">Setelah kartu ditutup atau halaman dimuat ulang, kata sandi tidak bisa dilihat lagi. Jika guru tidak dapat masuk, reset sandinya dari Direktori akun sekolah → Atur profil / reset sandi.</p><button type="button" className="text-button" onClick={()=>setCreatedTeacher(null)}>Tutup data akses</button></div>}</section><aside className="panel school-directory" aria-labelledby="registered-schools-heading">
      <h2 id="registered-schools-heading">Sekolah terdaftar</h2>
      {!schools.length ? <div className="soft-note">Belum ada sekolah. Tambahkan melalui formulir di samping.</div> : (
        <ul className="card-stack" aria-label="Daftar madrasah">
          {schools.map(s => (
            <li className="report-tile" key={s.id}>
                <FriendlyIcon name="school" size={35}/>
              <h3>{s.name}</h3>
              <small>{s.code}</small>
            </li>
          ))}
        </ul>
      )}
      {classrooms.length > 0 && <section className="class-invitations"><h3>Kelas tersedia</h3><ul className="card-stack" aria-label="Kelas aktif"><li>{classrooms.filter(item => !item.archived).map(item => <p key={item.id}><strong>{item.name}</strong> · {item.schoolName} · {item.academicYear}</p>)}</li></ul></section>}
    </aside></div>;
}
