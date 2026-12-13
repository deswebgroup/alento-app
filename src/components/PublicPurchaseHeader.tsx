"use client";

function Progress({
  current,
  total,
  title,
}: {
  current: number;
  total: number;
  title: string;
}) {
  const safeTotal = Math.max(1, total);
  const percent = Math.min(100, Math.max(0, ((current + 1) / safeTotal) * 100));

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="truncate alento-ui-micro text-white/70">
          Paso {Math.min(current + 1, safeTotal)} de {safeTotal} · {title}
        </span>
        <span className="shrink-0 text-[10px] font-black text-[#ff454b]">
          {Math.round(percent)}%
        </span>
      </div>
      <div role="progressbar" aria-label="Progreso de compra" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.10]">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#e21a22,#ff3941)] transition-all duration-300"
          style={{ width: String(percent) + "%" }}
        />
      </div>
    </div>
  );
}

export default function PublicPurchaseHeader({name, current, total, title, onClose}: {name:string; current:number; total:number; title:string; onClose:()=>void}) {
  return (
        <header className="shrink-0 border-b border-white/[0.08] px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="alento-ui-label uppercase tracking-[0.18em] text-[#ff454b]">
                Compra asistida
              </p>
              <h2 className="mt-1.5 truncate text-[23px] font-black tracking-[-0.035em] text-white sm:text-[26px]">
                {name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.055] text-[18px] text-white/65 transition hover:bg-white/[0.09] hover:text-white"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>

          <div className="mt-4">
            <Progress current={current} total={total} title={title} />
          </div>
        </header>
  );
}
