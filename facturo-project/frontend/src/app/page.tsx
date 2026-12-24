"use client";

import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { ChartBars } from "@/components/ui/Bits";

const benefits = [
  ["folder-kanban", "Gestion centralisée des projets", "Clients, projets et contrats au même endroit."],
  ["file-text", "Facturation progressive simplifiée", "Situations de travaux et calculs guidés."],
  ["wallet", "Suivi des avances et règlements", "Avances récupérées, soldes à jour."],
  ["shield-check", "Validation et contrôle des factures", "Chaque facture est vérifiée et tracée."],
] as const;

const steps = [
  ["01", "Centralisez", "Retrouvez vos clients, projets et contrats."],
  ["02", "Préparez & validez", "Créez vos factures avec un circuit de validation clair."],
  ["03", "Suivez les règlements", "Gardez le contrôle sur vos avances et vos soldes."],
] as const;

export default function LandingPage() {
  const router = useRouter();
  const login = () => router.push("/login");
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <header className="lh">
        <Logo />
        <nav>
          <a href="#platform" onClick={(e) => { e.preventDefault(); scrollTo("platform"); }}>La plateforme</a>
          <a href="#features" onClick={(e) => { e.preventDefault(); scrollTo("features"); }}>Fonctionnalités</a>
        </nav>
        <button className="btn b" onClick={login}>Espace interne BK FIRE</button>
      </header>

      <main>
        <section className="hero" id="platform">
          <div>
            <span className="eyebrow">ESPACE INTERNE — BK FIRE</span>
            <h1 style={{ marginTop: 22 }}>Vos projets.<br />Vos factures.<br />Tout simplement.</h1>
            <p>La gestion de vos projets et de votre facturation, en toute simplicité.</p>
            <button className="bp" style={{ padding: "13px 24px" }} onClick={login}>Accéder à Facturo →</button>
            <p className="sm" style={{ fontSize: 12 }}>Accès réservé aux employés de BK FIRE</p>
            <span className="sm mu"><Icon name="layers" className="icon-sm" /> Clients, chantiers et finances : enfin réunis.</span>
          </div>

          <div className="prev">
            <div className="sm" style={{ color: "#aab7c6" }}>
              VUE D&apos;ENSEMBLE <span style={{ float: "right" }}>Novembre 2026</span>
            </div>
            <h2>L&apos;activité, en un coup d&apos;œil.</h2>
            <div className="m">
              <div>Projets actifs<b>3</b></div>
              <div>Total facturé<b>11,19 M DA</b></div>
              <div>Impayés<b>4,23 M DA</b></div>
            </div>
            <div className="sm">Évolution du facturé</div>
            <ChartBars values={[3, 4.1, 2.8, 6.3, 3.1, 6.8]} labels={["Juin", "Juil", "Août", "Sep", "Oct", "Nov"]} />
            <div className="inv-f">
              <div className="sm mu"><Icon name="file-text" className="icon-sm" /> Facture FAC-2026-011 <span className="b s2">Émise</span></div>
              <b style={{ fontSize: 22 }}>3 069 000 DA</b>
              <div className="sm mu">Net à payer</div>
            </div>
            <div className="sm" style={{ color: "#aab7c6", marginTop: 10, fontSize: 10 }}>Données d&apos;exemple — Aperçu illustratif, ne représentent pas des données réelles.</div>
          </div>
        </section>

        <section className="section" id="features">
          <span className="eyebrow">UNE PLATEFORME, QUATRE BÉNÉFICES</span>
          <h2>Moins de tâches. Plus de maîtrise.</h2>
          <div className="ben">
            {benefits.map(([icon, title, desc]) => (
              <div className="card" key={title}>
                <div className="featureicon"><Icon name={icon} className="icon-lg" /></div>
                <h3>{title}</h3>
                <div className="mu">{desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="section process">
          <h2>Un circuit clair, du chantier au règlement.</h2>
          <div className="processgrid">
            {steps.map(([n, title, desc]) => (
              <div key={n}>
                <span className="eyebrow">{n}</span>
                <h3 style={{ marginTop: 10 }}>{title}</h3>
                <p className="mu">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="lf">
          <div>
            <b>Facturo – BK FIRE</b>
            <br />© 2026 BK FIRE — Usage interne réservé aux employés.
          </div>
          <span>Prototype de démonstration</span>
        </footer>
      </main>
    </>
  );
}
