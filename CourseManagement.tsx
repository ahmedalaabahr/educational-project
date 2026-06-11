// src/pages/admin/CourseManagement.tsx
// Academic Hub – Course Management (Full CRUD UI)
// Stack: React + TypeScript + Tailwind CSS

import { useState } from "react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  academicYear: number;
  semester: number;
  isActive: boolean;
  resourceCount: number;
}

interface CourseFormState {
  name: string;
  code: string;
  description: string;
  academicYear: number;
  semester: number;
}

const INITIAL_FORM: CourseFormState = {
  name: "",
  code: "",
  description: "",
  academicYear: 1,
  semester: 1,
};

// ── Mock data ─────────────────────────────────────────────────────────────────
const SEED_COURSES: Course[] = [
  { id: "1", name: "Data Structures & Algorithms", code: "CS201", description: "Arrays, Trees, Graphs, DP", academicYear: 2, semester: 1, isActive: true, resourceCount: 24 },
  { id: "2", name: "Digital Logic Design", code: "CS102", description: "Boolean Algebra, Circuits", academicYear: 1, semester: 2, isActive: true, resourceCount: 18 },
  { id: "3", name: "Operating Systems", code: "CS301", description: "Process Management, Memory, FS", academicYear: 3, semester: 1, isActive: true, resourceCount: 31 },
  { id: "4", name: "Cyber Security Fundamentals", code: "CS401", description: "Cryptography, Ethical Hacking", academicYear: 4, semester: 1, isActive: true, resourceCount: 15 },
  { id: "5", name: "Database Systems", code: "CS302", description: "Relational Model, SQL, Normalization", academicYear: 3, semester: 2, isActive: false, resourceCount: 22 },
  { id: "6", name: "Computer Networks", code: "CS305", description: "TCP/IP, Routing, Application Layer", academicYear: 3, semester: 2, isActive: true, resourceCount: 19 },
];

const YEAR_LABELS: Record<number, string> = { 1: "1st Year", 2: "2nd Year", 3: "3rd Year", 4: "4th Year" };

// ── Helpers ───────────────────────────────────────────────────────────────────
const YEAR_COLORS: Record<number, string> = {
  1: "bg-cyan-950/50 text-cyan-300 border-cyan-800",
  2: "bg-purple-950/50 text-purple-300 border-purple-800",
  3: "bg-emerald-950/50 text-emerald-300 border-emerald-800",
  4: "bg-amber-950/50 text-amber-300 border-amber-800",
};

function YearBadge({ year }: { year: number }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${YEAR_COLORS[year]}`}>
      {YEAR_LABELS[year]}
    </span>
  );
}

function InputField({
  label, id, value, onChange, placeholder, error, type = "text",
}: {
  label: string; id: string; value: string | number; onChange: (v: string) => void;
  placeholder?: string; error?: string; type?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <input
        id={id} type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={`w-full bg-zinc-800 border rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600
          focus:outline-none focus:ring-2 transition-all ${
          error
            ? "border-red-600 focus:ring-red-500/30"
            : "border-zinc-700 focus:border-cyan-500 focus:ring-cyan-500/20"
        }`}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function SelectField({
  label, id, value, onChange, options,
}: {
  label: string; id: string; value: number; onChange: (v: number) => void;
  options: { value: number; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <select
        id={id} value={value} onChange={e => onChange(Number(e.target.value))}
        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100
          focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ── Validation ────────────────────────────────────────────────────────────────
function validate(form: CourseFormState, existingCodes: string[], editId?: string): Partial<Record<keyof CourseFormState, string>> {
  const errors: Partial<Record<keyof CourseFormState, string>> = {};
  if (!form.name.trim()) errors.name = "Course name is required.";
  else if (form.name.trim().length < 3) errors.name = "Name must be at least 3 characters.";
  if (!form.code.trim()) errors.code = "Course code is required.";
  else if (!/^[A-Za-z]{2,4}\d{3}$/.test(form.code.trim())) errors.code = "Format: 2-4 letters + 3 digits (e.g. CS301).";
  else if (existingCodes.filter((_, i) => !editId || SEED_COURSES[i]?.id !== editId).includes(form.code.toUpperCase()))
    errors.code = "This course code already exists.";
  if (!form.description.trim()) errors.description = "Description is required.";
  return errors;
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CourseFormState, string>>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filterYear, setFilterYear] = useState<number | "all">("all");
  const [searchText, setSearchText] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openCreate = () => {
    setEditTarget(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (course: Course) => {
    setEditTarget(course);
    setForm({
      name: course.name,
      code: course.code,
      description: course.description,
      academicYear: course.academicYear,
      semester: course.semester,
    });
    setErrors({});
    setShowModal(true);
  };

  const handleSave = async () => {
    const existingCodes = courses.map(c => c.code);
    const errs = validate(form, existingCodes, editTarget?.id);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSaving(true);
    await new Promise(r => setTimeout(r, 600)); // Simulate API

    if (editTarget) {
      setCourses(cs => cs.map(c =>
        c.id === editTarget.id
          ? { ...c, ...form, code: form.code.toUpperCase() }
          : c
      ));
      showToast(`"${form.name}" updated successfully.`);
    } else {
      const newCourse: Course = {
        id: crypto.randomUUID(),
        ...form,
        code: form.code.toUpperCase(),
        isActive: true,
        resourceCount: 0,
      };
      setCourses(cs => [newCourse, ...cs]);
      showToast(`"${form.name}" created successfully.`);
    }

    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    setCourses(cs => cs.map(c => c.id === id ? { ...c, isActive: false } : c));
    setDeleteConfirm(null);
    showToast("Course deactivated (soft delete applied).", "success");
  };

  const filtered = courses.filter(c => {
    const matchYear = filterYear === "all" || c.academicYear === filterYear;
    const matchSearch = !searchText ||
      c.name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.code.toLowerCase().includes(searchText.toLowerCase());
    return matchYear && matchSearch;
  });

  const f = (k: keyof CourseFormState) => (v: string) => {
    setForm(prev => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: undefined }));
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans">
      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium
          ${toast.type === "success"
            ? "bg-emerald-950 border-emerald-700 text-emerald-300"
            : "bg-red-950 border-red-700 text-red-300"}`}>
          <span>{toast.type === "success" ? "✓" : "✕"}</span>
          {toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* ── Header ── */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <span>Admin</span>
              <span>›</span>
              <span className="text-zinc-300">Course Management</span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-100">Courses</h1>
            <p className="text-zinc-500 text-sm mt-1">
              {courses.filter(c => c.isActive).length} active ·{" "}
              {courses.filter(c => !c.isActive).length} inactive
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-cyan-900/30"
          >
            <span className="text-base">+</span>
            New Course
          </button>
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <input
            type="search"
            placeholder="Search by name or code…"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 text-zinc-200 placeholder-zinc-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 w-64"
          />
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
            {(["all", 1, 2, 3, 4] as const).map(y => (
              <button
                key={y}
                onClick={() => setFilterYear(y)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  filterYear === y
                    ? "bg-zinc-700 text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {y === "all" ? "All Years" : `Year ${y}`}
              </button>
            ))}
          </div>
        </div>

        {/* ── Course Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-20 text-zinc-600">
              <div className="text-4xl mb-3">📚</div>
              <p className="font-medium">No courses match your filters.</p>
            </div>
          )}
          {filtered.map(course => (
            <div
              key={course.id}
              className={`bg-zinc-900 border rounded-xl p-5 flex flex-col gap-4 transition-all hover:shadow-xl ${
                course.isActive
                  ? "border-zinc-800 hover:border-zinc-600"
                  : "border-zinc-800/50 opacity-55"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
                      {course.code}
                    </span>
                    <YearBadge year={course.academicYear} />
                    <span className="text-xs text-zinc-600">Sem {course.semester}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100 leading-snug">{course.name}</h3>
                  <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{course.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span>📦</span>
                  <span>{course.resourceCount} resources</span>
                  {!course.isActive && (
                    <span className="ml-2 px-1.5 py-0.5 bg-zinc-800 text-zinc-600 rounded text-xs">Inactive</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(course)}
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-zinc-100 text-xs font-medium rounded-lg transition-colors"
                  >
                    Edit
                  </button>
                  {course.isActive && (
                    <button
                      onClick={() => setDeleteConfirm(course.id)}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-red-900/50 border border-transparent hover:border-red-800 text-zinc-500 hover:text-red-400 text-xs font-medium rounded-lg transition-colors"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Modal: Create / Edit ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !saving && setShowModal(false)}
          />
          <div className="relative bg-zinc-950 border border-zinc-700 rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-100">
                  {editTarget ? "Edit Course" : "Create New Course"}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {editTarget ? `Editing ${editTarget.code}` : "Fill in the course details below"}
                </p>
              </div>
              <button
                onClick={() => !saving && setShowModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 transition-colors text-lg"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <InputField
                label="Course Name" id="name" value={form.name}
                onChange={f("name")} placeholder="e.g. Data Structures & Algorithms"
                error={errors.name}
              />
              <InputField
                label="Course Code" id="code" value={form.code}
                onChange={f("code")} placeholder="e.g. CS201"
                error={errors.code}
              />
              <div>
                <label htmlFor="description" className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  id="description" rows={3} value={form.description}
                  placeholder="Brief course description…"
                  onChange={e => { setForm(p => ({ ...p, description: e.target.value })); if (errors.description) setErrors(p => ({ ...p, description: undefined })); }}
                  className={`w-full bg-zinc-800 border rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 resize-none
                    focus:outline-none focus:ring-2 transition-all ${
                    errors.description
                      ? "border-red-600 focus:ring-red-500/30"
                      : "border-zinc-700 focus:border-cyan-500 focus:ring-cyan-500/20"
                  }`}
                />
                {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  label="Academic Year" id="academicYear" value={form.academicYear}
                  onChange={v => setForm(p => ({ ...p, academicYear: v }))}
                  options={[1, 2, 3, 4].map(y => ({ value: y, label: `${YEAR_LABELS[y]}` }))}
                />
                <SelectField
                  label="Semester" id="semester" value={form.semester}
                  onChange={v => setForm(p => ({ ...p, semester: v }))}
                  options={[{ value: 1, label: "Semester 1" }, { value: 2, label: "Semester 2" }]}
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-zinc-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 min-w-[100px] justify-center"
              >
                {saving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : (
                  editTarget ? "Save Changes" : "Create Course"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm Deactivate Dialog ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-zinc-950 border border-zinc-700 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-3xl mb-4">⚠️</div>
            <h3 className="text-base font-bold text-zinc-100 mb-2">Deactivate Course?</h3>
            <p className="text-sm text-zinc-400 mb-6">
              This will hide the course from students. Existing resources are preserved and can be restored.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-700 hover:bg-red-600 text-white transition-colors"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
