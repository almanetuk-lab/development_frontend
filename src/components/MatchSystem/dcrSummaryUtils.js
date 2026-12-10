/**
 * dcrSummaryUtils.js
 * ──────────────────
 * Pure data-synthesis helper that distills all 6 Deep Compatibility Report (DCR)
 * modules into normalized metrics for DCRSummaryGraph and HandshakeResultModal.
 */

export function toNum(val) {
  if (typeof val === "number" && !Number.isNaN(val)) {
    return Math.max(0, Math.min(100, Math.round(val)));
  }
  return null;
}

export function avgNums(vals, fallback = 50) {
  const valid = vals.map(toNum).filter((v) => v !== null);
  if (!valid.length) return fallback;
  return Math.round(valid.reduce((sum, v) => sum + v, 0) / valid.length);
}

export function scoreToGrade(score) {
  if (score >= 82) return "A";
  if (score >= 68) return "B";
  if (score >= 52) return "C";
  return "D";
}

export function analyzeDCRSession(session) {
  const cm = session?.compatibility_markers || {};
  const rf = session?.risk_flags || {};
  const ss = session?.stressSynchronization || session?.stress_synchronization || {};
  const pv = session?.privacyVerification || session?.privacy_verification || {};
  const fi = session?.frictionInterview || session?.friction_interview || {};
  const cs = session?.conflictSimulation || session?.conflict_simulation || {};
  const ar = session?.auditReport || session?.audit_report || {};

  // Conflict risk combines Module 3 (stress conflict_risk) & Module 5 (conflictRisk)
  const conflictRisks = [ss.conflict_risk, cs.conflictRisk]
    .map(toNum)
    .filter((v) => v !== null);
  const conflictRisk = conflictRisks.length
    ? Math.round(conflictRisks.reduce((a, b) => a + b, 0) / conflictRisks.length)
    : 50;
  const conflictStability = 100 - conflictRisk;

  // 6 aggregated radar dimensions covering all DCR modules
  const axes = [
    {
      key: "core_alignment",
      label: "Core Fit",
      fullLabel: "Core Alignment Markers",
      color: "#6366f1",
      score: avgNums([
        cm.professional_alignment,
        cm.lifestyle_alignment,
        cm.emotional_alignment,
        cm.communication_alignment,
        cm.growth_alignment,
      ]),
      breakdown: [
        { label: "Professional", value: toNum(cm.professional_alignment) },
        { label: "Emotional", value: toNum(cm.emotional_alignment) },
        { label: "Growth", value: toNum(cm.growth_alignment) },
      ].filter((b) => b.value !== null),
    },
    {
      key: "dialogue_emotion",
      label: "Dialogue",
      fullLabel: "Emotional & Dialogue Sync",
      color: "#0ea5e9",
      score: avgNums([
        cm.emotional_alignment,
        cm.communication_alignment,
        fi.communicationCompatibility,
      ]),
      breakdown: [
        { label: "Comm Alignment", value: toNum(cm.communication_alignment) },
        { label: "Dialog Concordance", value: toNum(fi.communicationCompatibility) },
        { label: "Emotional Alignment", value: toNum(cm.emotional_alignment) },
      ].filter((b) => b.value !== null),
    },
    {
      key: "lifestyle_rhythm",
      label: "Rhythm",
      fullLabel: "Lifestyle & Work Rhythm",
      color: "#10b981",
      score: avgNums([
        cm.lifestyle_alignment,
        fi.lifestyleCompatibility,
        fi.workRhythmCompatibility,
      ]),
      breakdown: [
        { label: "Lifestyle Marker", value: toNum(cm.lifestyle_alignment) },
        { label: "Daily Rhythm", value: toNum(fi.lifestyleCompatibility) },
        { label: "Career Stability", value: toNum(fi.workRhythmCompatibility) },
      ].filter((b) => b.value !== null),
    },
    {
      key: "stress_recovery",
      label: "Stress Sync",
      fullLabel: "Stress & Recovery Sync",
      color: "#f59e0b",
      score: avgNums([
        ss.stress_alignment,
        ss.recovery_alignment,
        ss.communication_availability,
      ]),
      breakdown: [
        { label: "Stress Alignment", value: toNum(ss.stress_alignment) },
        { label: "Recovery Pace", value: toNum(ss.recovery_alignment) },
        { label: "Comm Availability", value: toNum(ss.communication_availability) },
      ].filter((b) => b.value !== null),
    },
    {
      key: "career_privacy",
      label: "Career Trust",
      fullLabel: "Career & Privacy Domain",
      color: "#8b5cf6",
      score: avgNums([
        cm.professional_alignment,
        pv.professional_alignment_score,
        pv.industry_match_score,
        pv.career_stage_match_score,
      ]),
      breakdown: [
        { label: "Masked Prof.", value: toNum(pv.professional_alignment_score) },
        { label: "Domain Match", value: toNum(pv.industry_match_score) },
        { label: "Tier Level", value: toNum(pv.career_stage_match_score) },
      ].filter((b) => b.value !== null),
    },
    {
      key: "stability",
      label: "Stability",
      fullLabel: "Conflict Stability",
      color: "#ec4899",
      score: conflictStability,
      breakdown: [
        { label: "Stress Conflict Risk", value: toNum(ss.conflict_risk), suffix: "% risk" },
        { label: "Simulated Crisis Risk", value: toNum(cs.conflictRisk), suffix: "% risk" },
      ].filter((b) => b.value !== null),
    },
  ];

  // Overall score: prefer authoritative auditReport.overall_score, else weighted fallback
  const cmAvg = axes[0].score;
  const ssScore = avgNums([
    ss.stress_alignment,
    ss.recovery_alignment,
    toNum(ss.conflict_risk) !== null ? 100 - toNum(ss.conflict_risk) : null,
  ]);
  const pvScore = avgNums([
    pv.professional_alignment_score,
    pv.industry_match_score,
    pv.career_stage_match_score,
  ]);
  const fiScore = avgNums([
    fi.communicationCompatibility,
    fi.lifestyleCompatibility,
    fi.workRhythmCompatibility,
  ]);
  const overallScore =
    toNum(ar.overall_score) ??
    Math.round(
      cmAvg * 0.4 + ssScore * 0.2 + pvScore * 0.15 + fiScore * 0.15 + conflictStability * 0.1
    );

  const grade = ar.grade || scoreToGrade(overallScore);
  const recommendation =
    ar.recommendation ||
    (overallScore >= 78
      ? "Highly Compatible"
      : overallScore >= 62
      ? "Compatible with Caution"
      : overallScore >= 46
      ? "Proceed Carefully"
      : "Not Recommended");

  // Strengths (prefer auditReport.strength_areas, supplement from top axes if empty)
  let strengths = Array.isArray(ar.strength_areas) ? ar.strength_areas.filter(Boolean) : [];
  if (!strengths.length) {
    strengths = axes.filter((a) => a.score >= 70).map((a) => a.fullLabel);
  }

  // Risks (combine auditReport.risk_areas + boolean risk_flags)
  const riskList = new Set(Array.isArray(ar.risk_areas) ? ar.risk_areas.filter(Boolean) : []);
  if (rf.career_conflict_risk) riskList.add("Career Conflict Risk");
  if (rf.communication_conflict_risk) riskList.add("Communication Conflict");
  if (rf.stress_overlap_risk) riskList.add("Stress Overlap");
  const risks = Array.from(riskList);

  const busyOverlap = Array.isArray(ss.busy_overlap) ? ss.busy_overlap.filter(Boolean) : [];

  const shieldsActive = [
    pv.identity_protected !== false,
    pv.employer_hidden !== false,
    pv.salary_hidden !== false,
  ].filter(Boolean).length;

  const synergyCount = Array.isArray(fi.agreementPoints) ? fi.agreementPoints.length : 0;
  const frictionCount = Array.isArray(fi.frictionPoints) ? fi.frictionPoints.length : 0;
  const scenarioCount = Array.isArray(cs.conflictScenarios) ? cs.conflictScenarios.length : 0;

  const takeaway =
    ar.synthesis_summary ||
    session?.handshake_summary ||
    fi.aiInsight ||
    ss.summary ||
    cs.predictedOutcome ||
    "";

  return {
    overallScore,
    grade,
    recommendation,
    conflictRisk,
    conflictStability,
    axes,
    strengths,
    risks,
    busyOverlap,
    shieldsActive,
    synergyCount,
    frictionCount,
    scenarioCount,
    takeaway,
  };
}

