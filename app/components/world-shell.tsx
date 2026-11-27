import { profile } from "../portfolio";
import { sitePath } from "../site-path";
import s from "./interactive-world-prototype.module.css";
import MobileNavigation from "./mobile-navigation";

function NavigationLinks() {
  return <>
    <a href={sitePath("/#world")}>Explore</a>
    <a href={sitePath("/projects/")}>Projects</a>
    <a href={sitePath("/publications/")}>Publications</a>
    <a href={sitePath("/#experience")}>Experience</a>
    <a href={sitePath("/#contact")}>Contact</a>
  </>;
}

export function WorldHeader() {
  return (
    <header className={s.header}>
      <a href={sitePath("/#top")} className={s.brand}>Zhipan Xu</a>
      <nav className={s.desktopNavigation} aria-label="Main navigation">
        <NavigationLinks />
        <a href={profile.cv} download>Résumé ↗</a>
      </nav>
      <a className={s.mobileResume} href={profile.cv} download>Résumé ↗</a>
      <MobileNavigation><NavigationLinks /></MobileNavigation>
    </header>
  );
}

export function WorldFooter() {
  return (
    <footer className={s.footer}>
      <span>Zhipan Xu <span lang="zh">许知攀</span></span>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
