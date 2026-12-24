"use client";

import { Head, Tbl } from "@/components/ui/Bits";
import { ROLE_PERMISSIONS, type Permission, type RoleKey } from "@/lib/rbac-rules";

type Row = { label: string; roles: RoleKey[]; needs: Permission[]; mode?: "all" | "any" };

const ROWS: Row[] = [
  { label: "Clients & projets (lecture)", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["clients:read", "projects:read"], mode: "all" },
  { label: "Créer / modifier clients, projets, factures (préparation)", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["invoices:write"], mode: "any" },
  { label: "Valider / émettre des factures", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["invoices:validate", "invoices:issue"], mode: "any" },
  { label: "Données financières / rapports", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["payments:read", "reports:read"], mode: "any" },
  { label: "Documents / chantier", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["documents:read"], mode: "any" },
  { label: "Gestion des comptes / paramètres", roles: ["resp", "prep", "val", "chan", "adm"], needs: ["users:write", "settings:write"], mode: "any" },
];

const ROLE_COLS: RoleKey[] = ["resp", "prep", "val", "chan", "adm"];

function has(role: RoleKey, needs: Permission[], mode: "all" | "any" = "any") {
  const perms = ROLE_PERMISSIONS[role] as readonly string[];
  return mode === "all" ? needs.every((p) => perms.includes(p)) : needs.some((p) => perms.includes(p));
}

export default function RolesPage() {
  return (
    <>
      <Head title="Rôles et permissions" sub="Matrice provisoire reflétant le mapping technique actuellement appliqué côté serveur" />
      <div className="card">
        <Tbl
          h={["Droit", "Resp.", "Prépar.", "Valid.", "Chantier", "Admin"]}
          rows={ROWS.map((r) => ({
            c: [
              r.label,
              ...ROLE_COLS.map((role) => has(role, r.needs, r.mode) ? <span key={role} style={{ color: "var(--ok)" }}>■</span> : <span key={role} className="mu">—</span>),
            ],
          }))}
        />
        <p className="sm mu" style={{ marginTop: 10 }}>
          Matrice provisoire (non contractuelle) générée à partir du mapping RBAC réellement appliqué par le serveur.
          Elle ne constitue pas une validation BK FIRE des responsabilités métier. Toute modification de périmètre
          nécessite une décision BK FIRE validée puis une mise à jour du mapping serveur.
        </p>
        <p className="sm mu" style={{ marginTop: 6 }}>
          Référence technique actuelle : contrôle serveur par permissions (ex. factures, paiements, documents, utilisateurs, paramètres, audit).
        </p>
      </div>
    </>
  );
}
