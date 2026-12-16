export const DEFAULT_MESSAGING_PERMISSIONS = Object.freeze({
  male: true,
  female: true,
});

export const MESSAGING_GENDER_BLOCKED_CODE = "MESSAGING_GENDER_BLOCKED";

export const normalizeMessagingPermissions = (raw) => {
  if (raw === undefined || raw === null || raw === "") {
    return { ...DEFAULT_MESSAGING_PERMISSIONS };
  }

  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return { ...DEFAULT_MESSAGING_PERMISSIONS };
    }
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ...DEFAULT_MESSAGING_PERMISSIONS };
  }

  return {
    male: value.male !== false && value.male !== "false" && value.male !== 0,
    female: value.female !== false && value.female !== "false" && value.female !== 0,
  };
};

export const getMessagingPermissionSummary = (raw) => {
  const perms = normalizeMessagingPermissions(raw);
  if (perms.male && perms.female) {
    return {
      key: "both_allowed",
      label: "Both Allowed (Male & Female)",
      shortLabel: "Both Allowed",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      permissions: perms,
    };
  }
  if (perms.male && !perms.female) {
    return {
      key: "male_only",
      label: "Male Allowed • Female Blocked",
      shortLabel: "Male Only",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      permissions: perms,
    };
  }
  if (!perms.male && perms.female) {
    return {
      key: "female_only",
      label: "Female Allowed • Male Blocked",
      shortLabel: "Female Only",
      badgeClass: "bg-pink-50 text-[#FF2A6D] border-pink-200",
      permissions: perms,
    };
  }
  return {
    key: "both_blocked",
    label: "Both Blocked (Male & Female)",
    shortLabel: "Both Blocked",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    permissions: perms,
  };
};

export const evaluateMessagingPermission = (messagingPermissions, userGender) => {
  const perms = normalizeMessagingPermissions(messagingPermissions);
  const normalizedGender = String(userGender ?? "").trim().toLowerCase();

  if (normalizedGender === "male") {
    return {
      allowed: perms.male,
      reason: perms.male
        ? null
        : "Male users are blocked from sending messages under your current subscription plan.",
      permissions: perms,
    };
  }

  if (normalizedGender === "female") {
    return {
      allowed: perms.female,
      reason: perms.female
        ? null
        : "Female users are blocked from sending messages under your current subscription plan.",
      permissions: perms,
    };
  }

  if (!perms.male && !perms.female) {
    return {
      allowed: false,
      reason: "Messaging is blocked for all users under your current subscription plan.",
      permissions: perms,
    };
  }

  return {
    allowed: true,
    reason: null,
    permissions: perms,
  };
};

