export function Logo() {
  return (
    <div className="logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/facturo-official-logo.png" alt="Facturo — Invoice Management Platform" />
    </div>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/facturo-official-logo.png" alt="Facturo" style={{ width: "100%", height: "auto" }} />
    </div>
  );
}
