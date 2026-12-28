import React from "react";
import {
  normalizeMessagingPermissions,
  getMessagingPermissionSummary,
} from "../../utils/messagingPermissions";

const GENDER_OPTIONS = [
  { key: "male", label: "Male Users", icon: "fa-solid fa-mars" },
  { key: "female", label: "Female Users", icon: "fa-solid fa-venus" },
];

export default function MessagingPermissionsControl({
  value,
  onChange,
  compact = false,
}) {
  const perms = normalizeMessagingPermissions(value);
  const summary = getMessagingPermissionSummary(perms);

  const handleSetPermission = (genderKey, allowed) => {
    onChange({
      ...perms,
      [genderKey]: allowed,
    });
  };

  return (
    <div className="border-t border-slate-100 pt-4 mt-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
          💬 Messaging Permissions by Gender
        </label>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${summary.badgeClass}`}
        >
          {summary.shortLabel}
        </span>
      </div>

      <p className="text-[11px] text-slate-400 font-medium mb-3">
        Choose whether Male users, Female users, or both are allowed or blocked from messaging someone under this plan.
      </p>

      <div
        className={`bg-slate-50 rounded-2xl border border-slate-200/60 ${
          compact ? "p-3 space-y-2.5" : "p-4 space-y-3"
        }`}
      >
        {GENDER_OPTIONS.map((item) => {
          const isAllowed = perms[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 bg-white px-3 py-2.5 rounded-xl border border-slate-200/60"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-600 text-xs">
                  <i className={item.icon}></i>
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {item.label}
                </span>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => handleSetPermission(item.key, true)}
                  aria-pressed={isAllowed}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                    isAllowed
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Allowed
                </button>
                <button
                  type="button"
                  onClick={() => handleSetPermission(item.key, false)}
                  aria-pressed={!isAllowed}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                    !isAllowed
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Blocked
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

