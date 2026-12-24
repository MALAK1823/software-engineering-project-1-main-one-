import { ICON_PATHS } from "./icons";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  const inner = ICON_PATHS[name] ?? ICON_PATHS["circle"] ?? "";
  return (
    <span className={`icon ${className}`.trim()} aria-hidden="true">
      <svg
        className="lucide"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: inner }}
      />
    </span>
  );
}
