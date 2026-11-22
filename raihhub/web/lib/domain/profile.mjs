/** Validasi & normalisasi biodata (PRD §4.1.2) di satu boundary sebelum disimpan. */
import { err, ok } from "./result.mjs";

const LEVELS = ["D3", "D4", "S1", "S2", "S3"];
const CATEGORIES = ["beasiswa", "magang", "lomba"];
const SKILL_LEVELS = ["pemula", "menengah", "mahir"];
const EXPERIENCE_KINDS = ["organisasi", "proyek", "kompetisi", "kerja"];
const WORK_SYSTEMS = ["remote", "onsite", "hybrid"];
const COMPENSATIONS = ["berbayar", "tidak_berbayar", "pendanaan_penuh", "pendanaan_sebagian", "hadiah"];
const SCOPES = ["nasional", "internasional"];

const text = (v, max = 120) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const list = (v) => (Array.isArray(v) ? v : []);
const allowed = (v, options) => [...new Set(list(v).filter((x) => options.includes(x)))];
const freeList = (v, max, len = 40) => [...new Set(list(v).map((x) => text(x, len)).filter(Boolean))].slice(0, max);

export function normalizeProfileInput(input, { allowedInterests = [], currentYear = new Date().getFullYear() } = {}) {
  if (!input || typeof input !== "object") return err("INVALID_PROFILE", "Data profil tidak terbaca");

  const fullName = text(input.full_name, 80);
  const major = text(input.major, 80);
  const level = LEVELS.includes(input.level) ? input.level : "";
  const semester = Number(input.semester);
  const entryYear = input.entry_year === "" || input.entry_year == null ? null : Number(input.entry_year);

  const missing = [];
  if (!fullName) missing.push("nama");
  if (!major) missing.push("program studi");
  if (!level) missing.push("jenjang");
  if (!Number.isInteger(semester) || semester < 1 || semester > 14) missing.push("semester (1–14)");
  if (entryYear !== null && (!Number.isInteger(entryYear) || entryYear < 1990 || entryYear > currentYear + 1)) {
    missing.push("tahun masuk");
  }
  if (missing.length) return err("MISSING_FIELDS", `Lengkapi: ${missing.join(", ")}.`, { missing });

  const skills = [];
  const seenSkills = new Set();
  for (const s of list(input.skills)) {
    const name = text(s?.name, 40).toLowerCase();
    if (!name || seenSkills.has(name)) continue;
    seenSkills.add(name);
    skills.push({ name, level: SKILL_LEVELS.includes(s?.level) ? s.level : "pemula" });
  }

  const experiences = list(input.experiences)
    .map((e) => ({
      kind: EXPERIENCE_KINDS.includes(e?.kind) ? e.kind : "",
      title: text(e?.title, 100),
      description: text(e?.description, 400),
    }))
    .filter((e) => e.kind && e.title)
    .slice(0, 20);

  return ok({
    full_name: fullName,
    university: text(input.university, 120) || null,
    faculty: text(input.faculty, 120) || null,
    major,
    level,
    semester,
    entry_year: entryYear,
    interests: allowed(input.interests, allowedInterests),
    goals: freeList(input.goals, 8, 60),
    preferred_categories: allowed(input.preferred_categories, CATEGORIES),
    skills: skills.slice(0, 40),
    experiences,
    pref_locations: freeList(input.pref_locations, 8),
    pref_work_systems: allowed(input.pref_work_systems, WORK_SYSTEMS),
    pref_compensation: allowed(input.pref_compensation, COMPENSATIONS),
    pref_scope: allowed(input.pref_scope, SCOPES),
  });
}
