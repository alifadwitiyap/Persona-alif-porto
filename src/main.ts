import { loadContent, renderContentError } from "./content/loadContent";
import "./styles/index.css";
import { initDepthFocus, initReticle } from "./ui";
import { initChoreography, initLenisScroll } from "./motion";
import { WebGLExperience } from "./webgl";

export async function bootstrap(): Promise<void> {
  try {
    const content = loadContent();
    window.dispatchEvent(new CustomEvent("portfolio:content-ready", { detail: content }));
    initChoreography(document, { reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    initDepthFocus(document);
    initReticle();
    const stage = document.querySelector<HTMLElement>(".stage");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const webgl = stage && !reducedMotion ? new WebGLExperience({ mount: stage }) : undefined;
    const scroll = initLenisScroll({ reducedMotion, onScroll: () => {
      if (!webgl) return;
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      webgl.setProgress(window.scrollY / range);
    }});
    webgl?.start();
    // Keep the proven legacy content renderer for the existing semantic shell.
    // The new WebGL and motion layers are additive and disposable.
    // @ts-expect-error JavaScript entry has no declaration file yet.
    await import("../js/main.js");
    window.addEventListener("pagehide", () => { scroll.destroy(); webgl?.destroy(); }, { once: true });
  } catch (error) {
    renderContentError(error);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => void bootstrap(), { once: true });
else void bootstrap();
