import React from "react";
import { FiMapPin } from "react-icons/fi";

/**
 * Compact distance pill for user profile cards.
 * Hidden when `distanceMeters` is null, undefined, or invalid.
 */
const DistanceBadge = ({ distanceMeters, className = "" }) => {
  if (distanceMeters === null || distanceMeters === undefined || distanceMeters === "") {
    return null;
  }

  const meters = Number(distanceMeters);
  if (!Number.isFinite(meters) || meters < 0) {
    return null;
  }

  const km = meters / 1000;
  const label = km < 1 ? "< 1 km away" : `${km.toFixed(1)} km away`;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap ${className}`}
      title={`${km.toFixed(1)} km away`}
    >
      <FiMapPin className="w-3 h-3 text-indigo-500 shrink-0" />
      <span>{label}</span>
    </span>
  );
};

export default DistanceBadge;

