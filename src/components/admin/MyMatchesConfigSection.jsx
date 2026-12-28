import { useEffect, useState } from "react";
import { adminAPI } from "../services/adminApi";
import { toast } from "react-toastify";

const CATEGORY_META = {
  location: {
    label: "Location",
    desc: "Country, state, and city matches",
    baseMaxPoints: 6,
    icon: "fa-solid fa-location-dot",
  },
  career_education: {
    label: "Career & Education",
    desc: "Profession, education, company, and shared skills",
    baseMaxPoints: 8,
    icon: "fa-solid fa-briefcase",
  },
  interests_hobbies: {
    label: "Interests & Hobbies",
    desc: "Interests, hobbies, languages spoken, and love languages",
    baseMaxPoints: 7,
    icon: "fa-solid fa-sparkles",
  },
  relationship_goals: {
    label: "Relationship Goals",
    desc: "Goals, values, closeness style, religion, pets, smoking, and drinking",
    baseMaxPoints: 10,
    icon: "fa-solid fa-heart",
  },
  lifestyle_personality: {
    label: "Lifestyle & Personality",
    desc: "Marital status, children, age/height proximity, rhythms, and bio",
    baseMaxPoints: 21,
    icon: "fa-solid fa-sliders",
  },
};

const PRIORITY_MULT = {
  high: 1.5,
  medium: 1.0,
  low: 0.5,
};

const FALLBACK_CONFIG = {
  min_score_threshold: 10,
  top_n: 20,
  missing_photo_penalty: 1,
  categories: {
    location: { weight: 1, priority: "medium" },
    career_education: { weight: 1, priority: "medium" },
    interests_hobbies: { weight: 1, priority: "medium" },
    relationship_goals: { weight: 1, priority: "medium" },
    lifestyle_personality: { weight: 1, priority: "medium" },
  },
  priority_order: [
    "relationship_goals",
    "interests_hobbies",
    "career_education",
    "location",
    "lifestyle_personality",
  ],
};

const computeMaxScore = (cfg) =>
  Object.entries(CATEGORY_META).reduce((sum, [key, meta]) => {
    const cat = cfg.categories?.[key] || { weight: 1, priority: "medium" };
    const mult = (Number(cat.weight) || 0) * (PRIORITY_MULT[cat.priority] ?? 1);
    return sum + meta.baseMaxPoints * mult;
  }, 0);

const MyMatchesConfigSection = () => {
  const [config, setConfig] = useState(FALLBACK_CONFIG);
  const [defaults, setDefaults] = useState(FALLBACK_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getMyMatchesConfig();
      if (res.data?.config) {
        setConfig(res.data.config);
      }
      if (res.data?.defaults) {
        setDefaults(res.data.defaults);
      }
    } catch (err) {
      console.error("Failed to load My Matches settings:", err);
      toast.error("Failed to load My Matches scoring settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const updateCategory = (key, field, value) => {
    setConfig((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [key]: {
          ...prev.categories[key],
          [field]: value,
        },
      },
    }));
  };

  const movePriority = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= config.priority_order.length) return;
    const nextOrder = [...config.priority_order];
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    setConfig((prev) => ({ ...prev, priority_order: nextOrder }));
  };

  const handleSave = async () => {
    const maxScore = computeMaxScore(config);
    if (maxScore <= 0) {
      toast.error("At least one category must have a weight greater than 0");
      return;
    }
    try {
      setSaving(true);
      const res = await adminAPI.updateMyMatchesConfig(config);
      if (res.data?.config) {
        setConfig(res.data.config);
      }
      toast.success("My Matches scoring settings saved");
    } catch (err) {
      console.error("Failed to save My Matches settings:", err);
      toast.error(err.response?.data?.message || "Failed to save My Matches settings");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setConfig(JSON.parse(JSON.stringify(defaults)));
  };

  const maxPossibleScore = Number(computeMaxScore(config).toFixed(2));
  const minRawEquivalent = Number(
    ((config.min_score_threshold / 100) * maxPossibleScore).toFixed(1)
  );

  if (loading) {
    return (
      <div className="mt-10 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs animate-pulse space-y-4">
        <div className="h-5 bg-slate-200 rounded w-1/3"></div>
        <div className="h-24 bg-slate-100 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="mt-10 pt-8 border-t border-slate-200/70 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-people-arrows text-[#FF2A6D]"></i>
            My Matches Scoring, Threshold & Priority
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Configure category weights, minimum compatibility percentage, result limit, and tie-breaker priority for My Matches
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-[#002060] hover:bg-[#00184a] text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Saving...
              </>
            ) : (
              <>
                <i className="fa-solid fa-floppy-disk"></i>
                Save Match Rules
              </>
            )}
          </button>
        </div>
      </div>

      {/* Global Threshold, Top-N, Penalty */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800">
              Minimum Match Threshold
            </label>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-pink-50 text-[#FF2A6D]">
              {config.min_score_threshold}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={config.min_score_threshold}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                min_score_threshold: Number(e.target.value),
              }))
            }
            className="w-full accent-[#FF2A6D] cursor-pointer"
          />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Strict cutoff: matches below{" "}
            <strong className="text-slate-600">{config.min_score_threshold}%</strong>{" "}
            (~{minRawEquivalent} / {maxPossibleScore} pts) are hidden. Set to 0% for no barrier.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <label className="block text-xs font-bold text-slate-800">
            Max Matches Returned (Top-N)
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={config.top_n}
            onChange={(e) => {
              const val = Math.min(100, Math.max(1, Number(e.target.value) || 1));
              setConfig((prev) => ({ ...prev, top_n: val }));
            }}
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300"
          />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Maximum number of qualifying matches returned per user (1–100).
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <label className="block text-xs font-bold text-slate-800">
            Missing Photo Penalty (pts)
          </label>
          <input
            type="number"
            min="0"
            max="20"
            step="0.5"
            value={config.missing_photo_penalty}
            onChange={(e) => {
              const val = Math.min(20, Math.max(0, Number(e.target.value) || 0));
              setConfig((prev) => ({ ...prev, missing_photo_penalty: val }));
            }}
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300"
          />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Points deducted from profiles without a profile photo (0–20 pts).
          </p>
        </div>
      </div>

      {/* Category Weights & Priority Multipliers */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Category Scoring Weights & Priority Multipliers
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Weight (0–5) scales category points; Priority applies Low (0.5x), Medium (1.0x), or High (1.5x).
            </p>
          </div>
          <span className="text-xs font-bold text-[#002060] bg-blue-50 px-3 py-1 rounded-xl border border-blue-100 self-start sm:self-auto">
            Active Max Score: {maxPossibleScore} pts
          </span>
        </div>

        <div className="space-y-3">
          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const cat = config.categories[key] || { weight: 1, priority: "medium" };
            const mult = (Number(cat.weight) || 0) * (PRIORITY_MULT[cat.priority] ?? 1);
            const catMax = Number((meta.baseMaxPoints * mult).toFixed(2));

            return (
              <div
                key={key}
                className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/70 text-slate-600 flex items-center justify-center text-sm shrink-0">
                    <i className={meta.icon}></i>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">{meta.label}</span>
                      <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200/70">
                        Max {catMax} pts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{meta.desc}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2.5 min-w-[190px]">
                    <span className="text-[11px] font-bold text-slate-500 w-16">
                      Weight: {cat.weight}
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.25"
                      value={cat.weight}
                      onChange={(e) => updateCategory(key, "weight", Number(e.target.value))}
                      className="w-28 accent-[#002060] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {["low", "medium", "high"].map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => updateCategory(key, "priority", tier)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                          cat.priority === tier
                            ? tier === "high"
                              ? "bg-[#FF2A6D] text-white shadow-xs"
                              : tier === "medium"
                              ? "bg-[#002060] text-white shadow-xs"
                              : "bg-slate-600 text-white shadow-xs"
                            : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {tier} ({PRIORITY_MULT[tier]}x)
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tie-Breaker Priority Order */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Tie-Breaker Priority Order
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            When two candidates have the same match percentage and score, ties are broken in this order from #1 to #5.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {config.priority_order.map((key, idx) => {
            const meta = CATEGORY_META[key];
            if (!meta) return null;
            return (
              <div
                key={key}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-black text-[#FF2A6D] uppercase">
                    #{idx + 1} Priority
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate">{meta.label}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => movePriority(idx, -1)}
                    disabled={idx === 0}
                    className="w-6 h-5 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 text-[10px] cursor-pointer"
                    title="Move higher"
                  >
                    <i className="fa-solid fa-chevron-up"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() => movePriority(idx, 1)}
                    disabled={idx === config.priority_order.length - 1}
                    className="w-6 h-5 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 text-[10px] cursor-pointer"
                    title="Move lower"
                  >
                    <i className="fa-solid fa-chevron-down"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MyMatchesConfigSection;

