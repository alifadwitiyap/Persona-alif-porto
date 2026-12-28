const STAGE_NAMES = ["Problem", "Role", "Approach", "Proof", "Outcome"];

/** Stable dossier hash contract shared by cards, modal routing, and other lanes. */
export function dossierSlug(id) {
  return String(id ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function dossierHash(id) {
  const slug = dossierSlug(id);
  return slug ? `#case-files/${encodeURIComponent(slug)}` : "#case-files";
}

export function dossierIdFromHash(hash) {
  const match = /^#case-files\/([^/?#]+)$/i.exec(String(hash ?? ""));
  return match ? decodeURIComponent(match[1]) : "";
}

/** Normalize JSON caseFile data into the fixed internal order and UI labels. */
export function caseFileStages(caseFile, ui = {}) {
  const cf = caseFile && typeof caseFile === "object" ? caseFile : {};
  const proof = Array.isArray(cf.proof) ? cf.proof.filter((item) => item && item.url) : [];
  return STAGE_NAMES.map((internalLabel) => {
    const key = internalLabel.toLowerCase();
    const value = internalLabel === "Proof" ? proof : cf[key];
    const statusKey = cf.status?.[key] || (value && (Array.isArray(value) ? value.length : true) ? "verified" : "unavailable");
    return {
      label: ui.caseLabels?.[key] || "",
      value,
      status: ui.caseStatus?.[statusKey] || "",
      internalLabel,
    };
  });
}

export function validateCaseFileStages(caseFile) {
  return caseFileStages(caseFile).map((stage) => stage.internalLabel).join("|") === STAGE_NAMES.join("|");
}

export { STAGE_NAMES };
