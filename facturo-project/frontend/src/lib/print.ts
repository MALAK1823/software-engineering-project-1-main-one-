import {
  agingRows,
  creditTotal,
  due,
  escapeHtml,
  fmt,
  net,
  ttc,
  type DemoState,
  type Invoice,
} from "@/data/demo";

export function frenchWords(input: number): string {
  const units = [
    "zéro",
    "un",
    "deux",
    "trois",
    "quatre",
    "cinq",
    "six",
    "sept",
    "huit",
    "neuf",
    "dix",
    "onze",
    "douze",
    "treize",
    "quatorze",
    "quinze",
    "seize",
  ];
  let n = Math.round(Math.abs(+input || 0));
  if (n < 17) return units[n];
  if (n < 20) return "dix-" + units[n - 10];
  if (n < 100) {
    const t = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "", "quatre-vingt"];
    const a = Math.floor(n / 10);
    const b = n % 10;
    return t[a] + (b ? (b === 1 ? " et un" : "-" + units[b]) : a === 8 ? "s" : "");
  }
  if (n < 1000) {
    const a = Math.floor(n / 100);
    const b = n % 100;
    return (a === 1 ? "cent" : units[a] + " cent") + (b ? " " + frenchWords(b) : a > 1 ? "s" : "");
  }
  if (n < 1e6) {
    const a = Math.floor(n / 1000);
    const b = n % 1000;
    return (a === 1 ? "mille" : frenchWords(a) + " mille") + (b ? " " + frenchWords(b) : "");
  }
  const a = Math.floor(n / 1e6);
  const b = n % 1e6;
  return (a === 1 ? "un" : frenchWords(a)) + " million" + (a > 1 ? "s" : "") + (b ? " " + frenchWords(b) : "");
}

const f = escapeHtml;

export function invoicePrintHtml(db: DemoState, id: string): string | null {
  const i = db.INV.find((x) => x.id === id);
  if (!i) return null;
  const p = db.PR[i.p] || ({ n: "", c: 0 } as unknown as DemoState["PR"][number]);
  const m = db.CLIENT_META[p.c] || {};
  const co = db.cfg.company || ({} as DemoState["cfg"]["company"]);
  const lines = i.lines || [{ d: "Travaux facturés", q: 1, unit: "U", p: i.ht }];
  const ht = +i.ht || 0;
  const rate = i.taxExempt ? 0 : +i.tva || 0;
  const tax = (ht * rate) / 100;
  const ttcVal = ht + tax;
  const credits = db.CREDITS.filter((c) => c.invoice === i.id).reduce((a, c) => a + (+c.amount || 0), 0);
  const netVal = Math.max(0, ttcVal - (+i.rec || 0) - credits);
  const draft = !["Validée", "Émise", "Partiellement payée", "Payée"].includes(i.st);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${f(i.id)}</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10pt Arial;color:#263a34;margin:0}.head{display:flex;justify-content:space-between;border-bottom:4px solid #F94D0A;padding-bottom:12px}.logo{max-width:165px;max-height:65px;object-fit:contain}.placeholder{border:1px dashed #888;padding:20px;color:#777}.company{text-align:right;line-height:1.5;font-size:9pt}.company b{font-size:14pt;color:#174B40}.title{display:flex;justify-content:space-between;margin:18px 0}.title h1{color:#174B40;margin:0;font-size:24pt}.watermark{position:fixed;top:42%;left:15%;font-size:65pt;color:#d33;opacity:.12;transform:rotate(-28deg);font-weight:bold}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.box{border:1px solid #ccd8d2;padding:10px;min-height:90px}.box h3{margin:0 0 7px;color:#174B40;font-size:9pt}table{width:100%;border-collapse:collapse;margin-top:15px}th{background:#174B40;color:white}td,th{border:1px solid #d4ddd8;padding:8px;text-align:left}td.r,th.r{text-align:right}.tot{width:55%;margin:12px 0 0 auto}.tot div{display:flex;justify-content:space-between;padding:5px;border-bottom:1px solid #ddd}.tot .net{background:#174B40;color:white;font-weight:bold;font-size:12pt}.words{border:1px solid #ccd8d2;padding:9px;margin-top:14px}.sign{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:36px}.sign div{border:1px solid #ccd8d2;height:85px;padding:8px;font-weight:bold}.foot{position:fixed;bottom:-8mm;text-align:center;width:100%;font-size:8pt;color:#68756f}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}@media screen{body{max-width:210mm;margin:20px auto;padding:14mm;box-shadow:0 0 20px #0002}}</style></head><body>${draft ? '<div class="watermark">BROUILLON</div>' : ""}<div class="head">${co.logo ? `<img class="logo" src="${co.logo}">` : '<div class="placeholder">LOGO BK FIRE</div>'}<div class="company"><b>${f(co.name || "BK FIRE")}</b><br>${f(co.address || "Adresse à renseigner")}<br>${f(co.phone || "")} · ${f(co.email || "")}<br>NIF ${f(co.nif || "—")} · NIS ${f(co.nis || "—")}<br>RC ${f(co.rc || "—")} · AI ${f(co.ai || "—")}<br>RIB ${f(co.rib || "—")}</div></div><div class="title"><h1>FACTURE</h1><b>${f(i.st)}</b></div><div class="grid"><div class="box"><h3>CLIENT</h3><b>${f(db.CL[p.c] || "—")}</b><br>${f(db.CI[p.c] || "")}<br>${f(m.address || "")}<br>NIF ${f(m.legal?.nif || "—")} · NIS ${f(m.legal?.nis || "—")}<br>RC ${f(m.legal?.rc || "—")} · AI ${f(m.legal?.ai || "—")}</div><div class="box"><h3>RÉFÉRENCES</h3>N° ${f(i.id)}<br>Date ${f(i.date || "—")} · Échéance ${f(i.dueDate || "—")}<br>Projet ${f(p.n || "—")}<br>Contrat ${f(p.contractRef || "—")}<br>Situation ${f(i.situation || "—")} · Type ${f(i.ty || "—")}</div></div><table><thead><tr><th>Désignation</th><th class="r">Qté</th><th>Unité</th><th class="r">PU HT</th><th class="r">Montant HT</th></tr></thead><tbody>${lines
    .map(
      (x) =>
        `<tr><td>${f(x.d)}</td><td class="r">${+x.q || 0}</td><td>${f(x.unit || "U")}</td><td class="r">${fmt(x.p)}</td><td class="r">${fmt((+x.q || 0) * (+x.p || 0))}</td></tr>`
    )
    .join("")}</tbody></table><div class="tot"><div><span>Total HT</span><b>${fmt(ht)}</b></div><div><span>TVA ${rate}%</span><b>${fmt(tax)}</b></div><div><span>Total TTC</span><b>${fmt(ttcVal)}</b></div>${i.stampDuty ? `<div><span>Droit de timbre</span><b>${fmt(i.stampDuty)}</b></div>` : ""}${i.withholding ? `<div><span>Retenue de garantie</span><b>${fmt(i.withholding)}</b></div>` : ""}<div><span>Récupération avance</span><b>− ${fmt(i.rec || 0)}</b></div><div><span>Avoirs</span><b>− ${fmt(credits)}</b></div><div class="net"><span>NET À PAYER</span><b>${fmt(netVal)}</b></div></div><div class="words"><b>Arrêtée la présente facture à la somme de :</b><br>${f(frenchWords(netVal))} dinars algériens.</div><p><b>Conditions :</b> ${f(p.paymentTerms || db.cfg.paymentTerms)}<br><b>Coordonnées bancaires :</b> ${f(co.rib || "À renseigner")}</p><div class="sign"><div>Cachet et signature BK FIRE</div><div>Bon pour accord client (optionnel)</div></div><div class="foot">BK FIRE · Document de facturation interne · Page 1 / 1</div></body></html>`;
}

export function openPrint(html: string) {
  let fr = document.getElementById("facturo-print") as HTMLIFrameElement | null;
  fr?.remove();
  fr = document.createElement("iframe");
  fr.id = "facturo-print";
  fr.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0";
  document.body.appendChild(fr);
  fr.srcdoc = html;
  fr.onload = () => {
    fr?.contentWindow?.focus();
    fr?.contentWindow?.print();
  };
}

export function printReportHtml(db: DemoState, active: Invoice[]): string {
  const sum = (fn: (i: Invoice) => number) => active.reduce((v, i) => v + fn(i), 0);
  const rows = agingRows(db, active);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Rapport Facturo — BK FIRE</title><style>body{font:13px Arial;padding:32px;color:#174B40}h1,h2{color:#174B40}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{padding:9px;border-bottom:1px solid #ddd;text-align:left}.k{display:flex;gap:18px;flex-wrap:wrap}.k div{padding:12px;border:1px solid #ddd;border-radius:8px;min-width:150px}.muted{color:#687586}@media print{button{display:none}}</style></head><body><h1>FACTURO · BK FIRE</h1><p class="muted">Rapport financier interne · ${new Date().toLocaleDateString("fr-FR")}</p><div class="k"><div>Net facturé<br><b>${fmt(sum((i) => net(db, i)))}</b></div><div>Encaissé<br><b>${fmt(sum((i) => i.paid || 0))}</b></div><div>Reste dû<br><b>${fmt(sum((i) => due(db, i)))}</b></div><div>Avances récupérées<br><b>${fmt(sum((i) => i.rec || 0))}</b></div></div><h2>Ancienneté des impayés</h2><table><tr><th>Tranche</th><th>Montant</th></tr>${rows.map((x) => `<tr><td>${x.label}</td><td>${fmt(x.amount)}</td></tr>`).join("")}</table><h2>Factures et soldes</h2><table><tr><th>Facture</th><th>Projet</th><th>Échéance</th><th>Statut</th><th>Reste dû</th></tr>${active.map((i) => `<tr><td>${i.id}</td><td>${db.PR[i.p]?.n || ""}</td><td>${i.dueDate || "—"}</td><td>${i.st}</td><td>${fmt(due(db, i))}</td></tr>`).join("")}</table><p class="muted">Document de suivi interne. Les taux fiscaux et règles contractuelles restent à confirmer selon les pièces applicables.</p></body></html>`;
}

export function exportCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"').join(";"))
    .join("\n");
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function invoiceExportRows(db: DemoState, list: Invoice[]) {
  return [
    [
      "Facture",
      "Client",
      "Projet",
      "Contrat",
      "Situation",
      "Type",
      "Date",
      "Échéance",
      "HT",
      "TVA",
      "Exonérée",
      "TTC",
      "Récupération avance",
      "Avoirs",
      "Net à payer",
      "Réglé",
      "Reste",
      "Statut",
    ],
    ...list.map((i) => [
      i.id,
      db.CL[db.PR[i.p]?.c] || "",
      db.PR[i.p]?.n || "",
      db.PR[i.p]?.contractRef || "",
      i.situation || "",
      i.ty,
      i.date,
      i.dueDate || "",
      i.ht,
      i.taxExempt ? 0 : i.tva || 0,
      i.taxExempt ? "Oui" : "Non",
      ttc(i),
      i.rec,
      creditTotal(db, i),
      net(db, i),
      i.paid,
      due(db, i),
      i.st,
    ]),
  ];
}
