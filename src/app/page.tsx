"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";

interface Subject {
  id: string;
  name: string;
  credits: string;
  grade: string;
}

const GRADES = ["4", "3.5", "3", "2.5", "2", "1.5", "1", "0"];

const GRADE_LABELS: Record<string, string> = {
  "4": "A",
  "3.5": "B+",
  "3": "B",
  "2.5": "C+",
  "2": "C",
  "1.5": "D+",
  "1": "D",
  "0": "F",
};

const GRADE_COLORS: Record<string, string> = {
  "4":   "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "3.5": "bg-teal-500/20 text-teal-300 border-teal-500/30",
  "3":   "bg-sky-500/20 text-sky-300 border-sky-500/30",
  "2.5": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "2":   "bg-violet-500/20 text-violet-300 border-violet-500/30",
  "1.5": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  "1":   "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "0":   "bg-red-500/20 text-red-400 border-red-500/30",
};

const GPA_COLORS = (gpa: number): string => {
  if (gpa >= 3.5) return "text-emerald-400";
  if (gpa >= 3.0) return "text-teal-400";
  if (gpa >= 2.5) return "text-sky-400";
  if (gpa >= 2.0) return "text-blue-400";
  if (gpa >= 1.5) return "text-amber-400";
  if (gpa > 0)    return "text-orange-400";
  return "text-slate-400";
};

const GPA_LABEL = (gpa: number): string => {
  if (gpa >= 3.5) return "ดีเยี่ยม";
  if (gpa >= 3.0) return "ดีมาก";
  if (gpa >= 2.5) return "ดี";
  if (gpa >= 2.0) return "พอใช้";
  if (gpa >= 1.5) return "อ่อน";
  if (gpa > 0)    return "ต่ำมาก";
  return "—";
};

function createSubject(): Subject {
  return { id: crypto.randomUUID(), name: "", credits: "", grade: "" };
}

function AnimatedNumber({ value, decimals = 2 }: { value: number; decimals?: number }) {
  const [display, setDisplay] = useState(value);
  const frameRef = useRef<number>(null);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;

    const duration = 400;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    startRef.current = null;

    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * ease);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        fromRef.current = to;
      }
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [value]);

  return <>{display.toFixed(decimals)}</>;
}

export default function GPACalculator() {
  const [subjects, setSubjects] = useState<Subject[]>([createSubject()]);
  const [removing, setRemoving] = useState<Set<string>>(new Set());

  const addSubject = useCallback(() => {
    setSubjects((prev) => [...prev, createSubject()]);
  }, []);

  const removeSubject = useCallback((id: string) => {
    setRemoving((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      setRemoving((prev) => { const next = new Set(prev); next.delete(id); return next; });
    }, 280);
  }, []);

  const updateSubject = useCallback(
    (id: string, field: keyof Omit<Subject, "id">, value: string) => {
      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
      );
    },
    []
  );

  const { totalCredits, gpa } = useMemo(() => {
    const valid = subjects.filter(
      (s) => s.credits !== "" && s.grade !== "" && Number(s.credits) > 0
    );
    const totalCredits = valid.reduce((sum, s) => sum + Number(s.credits), 0);
    const weightedSum = valid.reduce(
      (sum, s) => sum + Number(s.credits) * Number(s.grade),
      0
    );
    return {
      totalCredits,
      gpa: totalCredits > 0 ? weightedSum / totalCredits : 0,
    };
  }, [subjects]);

  const validCount = useMemo(
    () => subjects.filter((s) => s.credits !== "" && s.grade !== "" && Number(s.credits) > 0).length,
    [subjects]
  );

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
        * { font-family: 'Sarabun', sans-serif; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        .row-enter { animation: rowIn 0.3s cubic-bezier(0.16,1,0.3,1); }
        .row-exit  { animation: rowOut 0.28s ease-in forwards; }
        @keyframes rowIn  { from { opacity:0; transform:translateY(-8px) scale(0.98); } to { opacity:1; transform:none; } }
        @keyframes rowOut { to   { opacity:0; transform:translateX(16px) scale(0.98); } }
        .fade-in { animation: fadeIn 0.5s ease; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; margin:0; }
        input[type=number] { -moz-appearance:textfield; }
        select option { background: #1e293b; color: #f1f5f9; }
      `}</style>

      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-indigo-900/20 blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-blue-900/15 blur-[120px]" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-10 sm:py-16">

        {/* Header */}
        <div className="mb-10 fade-in">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">G</div>
            <span className="text-xs font-medium text-slate-500 tracking-widest uppercase">Student Tools</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-4">
            ระบบคำนวณเกรดเฉลี่ย
          </h1>
          <p className="text-slate-400 mt-2 text-sm leading-relaxed">
            กรอกรายวิชา หน่วยกิต และเกรดเพื่อคำนวณ GPA โดยอัตโนมัติ
          </p>
        </div>

        {/* Main card */}
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden fade-in mb-5">

          {/* Table header */}
          <div className="grid grid-cols-[1fr_90px_110px_48px] gap-3 px-5 py-3 border-b border-slate-700/50 bg-slate-800/40">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ชื่อวิชา</span>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">หน่วยกิต</span>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">เกรด</span>
            <span className="sr-only">ลบ</span>
          </div>

          {/* Subject rows */}
          <div className="divide-y divide-slate-700/30">
            {subjects.map((subject, index) => (
              <div
                key={subject.id}
                className={`grid grid-cols-[1fr_90px_110px_48px] gap-3 px-5 py-3 items-center transition-colors hover:bg-slate-800/30 ${removing.has(subject.id) ? "row-exit" : "row-enter"}`}
              >
                {/* ชื่อวิชา */}
                <input
                  type="text"
                  value={subject.name}
                  onChange={(e) => updateSubject(subject.id, "name", e.target.value)}
                  placeholder={`วิชาที่ ${index + 1}`}
                  className="w-full bg-slate-800/60 border border-slate-600/40 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/70 focus:bg-slate-800 transition-all"
                />

                {/* หน่วยกิต */}
                <input
                  type="number"
                  value={subject.credits}
                  onChange={(e) => updateSubject(subject.id, "credits", e.target.value)}
                  placeholder="0"
                  min="0"
                  max="9"
                  className="w-full bg-slate-800/60 border border-slate-600/40 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 text-center focus:outline-none focus:border-indigo-500/70 focus:bg-slate-800 transition-all"
                />

                {/* เกรด */}
                <div className="relative">
                  <select
                    value={subject.grade}
                    onChange={(e) => updateSubject(subject.id, "grade", e.target.value)}
                    className="w-full appearance-none bg-slate-800/60 border border-slate-600/40 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500/70 focus:bg-slate-800 transition-all cursor-pointer pr-8"
                    style={{ color: subject.grade ? undefined : "#64748b" }}
                  >
                    <option value="" disabled>เลือก</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g} ({GRADE_LABELS[g]})
                      </option>
                    ))}
                  </select>
                  {/* Grade badge */}
                  {subject.grade && (
                    <span className={`absolute right-7 top-1/2 -translate-y-1/2 text-[10px] font-bold px-1.5 py-0.5 rounded border ${GRADE_COLORS[subject.grade]}`}>
                      {GRADE_LABELS[subject.grade]}
                    </span>
                  )}
                  <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                {/* ปุ่มลบ */}
                <button
                  onClick={() => removeSubject(subject.id)}
                  disabled={subjects.length === 1}
                  aria-label="ลบรายวิชา"
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Add button */}
          <div className="px-5 py-4 border-t border-slate-700/50 bg-slate-800/20">
            <button
              onClick={addSubject}
              className="flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors group"
            >
              <span className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center group-hover:bg-indigo-500/30 transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              </span>
              เพิ่มรายวิชา
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 fade-in">

          {/* Total Credits */}
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">หน่วยกิตรวม</p>
            <div className="flex items-baseline gap-2">
              <span className="mono text-3xl font-medium text-white">
                <AnimatedNumber value={totalCredits} decimals={0} />
              </span>
              <span className="text-sm text-slate-500">หน่วยกิต</span>
            </div>
            <p className="text-xs text-slate-600 mt-2">{validCount} วิชา มีข้อมูลครบ</p>
          </div>

          {/* GPA */}
          <div className="sm:col-span-2 bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  เกรดเฉลี่ยสะสม (GPA)
                </p>
                {gpa > 0 && (
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${GRADE_COLORS[String(Math.round(gpa * 2) / 2)] ?? "bg-slate-700/30 text-slate-400 border-slate-600/30"}`}>
                    {GPA_LABEL(gpa)}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-3">
                <span className={`mono text-5xl font-medium tracking-tight transition-colors duration-500 ${GPA_COLORS(gpa)}`}>
                  <AnimatedNumber value={gpa} decimals={2} />
                </span>
                <span className="text-sm text-slate-500">/ 4.00</span>
              </div>

              {/* GPA progress bar */}
              <div className="mt-4 h-1.5 rounded-full bg-slate-700/50 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    gpa >= 3.5 ? "bg-emerald-500" :
                    gpa >= 3.0 ? "bg-teal-500" :
                    gpa >= 2.5 ? "bg-sky-500" :
                    gpa >= 2.0 ? "bg-blue-500" :
                    gpa >= 1.0 ? "bg-amber-500" :
                    gpa > 0    ? "bg-orange-500" :
                    "bg-slate-600"
                  }`}
                  style={{ width: `${(gpa / 4) * 100}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                {["0", "1", "2", "3", "4"].map((v) => (
                  <span key={v} className="text-[10px] text-slate-600">{v}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Formula hint */}
        <p className="text-center text-xs text-slate-600 mt-6">
          สูตร: GPA = Σ(หน่วยกิต × เกรด) ÷ Σหน่วยกิต
        </p>
      </div>
    </div>
  );
}