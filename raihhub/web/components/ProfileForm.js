"use client";

import { useActionState, useState } from "react";
import { saveProfile } from "@/app/actions/profile";
import {
  CATEGORY_LABELS,
  COMPENSATION_LABELS,
  EXPERIENCE_KINDS,
  GOAL_OPTIONS,
  INTEREST_OPTIONS,
  LEVELS,
  SCOPE_LABELS,
  SKILL_LEVELS,
  WORK_SYSTEM_LABELS,
} from "@/lib/constants.mjs";
import SubmitButton from "./SubmitButton";
import { FileIcon, PlusIcon, XIcon } from "./Icons";

const STEPS = [
  { key: "intro", title: "Kenalan dulu" },
  { key: "basic", title: "Profil akademik" },
  { key: "interests", title: "Minat & tujuan" },
  { key: "skills", title: "Keahlian & pengalaman" },
  { key: "preferences", title: "Preferensi" },
];

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

function emptyProfile(initial = {}) {
  return {
    full_name: initial.full_name || "",
    university: initial.university || "",
    faculty: initial.faculty || "",
    major: initial.major || "",
    level: initial.level || "S1",
    semester: initial.semester ? String(initial.semester) : "",
    entry_year: initial.entry_year ? String(initial.entry_year) : "",
    interests: initial.interests || [],
    goals: initial.goals || [],
    preferred_categories: initial.preferred_categories || [],
    skills: initial.skills || [],
    experiences: initial.experiences || [],
    pref_locations: initial.pref_locations || [],
    pref_work_systems: initial.pref_work_systems || [],
    pref_compensation: initial.pref_compensation || [],
    pref_scope: initial.pref_scope || [],
  };
}

function Field({ label, hint, children, required = false }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </span>
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

function Chips({ legend, options, value, onChange, hint }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(o.value)}
              className={`h-8 rounded-full border px-3 text-sm transition-colors ${
                on ? "border-accent bg-accent-soft font-semibold text-accent" : "border-line-strong hover:border-accent"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </fieldset>
  );
}

function SkillsEditor({ skills, onChange }) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("pemula");
  const add = () => {
    const n = name.trim().toLowerCase();
    if (!n || skills.some((s) => s.name === n)) return;
    onChange([...skills, { name: n, level }]);
    setName("");
  };
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">Keahlian</legend>
      <div className="grid grid-cols-[minmax(0,1fr)_8rem_auto] gap-2">
        <input
          className="field"
          value={name}
          placeholder="mis. python, desain grafis, public speaking"
          aria-label="Nama keahlian"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <select className="field" value={level} aria-label="Tingkat penguasaan" onChange={(e) => setLevel(e.target.value)}>
          {toOptions(SKILL_LEVELS).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={add}
          className="inline-flex h-10 items-center gap-1 rounded-inner border border-line-strong px-3 text-sm hover:border-accent hover:text-accent"
        >
          <PlusIcon width={16} height={16} /> Tambah
        </button>
      </div>
      {skills.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <li key={s.name} className="flex h-8 items-center gap-1.5 rounded-full border border-line pl-3 pr-1 text-sm">
              {s.name} <span className="text-xs text-muted">· {SKILL_LEVELS[s.level]}</span>
              <button
                type="button"
                aria-label={`Hapus ${s.name}`}
                onClick={() => onChange(skills.filter((x) => x.name !== s.name))}
                className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-surface hover:text-err"
              >
                <XIcon width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted">Boleh dikosongkan dulu. Keahlian dari CV juga ikut dipakai.</p>
      )}
    </fieldset>
  );
}

function ExperienceEditor({ experiences, onChange }) {
  const [draft, setDraft] = useState({ kind: "organisasi", title: "", description: "" });
  const add = () => {
    if (!draft.title.trim()) return;
    onChange([...experiences, { ...draft, title: draft.title.trim(), description: draft.description.trim() }]);
    setDraft({ kind: draft.kind, title: "", description: "" });
  };
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">Pengalaman (opsional)</legend>
      <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <select
          className="field"
          aria-label="Jenis pengalaman"
          value={draft.kind}
          onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
        >
          {toOptions(EXPERIENCE_KINDS).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          className="field"
          aria-label="Nama pengalaman"
          placeholder="mis. Staf Divisi Acara BEM, Aplikasi kasir web"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
      </div>
      <textarea
        className="field min-h-20"
        aria-label="Deskripsi singkat"
        placeholder="Deskripsi singkat (opsional)"
        value={draft.description}
        onChange={(e) => setDraft({ ...draft, description: e.target.value })}
      />
      <div>
        <button
          type="button"
          onClick={add}
          className="inline-flex h-9 items-center gap-1 rounded-inner border border-line-strong px-3 text-sm hover:border-accent hover:text-accent"
        >
          <PlusIcon width={16} height={16} /> Tambah pengalaman
        </button>
      </div>
      {experiences.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {experiences.map((e, i) => (
            <li key={`${e.title}-${i}`} className="flex items-start gap-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {e.title} <span className="text-xs font-normal text-muted">· {EXPERIENCE_KINDS[e.kind]}</span>
                </p>
                {e.description && <p className="text-muted">{e.description}</p>}
              </div>
              <button
                type="button"
                aria-label={`Hapus ${e.title}`}
                onClick={() => onChange(experiences.filter((_, j) => j !== i))}
                className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-surface hover:text-err"
              >
                <XIcon width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}

function CvInput({ hasCv }) {
  const [fileName, setFileName] = useState("");
  return (
    <div className="grid gap-1.5 text-sm font-medium">
      <span>CV (PDF, opsional, maks 5 MB)</span>
      <label className="flex cursor-pointer items-center gap-3 rounded-inner border border-dashed border-line-strong px-4 py-3 font-normal hover:border-accent">
        <FileIcon className="text-muted" />
        <span className="min-w-0 flex-1 truncate">
          {fileName || (hasCv ? "CV sudah diunggah. Pilih file baru untuk mengganti." : "Pilih file CV")}
        </span>
        <input
          type="file"
          name="cv"
          accept="application/pdf"
          className="sr-only"
          onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
        />
      </label>
      <span className="text-xs font-normal text-muted">
        CV dibaca AI untuk mengambil keahlian dan ringkasan pengalaman. Data kontak tidak disimpan.
      </span>
    </div>
  );
}

function basicMissing(p) {
  const missing = [];
  if (!p.full_name.trim()) missing.push("nama");
  if (!p.major.trim()) missing.push("program studi");
  const s = Number(p.semester);
  if (!Number.isInteger(s) || s < 1 || s > 14) missing.push("semester");
  return missing;
}

export default function ProfileForm({ initial, mode = "onboarding", hasCv = false }) {
  const [profile, setProfile] = useState(() => emptyProfile(initial));
  const [step, setStep] = useState(mode === "edit" ? -1 : 0);
  const [stepError, setStepError] = useState("");
  const [state, action] = useActionState(saveProfile, {});
  const set = (key) => (value) => setProfile((p) => ({ ...p, [key]: value }));
  const onInput = (key) => (e) => set(key)(e.target.value);

  const isEdit = mode === "edit";
  const visible = (key) => isEdit || STEPS[step]?.key === key;
  const isLast = step === STEPS.length - 1;

  const next = () => {
    if (STEPS[step].key === "basic") {
      const missing = basicMissing(profile);
      if (missing.length) {
        setStepError(`Lengkapi: ${missing.join(", ")}.`);
        return;
      }
    }
    setStepError("");
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const sectionClass = isEdit ? "grid gap-4 border-t border-line py-6" : "grid gap-4";

  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="profile" value={JSON.stringify(profile)} />
      <input type="hidden" name="mode" value={mode} />

      {!isEdit && (
        <ol className="grid grid-cols-5 gap-1" aria-label="Langkah onboarding">
          {STEPS.map((s, i) => (
            <li key={s.key} aria-current={i === step ? "step" : undefined}>
              <span className={`block h-1 rounded-full ${i <= step ? "bg-accent" : "bg-line"}`} />
              <span className={`mt-1 hidden text-xs sm:block ${i === step ? "font-semibold text-ink" : "text-muted"}`}>
                {s.title}
              </span>
            </li>
          ))}
        </ol>
      )}

      <section hidden={!(!isEdit && step === 0)} className="grid gap-3">
        <h2 className="text-xl font-semibold">Profil singkat, rekomendasi langsung muncul</h2>
        <p className="max-w-[60ch] text-muted">
          RaihHub memakai prodi, semester, minat, keahlian, dan pengalaman untuk mengurutkan beasiswa, magang, dan
          kompetisi. Data yang belum kamu isi tidak dihitung nol, jadi mahasiswa baru tetap mendapat urutan yang adil.
        </p>
        <p className="max-w-[60ch] text-sm text-muted">
          Skor hanya menentukan urutan. Kamu tetap bisa membuka semua peluang di mode Semua Peluang, dan profil bisa
          diubah kapan saja.
        </p>
      </section>

      <section hidden={!visible("basic")} className={sectionClass}>
        <h2 className="text-lg font-semibold">Profil akademik</h2>
        <Field label="Nama lengkap" required>
          <input className="field" value={profile.full_name} onChange={onInput("full_name")} autoComplete="name" required/>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Universitas" required>
            <input className="field" value={profile.university} onChange={onInput("university")} required />
          </Field>
          <Field label="Fakultas" required>
            <input className="field" value={profile.faculty} onChange={onInput("faculty")} required />
          </Field>
        </div>
        <Field label="Program studi" required>
          <input className="field" value={profile.major} onChange={onInput("major")} placeholder="mis. Teknik Informatika" required />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Jenjang" required>
            <select className="field" value={profile.level} onChange={onInput("level")} required>
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
          <Field label="Semester" required>
            <input className="field" type="number" min={1} max={14} value={profile.semester} onChange={onInput("semester")} required/>
          </Field>
          <Field label="Tahun masuk" required>
            <input className="field" type="number" min={1990} value={profile.entry_year} onChange={onInput("entry_year")} required />
          </Field>
        </div>
      </section>

      <section hidden={!visible("interests")} className={sectionClass}>
        <h2 className="text-lg font-semibold">Minat & tujuan</h2>
        <Chips
          legend="Bidang yang diminati"
          options={INTEREST_OPTIONS}
          value={profile.interests}
          onChange={set("interests")}
          hint="Pilih beberapa. Rekomendasi tetap muncul walau dikosongkan."
          required
        />
        <Chips
          legend="Tujuan pengembangan diri"
          options={GOAL_OPTIONS.map((g) => ({ value: g, label: g }))}
          value={profile.goals}
          onChange={set("goals")}
          required
        />
        <Chips
          legend="Kategori peluang yang diminati"
          options={toOptions(CATEGORY_LABELS)}
          value={profile.preferred_categories}
          onChange={set("preferred_categories")}
          hint="Hanya memengaruhi urutan; kategori lain tetap ditampilkan."
          required
        />
      </section>

      <section hidden={!visible("skills")} className={sectionClass}>
        <h2 className="text-lg font-semibold">Keahlian & pengalaman</h2>
        <SkillsEditor skills={profile.skills} onChange={set("skills")} />
        <ExperienceEditor experiences={profile.experiences} onChange={set("experiences")} />
        {!isEdit && <CvInput hasCv={hasCv} />}
      </section>

      <section hidden={!visible("preferences")} className={sectionClass}>
        <h2 className="text-lg font-semibold">Preferensi</h2>
        <Field label="Lokasi yang diminati" hint="Pisahkan dengan koma, mis. Bandung, Jakarta, Online">
          <input
            className="field"
            defaultValue={profile.pref_locations.join(", ")}
            onChange={(e) => set("pref_locations")(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
          />
        </Field>
        <Chips
          legend="Sistem pelaksanaan"
          options={toOptions(WORK_SYSTEM_LABELS)}
          value={profile.pref_work_systems}
          onChange={set("pref_work_systems")}
        />
        <Chips
          legend="Jenis kompensasi"
          options={toOptions(COMPENSATION_LABELS)}
          value={profile.pref_compensation}
          onChange={set("pref_compensation")}
        />
        <Chips legend="Cakupan" options={toOptions(SCOPE_LABELS)} value={profile.pref_scope} onChange={set("pref_scope")} />
      </section>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-err">
        {stepError || state?.error}
      </p>

      <div className="flex items-center gap-3">
        {!isEdit && step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="h-10 rounded-inner border border-line-strong px-5 text-sm hover:border-accent hover:text-accent"
          >
            Kembali
          </button>
        )}
        {isEdit || isLast ? (
          <SubmitButton pendingLabel="Menyimpan…">{isEdit ? "Simpan perubahan" : "Selesai & lihat rekomendasi"}</SubmitButton>
        ) : (
          <button
            type="button"
            onClick={next}
            className="h-10 rounded-inner bg-accent px-5 text-sm font-semibold text-page hover:bg-accent-hover"
          >
            {step === 0 ? "Mulai isi profil" : "Lanjut"}
          </button>
        )}
      </div>
    </form>
  );
}
