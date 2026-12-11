"use client";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "../lib/password-policy";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BrandLogo } from "./brand-logo";
import { LearningScene } from "./learning-scene";
import { FriendlyIcon } from "./friendly-icon";
import { useSession, type RegistrationFields } from "./session-provider";
import { apiRequest } from "../lib/api";
import { ThemeSelect } from "./theme-select";
import { PasswordField } from "./password-field";

type RegistrationSchool = { id: number; name: string; classrooms: { id: number; name: string; academicYear: string }[] };
type RegistrationOptions = { data: { schools: RegistrationSchool[] } };

export function RegisterScreen() {
  const { register } = useSession();
  const [fields, setFields] = useState<RegistrationFields>({ name: "", username: "", password: "", password_confirmation: "", school_id: "", classroom_id: "" });
  const [schools, setSchools] = useState<RegistrationSchool[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key: keyof RegistrationFields, value: string) => setFields(previous => ({ ...previous, [key]: value }));
  useEffect(() => {
    let alive = true;
    apiRequest<RegistrationOptions>("/auth/registration-options")
      .then(result => { if (alive) setSchools(result.data.schools); })
      .catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : "Daftar sekolah belum dapat dimuat."); })
      .finally(() => { if (alive) setLoadingOptions(false); });
    return () => { alive = false; };
  }, []);
  const selectedSchool = schools.find(school => String(school.id) === fields.school_id);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError("");
    if (fields.password !== fields.password_confirmation) { setError("Kedua kata sandi belum sama. Periksa lagi, ya."); return; }
    setBusy(true);
    try { await register(fields); } catch (cause) { setError(cause instanceof Error ? cause.message : "Pendaftaran belum berhasil."); } finally { setBusy(false); }
  };
  return <main className="login-page register-page"><section className="login-story"><BrandLogo/><h1>Teman baru,<br/>petualangan baru.</h1><p>Pilih sekolah dan kelasmu, lalu mulai belajar lewat LKPD.</p><LearningScene topic={3} step={0}/></section><section className="panel login-panel"><span className="soft-badge">PENDAFTARAN SISWA</span><h2>Yuk, kenalan dulu!</h2><p>Akun guru dan admin sudah disiapkan oleh sekolah.</p><form onSubmit={submit} aria-busy={busy}><fieldset className="register-fields" disabled={busy}>{error && <div className="form-error" role="alert">{error}</div>}
    <label className="field-label" htmlFor="register-name">Nama lengkap</label><input id="register-name" autoComplete="name" required maxLength={120} value={fields.name} onChange={e => update("name",e.target.value)}/>
    <label className="field-label" htmlFor="register-username">Username</label><input id="register-username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={40} pattern="[a-z0-9][a-z0-9._\-]*" value={fields.username} onChange={e => update("username",e.target.value.toLowerCase())}/><p className="helper">Username dipakai untuk masuk; tidak perlu Gmail.</p>
    <label className="field-label" htmlFor="register-school">Sekolah</label><ThemeSelect id="register-school" label="Sekolah" value={fields.school_id} required disabled={loadingOptions||!schools.length} onChange={value => { update("school_id", value); update("classroom_id", ""); }} placeholder={loadingOptions?"Memuat sekolah…":"Pilih sekolah"} options={schools.map(school => ({value:String(school.id),label:school.name}))}/>
    <label className="field-label" htmlFor="register-class">Kelas</label><ThemeSelect id="register-class" label="Kelas" value={fields.classroom_id} required disabled={!selectedSchool?.classrooms.length} onChange={value => update("classroom_id", value)} placeholder={!fields.school_id?"Pilih sekolah dulu":"Pilih kelas"} options={(selectedSchool?.classrooms??[]).map(classroom => ({value:String(classroom.id),label:classroom.name,description:classroom.academicYear}))}/>
    {!loadingOptions&&!schools.length&&<p className="soft-note">Pendaftaran belum tersedia. Hubungi admin untuk menyiapkan sekolah dan kelas.</p>}
    <PasswordField id="register-password" label="Kata sandi · 6–12 karakter" labelClassName="field-label" fieldClassName="register-password-field" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH} value={fields.password} onChange={e => update("password",e.target.value)}/>
    <PasswordField id="register-confirm" label="Ulangi kata sandi" labelClassName="field-label" fieldClassName="register-password-field" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH} value={fields.password_confirmation} onChange={e => update("password_confirmation",e.target.value)}/>
    <p className="helper">Gunakan tombol Lihat sandi untuk memeriksa kata sandi yang kamu ketik. Kata sandi yang sudah tersimpan tidak bisa ditampilkan.</p>
    <button className="button primary full-width" disabled={busy||loadingOptions||!schools.length}>{busy ? "Menyiapkan akun…" : "Daftar dan mulai belajar"}{busy ? <span className="button-spinner" aria-hidden="true"/> : <FriendlyIcon name="arrow" size={23}/>}</button></fieldset></form><p className="auth-alternative">Sudah punya akun? <Link href="/login">Masuk di sini</Link></p></section></main>;
}
