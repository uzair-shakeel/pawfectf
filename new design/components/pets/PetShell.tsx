import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { ReactNode } from "react";

export function PetShell({ children, petId }: { children: ReactNode; petId: string }) {
  return (
    <>
      <a className={"skip-link"} href={"/pets/"+petId+"/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <nav className={"mobile-bottom-nav"} aria-label={"Skróty"}>
        <a href={"/pets/"} aria-current={"page"}>
          <i data-lucide={"paw-print"}></i>
          {"Adoptuj"}
        </a>
        <a href={"/missing/"}>
          <i data-lucide={"search"}></i>
          {"Zaginione"}
        </a>
        <a href={"/saved/"}>
          <i data-lucide={"heart"}></i>
          {"Zapisane"}
        </a>
        <a href={"/dashboard/"}>
          <i data-lucide={"user-round"}></i>
          {"Konto"}
        </a>
      </nav>
      <dialog id={"modal"} className={"modal"}>
        <div className={"modal-top"}>
          <span className={"modal-brand"}>{"rafraf."}</span>
          <button
            className={"icon-button"}
            id={"modal-close"}
            aria-label={"Zamknij okno"}
          >
            <i data-lucide={"x"}></i>
          </button>
        </div>
        <div id={"modal-content"}></div>
      </dialog>
      <div className={"toast"} id={"toast"} role={"status"} hidden={true}></div>
    </>
  );
}
