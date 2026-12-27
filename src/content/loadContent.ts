import site from "./site.json";
import profile from "./profile.json";
import hallOfFame from "./hall-of-fame.json";
import skills from "./skills.json";
import experience from "./experience.json";
import projects from "./projects.json";
import sectionMoods from "./section-moods.json";

export type Content = {
  site: typeof site;
  profile: typeof profile;
  hallOfFame: typeof hallOfFame;
  skills: typeof skills;
  experience: typeof experience;
  projects: typeof projects;
  sectionMoods: typeof sectionMoods;
};

const domains = { site, profile, "hall-of-fame": hallOfFame, skills, experience, projects, "section-moods": sectionMoods } as const;
const required = (value: unknown, path: string, domain: string): void => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`[content:${domain}] ${path} must be an object`);
};
const text = (value: unknown, path: string, domain: string) => {
  if (typeof value !== "string" || !value.trim()) throw new Error(`[content:${domain}] ${path} must be a non-empty string`);
};
const list = (value: unknown, path: string, domain: string): void => {
  if (!Array.isArray(value)) throw new Error(`[content:${domain}] ${path} must be an array`);
};
const uniqueIds = (value: unknown[], domain: string) => {
  const ids = value.map((item, index) => {
    required(item, `/${index}`, domain);
    const record = item as Record<string, unknown>;
    text(record.id, `/${index}/id`, domain);
    return record.id;
  });
  if (new Set(ids).size !== ids.length) throw new Error(`[content:${domain}] /id values must be unique`);
};

export function validateContent(): Content {
  required(site, "/", "site");
  text(site.title, "/title", "site"); text(site.description, "/description", "site"); text(site.url, "/url", "site");
  list(site.navigation, "/navigation", "site");
  required(profile, "/", "profile"); text(profile.name, "/name", "profile"); text(profile.role, "/role", "profile"); list(profile.bio, "/bio", "profile");
  required(profile.portrait, "/portrait", "profile"); text(profile.portrait.src, "/portrait/src", "profile"); text(profile.portrait.alt, "/portrait/alt", "profile");
  list(profile.links, "/links", "profile"); profile.links.forEach((link, i) => { required(link, `/${i}`, "profile"); text(link.href, `/${i}/href`, "profile"); });
  list(hallOfFame.awards, "/awards", "hall-of-fame"); list(hallOfFame.publications, "/publications", "hall-of-fame");
  list(skills, "/", "skills"); uniqueIds(skills, "skills"); skills.forEach((item, i) => { required(item, `/${i}`, "skills"); text(item.label, `/${i}/label`, "skills"); text(item.group, `/${i}/group`, "skills"); });
  list(experience, "/", "experience"); uniqueIds(experience, "experience");
  list(projects, "/", "projects"); uniqueIds(projects, "projects"); projects.forEach((project, i) => { required(project, `/${i}`, "projects"); text(project.name, `/${i}/name`, "projects"); text(project.description, `/${i}/description`, "projects"); text(project.repoUrl, `/${i}/repoUrl`, "projects"); });
  list(sectionMoods, "/", "section-moods"); uniqueIds(sectionMoods, "section-moods");
  const expected = ["hero", "identity-file", "hall-of-fame", "skill-arsenal", "mission-log", "case-files", "open-channel"];
  if (sectionMoods.map((m) => m.id).join("|") !== expected.join("|")) throw new Error(`[content:section-moods] /id must cover ${expected.join(", ")} in document order`);
  return freeze({ site, profile, hallOfFame, skills, experience, projects, sectionMoods });
}

function freeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value as Record<string, unknown>).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const content = validateContent();
export function loadContent(): Content { return content; }

export function renderContentError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  if (import.meta.env?.DEV && typeof document !== "undefined") {
    const panel = document.createElement("pre");
    panel.setAttribute("role", "alert"); panel.className = "content-error"; panel.textContent = `Content validation failed\n${message}`;
    document.body.prepend(panel);
  }
}

