import type { ReactNode } from "react";
import { SC, due, fmt, net, type DemoState, type Invoice } from "@/data/demo";

export function B({ st }: { st: string }) {
  return <span className={`b s${SC[st] ?? 0}`}>{st}</span>;
}

export function Kpi({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className={"card kpi " + (/impay/i.test(label) ? "warn" : "")}>
      <div className="l">{label}</div>
      <div className="v">{value}</div>
      <div className="l">{sub || ""}</div>
    </div>
  );
}

export function Prog({ p }: { p: number }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <div className="bar">
        <i style={{ width: `${p}%` }}></i>
      </div>
      {p}%
    </div>
  );
}

export function Head({
  title,
  sub,
  action,
  bc,
}: {
  title: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  bc?: ReactNode;
}) {
  return (
    <div className="hd">
      <div>
        {bc ? <div className="bc">{bc}</div> : null}
        <h1>{title}</h1>
        <div className="mu">{sub || ""}</div>
      </div>
      <div>{action || ""}</div>
    </div>
  );
}

export function Empty({ children = "Aucun résultat pour ce filtre." }: { children?: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function ChartBars({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(...values);
  return (
    <div className="chart">
      {values.map((x, i) => (
        <div key={i}>
          <i className={i === values.length - 1 ? "o" : ""} style={{ height: `${(x / max) * 155}px` }}></i>
          {labels[i]}
        </div>
      ))}
    </div>
  );
}

export type TblRow = { go?: () => void; c: ReactNode[] };

export function Tbl({
  h,
  rows,
  empty = "Aucun résultat pour ce filtre.",
}: {
  h: ReactNode[];
  rows: TblRow[];
  empty?: ReactNode;
}) {
  if (!rows.length) return <div className="empty">{empty}</div>;
  return (
    <div className="tw">
      <table>
        <thead>
          <tr>
            {h.map((x, i) => (
              <th key={i}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.go ? "c" : undefined} onClick={r.go}>
              {r.c.map((x, j) => (
                <td key={j}>{x}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const IH = ["N°", "Projet", "Date", "Net à payer", "Statut"];

export function invRows(db: DemoState, list: Invoice[], go: (page: string, arg?: string | number) => void): TblRow[] {
  return list.map((i) => ({
    go: () => go("invoice", i.id),
    c: [
      <b key="id">{i.id}</b>,
      db.PR[i.p]?.n || "",
      i.date,
      fmt(net(db, i)),
      <B key="st" st={i.st} />,
    ],
  }));
}

export { due };
