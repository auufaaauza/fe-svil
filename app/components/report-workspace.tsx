"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { LkpdSummary } from "./lkpd-summary";
import { useSession } from "./session-provider";
import { ResearchWorkspace } from "./research-workspace";
import { StudentReviewInbox } from "./student-review";
import { CalendarWorkspace } from "./calendar-progress";

export function ReportWorkspace() {
  const { user } = useSession();
  const query = useSearchParams();
  const [tab, setTab] = useState(query.get("tab") ?? "lkpd");
  const tabs = [["lkpd", "Nilai LKPD"], ["attendance", "Absen"], ["students", "Tinjauan LKPD"], ["research", user?.role === "admin" ? "Penelitian" : "Data penelitian"]];

  return <div className="lms-workspace"><div className="segmented-tabs" aria-label="Ringkasan penelitian">{tabs.map(([key, label]) => <button type="button" key={key} className={tab === key ? "selected" : ""} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
    {tab === "lkpd" ? <LkpdSummary showGrades/> : tab === "attendance" ? <CalendarWorkspace attendanceOnly/> : tab === "students" ? <StudentReviewInbox/> : <ResearchWorkspace/>}
  </div>;
}
