"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { useDemo } from "@/lib/store";
import { RN } from "@/data/demo";
import { apiFetch } from "@/lib/api-client";
import {
  IC,
  NAV,
  PL,
  breadcrumbKey,
  isAllowed,
  resolvePath,
  routeFor,
} from "./nav";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    user,
    theme,
    go,
    logout,
    toggleTheme,
    toast,
  } = useDemo();
  const [sdOpen, setSdOpen] = useState(false);
  const [pmOpen, setPmOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const pmRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (hydrated && !user) router.replace("/login");
  }, [hydrated, user, router]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (pmRef.current && !pmRef.current.contains(e.target as Node)) setPmOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  useEffect(() => {
    setSdOpen(false);
    setPmOpen(false);
  }, [pathname]);

  if (!hydrated || !user) return null;

  const resolved = resolvePath(pathname);
  const activeKey = breadcrumbKey(user.r, resolved.key);
  const nav = NAV[user.r] || [];
  const activeNav = nav.find((n) => n[0] === activeKey || (n[2] || []).includes(activeKey));
  const denied = !isAllowed(user.r, resolved.key);
  const nn = 0; // badge count requires live notifications endpoint; avoid demo-store count
  const label = PL[activeKey] || "Vue d’ensemble";

  const globalSearch = async (raw: string) => {
    const q = raw.trim();
    if (!q) {
      toast("Saisissez un terme de recherche.");
      return;
    }
    setSearching(true);
    const res = await apiFetch<{ results: Array<{ type: string; id: string; label: string; sub?: string }> }>(`/api/search?q=${encodeURIComponent(q)}`);
    setSearching(false);
    if (!res.ok) {
      toast(res.error.message || "Recherche impossible.", true);
      return;
    }
    const first = res.data.results[0];
    if (!first) {
      toast("Aucun résultat trouvé.", true);
      return;
    }
    if (first.type === "client") { go("client", first.id); return; }
    if (first.type === "invoice") { go("invoice", first.id); return; }
    if (first.type === "project") { go("project", first.id); return; }
    toast("Aucun résultat trouvé.", true);
  };

  const tabs =
    activeNav && activeNav[2] && activeNav[2].length >= 2 && !denied ? (
      <div className="tabs">
        {(activeNav[2] || []).map((s) => (
          <a
            key={s}
            href={routeFor(s)}
            className={s === activeKey ? "on" : ""}
            onClick={(e) => {
              e.preventDefault();
              go(s);
            }}
          >
            {PL[s]}
          </a>
        ))}
      </div>
    ) : null;

  return (
    <div className="app">
      <aside className={"side" + (sdOpen ? " show" : "")} id="sd">
        <Logo />
        <div className="ws">
          BK FIRE
          <br />
          <span className="mu sm">{RN[user.r]}</span>
        </div>
        <div className="navlabel">ESPACE DE GESTION</div>
        {nav.map((n) => (
          <a
            key={n[0]}
            href={routeFor(n[0])}
            className={n === activeNav ? "on" : ""}
            onClick={(e) => {
              e.preventDefault();
              go(n[0]);
            }}
          >
            <Icon name={IC[n[0]] || "circle"} />
            {n[1]}
          </a>
        ))}
        <div className="navlabel">MON ESPACE</div>
        <a
          href={routeFor("profile")}
          onClick={(e) => {
            e.preventDefault();
            go("profile");
          }}
        >
          <Icon name="user-round" /> Mon profil
        </a>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            toast("Contactez votre administrateur BK FIRE");
          }}
        >
          <Icon name="life-buoy" /> Aide &amp; assistance
        </a>
        <div className="sidebottom">
          <div className="secure">
            <Icon name="shield-check" /> Votre espace sécurisé
            <p>Les données sont accessibles selon votre rôle.</p>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              logout();
            }}
          >
            <Icon name="log-out" /> Se déconnecter
          </a>
        </div>
      </aside>
      <div className="main">
        <div className="top">
          <button
            type="button"
            className="burger"
            aria-label="Ouvrir le menu"
            onClick={() => setSdOpen((v) => !v)}
          >
            <Icon name="menu" />
          </button>
          <b className="sm mu">
            Espace de gestion &nbsp; / &nbsp; {label}
          </b>
          <span className="sp"></span>
          <input
            className="topsearch"
            placeholder={searching ? "Recherche..." : "Rechercher clients, projets, factures…"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void globalSearch(search);
            }}
          />
          <button
            type="button"
            className="icon-btn nb"
            aria-label="Notifications"
            title="Notifications"
            onClick={() => go("notifs")}
          >
            <Icon name="bell" />
            {nn ? <b>{nn}</b> : null}
          </button>
          <button
            type="button"
            className="icon-btn"
            id="themeBtn"
            aria-label="Changer le thème"
            title="Mode clair / sombre"
            onClick={toggleTheme}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          <div className="pm" ref={pmRef}>
            <div
              className="userbox"
              onClick={() => setPmOpen((v) => !v)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setPmOpen((v) => !v);
              }}
            >
              <div className="av">
                {user.n
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </div>
              <div>
                <b className="sm">{user.n}</b>
                <small>{RN[user.r]}</small>
              </div>
            </div>
            <div className={"menu" + (pmOpen ? " show" : "")} id="pmn">
              <div className="sm mu" style={{ padding: "6px 10px" }}>
                {user.n}
              </div>
              <a
                href={routeFor("profile")}
                onClick={(e) => {
                  e.preventDefault();
                  go("profile");
                }}
              >
                Mon profil
              </a>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                }}
              >
                Se déconnecter
              </a>
              
            </div>
          </div>
        </div>
        <div className="pg">
          {tabs}
          {denied ? (
            <div className="card empty">
              <h1>Accès refusé</h1>
              <p>
                Votre rôle ({RN[user.r]}) n’autorise pas cette page. Tentative enregistrée.
              </p>
              <button type="button" className="bp" onClick={() => go("dash")}>
                Retour à mon espace
              </button>
            </div>
          ) : (
            children
          )}
          <div className="pgfoot">Facturo · BK FIRE — Espace professionnel interne</div>
        </div>
      </div>
    </div>
  );
}
