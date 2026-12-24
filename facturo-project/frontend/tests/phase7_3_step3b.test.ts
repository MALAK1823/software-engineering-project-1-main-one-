import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
function read(p:string){ return fs.readFileSync(p,"utf8"); }

test("invoice wizard keeps 4-step structure and real draft API", () => {
  const s = read("src/app/(app)/invoices/new/page.tsx");
  for (const label of ["Informations","Travaux","Calculs","Validation"]) assert.match(s, new RegExp(label));
  assert.match(s, /\/api\/invoices/);
  assert.match(s, /Enregistrer .*brouillon|Enregistrer la version/);
  assert.match(s, /Soumettre pour validation/);
  assert.match(s, /action:\s*"SUBMIT"/);
  assert.doesNotMatch(s, /invoice_numbering\.bkfireValidated\s*=\s*true/);
});

test("invoice wizard does not invent BK FIRE rules", () => {
  const s = read("src/app/(app)/invoices/new/page.tsx");
  assert.match(s, /Aucune règle financière\/légale non validée|Aucun taux légal/);
  assert.match(s, /numérotation\/règles BK FIRE ne sont pas validées|BK FIRE à valider/);
  assert.match(s, /saisie manuelle/i); // advance recovery provisional
});

test("invoice detail shows real sections and keeps issuance blocked messaging", () => {
  const s = read("src/app/(app)/invoices/[id]/page.tsx");
  assert.match(s, /Informations de la facture/);
  assert.match(s, /Récapitulatif financier/);
  assert.match(s, /Détail des lignes/);
  assert.match(s, /Historique des statuts/);
  assert.match(s, /Paiements/);
  assert.match(s, /Avoirs/);
  assert.ok(s.includes("émission est bloquée") || s.includes("mission est bloqu"));
  assert.match(s, /\/api\/invoices\//);
});
