"use client";

import { useEffect, useState } from "react";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";
import { useDemo } from "@/lib/store";

type SettingsMap = Record<string, any>;

export default function SettingsPage() {
  const { toast } = useDemo();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [original, setOriginal] = useState<SettingsMap>({});
  const [company, setCompany] = useState({ name: "", address: "", phone: "", email: "", nif: "", nis: "", rc: "", ai: "", rib: "" });
  const [tva, setTva] = useState("");
  const [advancePct, setAdvancePct] = useState("");
  const [prefix, setPrefix] = useState("");

  useEffect(() => { (async () => {
    const res = await apiFetch<{ settings: Array<{ key: string; value: any }> }>("/api/settings");
    if (!res.ok) { setError(res.error.message); setLoading(false); return; }
    const map = Object.fromEntries(res.data.settings.map(s => [s.key, s.value])) as SettingsMap;
    setOriginal(map);
    const c = (map.company || {}) as any;
    setCompany({
      name: c.name ?? "", address: c.address ?? "", phone: c.phone ?? "", email: c.email ?? "",
      nif: c.nif ?? "", nis: c.nis ?? "", rc: c.rc ?? "", ai: c.ai ?? "", rib: c.rib ?? "",
    });
    const d = (map.invoice_defaults || {}) as any;
    setTva(d.tvaRate == null ? "" : String(d.tvaRate));
    setAdvancePct(d.defaultAdvanceRecoveryPct == null ? "" : String(d.defaultAdvanceRecoveryPct));
    const n = (map.invoice_numbering || {}) as any;
    setPrefix(n.prefix ?? "");
    setLoading(false);
  })(); }, []);

  const save = async () => {
    setError(null);
    // Merge into existing objects; never invent/flip bkfireValidated.
    const companyValue = { ...(original.company || {}), ...company };
    const numberingValue = { ...(original.invoice_numbering || {}), prefix };
    // preserve critical validation flag and existing numbering mechanics
    if (original.invoice_numbering) {
      numberingValue.bkfireValidated = original.invoice_numbering.bkfireValidated === true;
      numberingValue.nextSeq = original.invoice_numbering.nextSeq;
      numberingValue.format = original.invoice_numbering.format ?? numberingValue.format;
      numberingValue.seqPadding = original.invoice_numbering.seqPadding ?? numberingValue.seqPadding;
      numberingValue.yearlyReset = original.invoice_numbering.yearlyReset ?? numberingValue.yearlyReset;
      numberingValue.assignmentTiming = original.invoice_numbering.assignmentTiming ?? numberingValue.assignmentTiming;
      numberingValue.notes = original.invoice_numbering.notes ?? numberingValue.notes;
    }
    const defaultsValue = { ...(original.invoice_defaults || {}) };
    defaultsValue.tvaRate = tva === "" ? null : Number(tva);
    defaultsValue.defaultAdvanceRecoveryPct = advancePct === "" ? null : Number(advancePct);
    // preserve existing unset/provisional fields; do not invent legal defaults

    const results = await Promise.all([
      apiFetch("/api/settings", { method: "PATCH", body: JSON.stringify({ key: "company", value: companyValue }) }),
      apiFetch("/api/settings", { method: "PATCH", body: JSON.stringify({ key: "invoice_numbering", value: numberingValue }) }),
      apiFetch("/api/settings", { method: "PATCH", body: JSON.stringify({ key: "invoice_defaults", value: defaultsValue }) }),
    ]);
    const failed = results.find(r => !r.ok);
    if (failed && !failed.ok) { setError(failed.error.message || "Erreur lors de l'enregistrement."); toast("Erreur lors de l'enregistrement.", true); return; }
    toast("Paramètres enregistrés.");
    // refresh originals
    const refreshed = await apiFetch<{ settings: Array<{ key: string; value: any }> }>("/api/settings");
    if (refreshed.ok) setOriginal(Object.fromEntries(refreshed.data.settings.map(s => [s.key, s.value])));
  };

  return (
    <>
      <Head title="Paramètres" sub="Configuration BK FIRE et sauvegarde locale" />
      <div className="card">
        <div className="note">Paramètres enregistrés en base de données. Les règles de numérotation, TVA/taxes et récupération d&apos;avance restent provisoires tant que BK FIRE ne les a pas validées.</div>
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div> : null}
        {!loading && (
          <>
            <h2 style={{ marginTop: 20 }}>Identité BK FIRE</h2>
            <div className="grid two">
              <div className="f"><label>Raison sociale</label><input id="cfg_name" value={company.name} onChange={e=>setCompany({...company,name:e.target.value})} /></div>
              <div className="f"><label>Adresse</label><input id="cfg_address" value={company.address} onChange={e=>setCompany({...company,address:e.target.value})} /></div>
              <div className="f"><label>Téléphone</label><input id="cfg_phone" value={company.phone} onChange={e=>setCompany({...company,phone:e.target.value})} /></div>
              <div className="f"><label>E-mail</label><input id="cfg_email" value={company.email} onChange={e=>setCompany({...company,email:e.target.value})} /></div>
            </div>

            <h2 style={{ marginTop: 24 }}>Identifiants légaux</h2>
            <div className="grid two">
              <div className="f"><label>NIF</label><input id="cfg_nif" value={company.nif} onChange={e=>setCompany({...company,nif:e.target.value})} /></div>
              <div className="f"><label>NIS</label><input id="cfg_nis" value={company.nis} onChange={e=>setCompany({...company,nis:e.target.value})} /></div>
              <div className="f"><label>RC</label><input id="cfg_rc" value={company.rc} onChange={e=>setCompany({...company,rc:e.target.value})} /></div>
              <div className="f"><label>AI</label><input id="cfg_ai" value={company.ai} onChange={e=>setCompany({...company,ai:e.target.value})} /></div>
            </div>

            <h2 style={{ marginTop: 24 }}>Coordonnées bancaires</h2>
            <div className="grid two">
              <div className="f" style={{ gridColumn: "1 / -1" }}><label>RIB</label><input id="cfg_rib" value={company.rib} onChange={e=>setCompany({...company,rib:e.target.value})} /></div>
            </div>

            <h2 style={{ marginTop: 24 }}>Facturation</h2>
            <div className="grid two">
              <div className="f"><label>Taux de TVA par défaut (%)</label><input id="cfg_tva" type="number" min={0} max={100} step="0.1" value={tva} onChange={e=>setTva(e.target.value)} /></div>
              <div className="f"><label>Récupération d&apos;avance par défaut (%)</label><input id="cfg_pct" type="number" min={0} max={100} step="0.1" value={advancePct} onChange={e=>setAdvancePct(e.target.value)} /></div>
              <div className="f"><label>Préfixe de numérotation</label><input id="cfg_prefix" value={prefix} onChange={e=>setPrefix(e.target.value)} /></div>
            </div>
            <p className="sm mu">La numérotation n&apos;est pas marquée validée BK FIRE (<code>bkfireValidated=false</code>). L&apos;émission de facture reste bloquée jusqu&apos;à validation explicite.</p>

            <div className="actions" style={{ marginTop: 22 }}>
              <button className="bp" onClick={save}>Enregistrer les paramètres</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
