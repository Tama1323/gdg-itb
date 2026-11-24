import test from "node:test";
import assert from "node:assert/strict";
import { normalizeProfileInput, validateBasicProfile } from "../lib/domain/profile.mjs";

const VALID_ACADEMIC = {
  full_name: "Ahnap Ramadhan",
  university: "Institut Teknologi Bandung",
  faculty: "STEI",
  major: "Teknik Informatika",
  level: "S1",
  semester: "4",
  entry_year: "2024",
};

test("validateBasicProfile mewajibkan seluruh 7 field profil akademik (Opsi 2)", () => {
  const empty = validateBasicProfile({}, { currentYear: 2026 });
  assert.equal(empty.valid, false);
  assert.deepEqual(Object.keys(empty.fieldErrors).sort(), [
    "entry_year",
    "faculty",
    "full_name",
    "level",
    "major",
    "semester",
    "university",
  ]);

  const missingSome = validateBasicProfile(
    { full_name: "Budi", major: "Informatika", level: "S1", semester: 3 },
    { currentYear: 2026 },
  );
  assert.equal(missingSome.valid, false);
  assert.ok(missingSome.fieldErrors.university);
  assert.ok(missingSome.fieldErrors.faculty);
  assert.ok(missingSome.fieldErrors.entry_year);
});

test("validateBasicProfile menolak semester dan tahun masuk di luar rentang valid", () => {
  const badRange = validateBasicProfile(
    { ...VALID_ACADEMIC, semester: "15", entry_year: "2030" },
    { currentYear: 2026 },
  );
  assert.equal(badRange.valid, false);
  assert.ok(badRange.fieldErrors.semester);
  assert.ok(badRange.fieldErrors.entry_year);

  const nonInteger = validateBasicProfile(
    { ...VALID_ACADEMIC, semester: "2.5", entry_year: "1989" },
    { currentYear: 2026 },
  );
  assert.equal(nonInteger.valid, false);
  assert.ok(nonInteger.fieldErrors.semester);
  assert.ok(nonInteger.fieldErrors.entry_year);
});

test("normalizeProfileInput menerima profil akademik lengkap dengan field opsional kosong", () => {
  const res = normalizeProfileInput(VALID_ACADEMIC, {
    allowedInterests: ["it", "data_ai"],
    currentYear: 2026,
  });
  assert.equal(res.ok, true);
  assert.equal(res.value.full_name, "Ahnap Ramadhan");
  assert.equal(res.value.university, "Institut Teknologi Bandung");
  assert.equal(res.value.faculty, "STEI");
  assert.equal(res.value.semester, 4);
  assert.equal(res.value.entry_year, 2024);
  assert.deepEqual(res.value.interests, []);
  assert.deepEqual(res.value.skills, []);
  assert.deepEqual(res.value.experiences, []);
});

test("normalizeProfileInput melakukan deduplikasi skill, filter interest, dan mengembalikan fieldErrors saat gagal", () => {
  const okRes = normalizeProfileInput(
    {
      ...VALID_ACADEMIC,
      interests: ["it", "invalid_slug", "it"],
      skills: [
        { name: "  Python ", level: "mahir" },
        { name: "python", level: "pemula" },
        { name: "", level: "pemula" },
      ],
      experiences: [
        { kind: "organisasi", title: "HMIF", description: "Divisi teknologi" },
        { kind: "invalid", title: "Abaikan", description: "" },
        { kind: "proyek", title: "   ", description: "" },
      ],
    },
    { allowedInterests: ["it", "data_ai"], currentYear: 2026 },
  );
  assert.equal(okRes.ok, true);
  assert.deepEqual(okRes.value.interests, ["it"]);
  assert.deepEqual(okRes.value.skills, [{ name: "python", level: "mahir" }]);
  assert.deepEqual(okRes.value.experiences, [{ kind: "organisasi", title: "HMIF", description: "Divisi teknologi" }]);

  const errRes = normalizeProfileInput({ ...VALID_ACADEMIC, university: "   " }, { currentYear: 2026 });
  assert.equal(errRes.ok, false);
  assert.equal(errRes.error.code, "MISSING_FIELDS");
  assert.ok(errRes.error.details.fieldErrors.university);
});
