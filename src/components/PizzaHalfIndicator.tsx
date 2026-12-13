import type { PizzaHalf } from "@/lib/pizzaHalfPresentation";

export function PizzaHalfGlyph({ activeHalf, compact = false, className = "h-20 w-24 shrink-0" }: {activeHalf?: PizzaHalf; compact?: boolean; className?: string}) {
  return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <circle cx="60" cy="50" r="45" fill="#bd7739"/>
        <path d="M60 9 A41 41 0 0 0 60 91 Z" fill={activeHalf === 2 ? "#525252" : "#b91c1c"}/>
        <path d="M60 9 A41 41 0 0 1 60 91 Z" fill={activeHalf === 1 ? "#525252" : "#0369a1"}/>
        <line x1="60" y1="9" x2="60" y2="91" stroke="white" strokeWidth="2" strokeDasharray="4 3"/>
        {!compact && <><text x="39" y="56" fill="white" fontSize="16" fontWeight="bold" textAnchor="middle">1</text>
        <text x="81" y="56" fill="white" fontSize="16" fontWeight="bold" textAnchor="middle">2</text></>}
      </svg>
  );
}

// Mismo gráfico para combos, dos sabores y Arma Tu Pizza.
// Sin mitad activa (POS), ambas mitades se destacan simultáneamente.
export default function PizzaHalfIndicator({ activeHalf, theme = "dark", firstSelection, flavor = false }: {
  activeHalf?: PizzaHalf;
  theme?: "dark" | "light";
  firstSelection?: string;
  flavor?: boolean;
}) {
  const dark = theme === "dark";
  const label = activeHalf === 1
    ? flavor ? "Primer sabor" : "Primera mitad"
    : activeHalf === 2
      ? flavor ? "Segundo sabor" : "Segunda mitad"
      : "Mitad 1 · Mitad 2";
  return <div className="space-y-2">
    <div className="flex items-center justify-center gap-3" role="img" aria-label={label}>
      <PizzaHalfGlyph activeHalf={activeHalf}/>
      <div className="min-w-0 alento-ui-control">{label}</div>
    </div>
    {activeHalf === 2 && firstSelection && <div className={`rounded-xl border p-3 ${dark ? "border-emerald-400/30 bg-emerald-500/10" : "border-emerald-200 bg-emerald-50"}`} role="status">
      <p className={`alento-ui-control ${dark ? "text-emerald-300" : "text-emerald-800"}`}>{flavor ? "Primer sabor seleccionado" : "Primera mitad seleccionada"}</p>
      <p className="mt-1 break-words alento-ui-body">{firstSelection}</p>
    </div>}
  </div>;
}
