import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import mandala from "@/assets/web/group/rf-mandala.webp";
import { GROUP, type GroupCompany } from "@/content/site";
import { EASE_GLASS } from "@/lib/motion";
import { LITE } from "@/lib/perf";
import { LineReveal, FadeIn } from "@/components/fx/Reveal";

/* ---------------------------------------------------------------------------
   Geometria da Mandala oficial (rf-mandala.webp, 1000 × 1000).
   Medida por scripts/build_mandala.py: centro (500, 500), raio externo 498,
   disco branco central com raio 249,8; fatias de 72° a partir do topo.
   --------------------------------------------------------------------------- */
const C = 500;
const R_OUT = 501; // um pouco além da borda: o recorte não corta a suavização da imagem
const R_IN = 250.5;
const POP = 22; // deslocamento da fatia ativa, em unidades do viewBox
const NUDGE = 10; // deslocamento no hover

/* Palco (quadrado): a mandala ocupa MANDALA% da largura; os círculos ficam por fora. */
const MANDALA = 62;
const DOT = 14.5;
const CY = 46; // centro vertical do conjunto (%), compensa o círculo de baixo
const RING = MANDALA / 2 + 3.2 + DOT / 2;

const rad = (deg: number) => (deg * Math.PI) / 180;

function sector(mid: number) {
  const a0 = rad(mid - 36);
  const a1 = rad(mid + 36);
  const p = (r: number, a: number) => `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(R_OUT, a0)} A${R_OUT} ${R_OUT} 0 0 1 ${p(R_OUT, a1)} L${p(R_IN, a1)} A${R_IN} ${R_IN} 0 0 0 ${p(R_IN, a0)}Z`;
}

const PATHS = GROUP.map((g) => sector(g.angle));

/** Uma fatia da Mandala: a própria imagem oficial, recortada no ângulo da empresa. */
function Wedge({
  g,
  d,
  active,
  dimmed,
  hovered,
  onSelect,
  onHover,
}: {
  g: GroupCompany;
  d: string;
  active: boolean;
  dimmed: boolean;
  hovered: boolean;
  onSelect: () => void;
  onHover: (on: boolean) => void;
}) {
  const off = active ? POP : hovered ? NUDGE : 0;
  const dx = Math.cos(rad(g.angle)) * off;
  const dy = Math.sin(rad(g.angle)) * off;
  return (
    <g
      onClick={onSelect}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover(true)}
      onPointerLeave={() => onHover(false)}
      data-cursor={g.short}
      style={{
        cursor: "pointer",
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`,
        opacity: dimmed ? 0.36 : 1,
        transition: LITE
          ? "transform .35s ease-out, opacity .3s"
          : "transform .6s cubic-bezier(.2,.8,.2,1), opacity .45s",
      }}
    >
      <image href={mandala} width={1000} height={1000} clipPath={`url(#rfg-w-${g.id})`} />
      <path
        d={d}
        fill="transparent"
        stroke={active ? "rgba(255,255,255,.95)" : "transparent"}
        strokeWidth={4}
        strokeLinejoin="round"
        style={{ transition: "stroke .3s" }}
      />
    </g>
  );
}

/** Círculo na cor da empresa, com o ícone simplificado da Mandala. Clique mostra as informações. */
function Dot({
  g,
  i,
  active,
  dimmed,
  hovered,
  onSelect,
  onHover,
}: {
  g: GroupCompany;
  i: number;
  active: boolean;
  dimmed: boolean;
  hovered: boolean;
  onSelect: () => void;
  onHover: (on: boolean) => void;
}) {
  const x = 50 + RING * Math.cos(rad(g.angle));
  const y = CY + RING * Math.sin(rad(g.angle));
  return (
    <div
      className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${x}%`, top: `${y}%`, width: `${DOT}%`, zIndex: active ? 3 : 2 }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 0.4, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 0.6, delay: 0.15 + i * 0.07, ease: EASE_GLASS }}
      >
        <button
          type="button"
          onClick={onSelect}
          onPointerEnter={(e) => e.pointerType === "mouse" && onHover(true)}
          onPointerLeave={() => onHover(false)}
          aria-pressed={active}
          aria-label={g.name}
          data-cursor={g.short}
          className="relative flex h-full w-full items-center justify-center rounded-full ring-1 ring-white/20 transition-[transform,box-shadow,opacity] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            background: g.color,
            opacity: dimmed ? 0.55 : 1,
            transform: `scale(${active ? 1.14 : hovered ? 1.07 : 1})`,
            boxShadow: active
              ? `0 0 0 3px #0c0406, 0 0 0 5px rgba(255,255,255,.92), 0 18px 44px -8px ${g.color}`
              : "0 10px 28px -12px rgba(0,0,0,.7)",
          }}
        >
          <img src={g.icon} alt="" className="w-[54%] select-none" draggable={false} />
        </button>
      </motion.div>
    </div>
  );
}

/** RF Group: a Mandala oficial no centro e as empresas em círculos com as cores de cada uma. */
export default function Ecosystem() {
  const [active, setActive] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const g = active === null ? null : GROUP[active];
  const glow = g ? g.color : "#800020";

  const hoverOf = (i: number) => (on: boolean) => setHover((h) => (on ? i : h === i ? null : h));

  return (
    <section id="rf-group" className="relative overflow-hidden py-20 md:py-28" aria-label="Ecossistema RF Group">
      <div className="shell relative grid items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8">
        {/* Título */}
        <div className="lg:col-span-5 lg:row-start-1">
          <LineReveal
            lines={["Fazemos parte", "do ecossistema", "RF Group."]}
            className="display text-[clamp(2.4rem,4.6vw,4.4rem)] font-light"
          />
          <FadeIn delay={0.1}>
            <p className="lede mt-6">
              Nascemos do inconformismo com soluções jurídicas fragmentadas. O RF Group é um hub estratégico que integra
              advocacia especializada, compliance corporativo, estruturação societária e inteligência de negócios em um
              único ecossistema. Cada unidade opera com autonomia e expertise próprias, conectadas por uma filosofia
              comum: entregar soluções completas, tecnicamente robustas e orientadas a resultados mensuráveis.
            </p>
          </FadeIn>
        </div>

        {/* Mandala + círculos */}
        <FadeIn className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center" delay={0.05}>
          <div className="relative mx-auto aspect-square w-full max-w-[620px]">
            {/* brilho na cor da empresa escolhida */}
            <AnimatePresence initial={false}>
              <motion.div
                key={glow}
                aria-hidden
                className="pointer-events-none absolute left-[-10%] aspect-square w-[120%] rounded-full"
                style={{ top: `${CY - 60}%`, background: `radial-gradient(closest-side, ${glow}73, transparent)` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
              />
            </AnimatePresence>

            {/* trilho onde ficam os círculos */}
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
              <circle
                cx={50}
                cy={CY}
                r={RING}
                fill="none"
                stroke="rgba(255,255,255,.14)"
                strokeWidth={0.25}
                strokeDasharray="0.8 1.2"
              />
            </svg>

            <div
              className="absolute aspect-square"
              style={{ left: `${50 - MANDALA / 2}%`, top: `${CY - MANDALA / 2}%`, width: `${MANDALA}%` }}
            >
              <span className="sr-only">Mandala do RF Group com as cinco empresas do grupo</span>
              <svg viewBox="0 0 1000 1000" className="h-full w-full overflow-visible" aria-hidden>
                <defs>
                  {GROUP.map((c, i) => (
                    <clipPath id={`rfg-w-${c.id}`} key={c.id}>
                      <path d={PATHS[i]} />
                    </clipPath>
                  ))}
                  <clipPath id="rfg-core">
                    <circle cx={C} cy={C} r={R_IN} />
                  </clipPath>
                </defs>
                {GROUP.map((c, i) => (
                  <Wedge
                    key={c.id}
                    g={c}
                    d={PATHS[i]}
                    active={active === i}
                    hovered={hover === i}
                    dimmed={active !== null && active !== i}
                    onSelect={() => setActive(i)}
                    onHover={hoverOf(i)}
                  />
                ))}
                {/* núcleo: a marca RF Group; clicar volta à visão do grupo */}
                <g onClick={() => setActive(null)} data-cursor="RF Group" style={{ cursor: "pointer" }}>
                  <image href={mandala} width={1000} height={1000} clipPath="url(#rfg-core)" />
                </g>
              </svg>
            </div>

            {GROUP.map((c, i) => (
              <Dot
                key={c.id}
                g={c}
                i={i}
                active={active === i}
                hovered={hover === i}
                dimmed={active !== null && active !== i}
                onSelect={() => setActive(i)}
                onHover={hoverOf(i)}
              />
            ))}
          </div>
        </FadeIn>

        {/* Informações */}
        <div className="lg:col-span-5 lg:row-start-2">
          <div className={`${LITE ? "glass glass-soft" : "glass"} relative min-h-[272px] overflow-hidden rounded-[24px] p-6 md:p-7`} aria-live="polite">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 z-10 w-[3px] transition-colors duration-500"
              style={{ background: g ? g.color : "rgba(255,255,255,.25)" }}
            />
            <AnimatePresence mode="wait" initial={false}>
              {g ? (
                <motion.div
                  key={g.id}
                  className="relative z-10"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE_GLASS }}
                >
                  <img src={g.logo} alt="" className="h-10 w-auto max-w-[78%] object-contain object-left md:h-12" />
                  <p className="mt-6 flex items-center gap-2 text-[13px] text-white/55">
                    <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30" style={{ background: g.color }} />
                    Empresa do grupo
                  </p>
                  <h3 className="display mt-1 text-[2rem] leading-none">{g.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/75">{g.text}</p>
                  <button
                    type="button"
                    onClick={() => setActive(null)}
                    className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-white/60 transition hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Ver todas as empresas
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="grupo"
                  className="relative z-10"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE_GLASS }}
                >
                  <p className="text-[13px] text-white/55">RF Group</p>
                  <h3 className="display mt-1 text-[1.9rem] leading-[1.05]">Cinco empresas, uma filosofia comum.</h3>
                  <p className="mt-2 text-[14px] text-white/55">Toque em uma empresa para conhecê-la.</p>
                  <ul className="mt-5 grid grid-cols-1 gap-1 sm:grid-cols-2" aria-label="Empresas do grupo">
                    {GROUP.map((c, i) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => setActive(i)}
                          onPointerEnter={(e) => e.pointerType === "mouse" && hoverOf(i)(true)}
                          onPointerLeave={() => hoverOf(i)(false)}
                          className="flex w-full items-center gap-3 rounded-full py-1.5 pr-3 text-left text-[14.5px] text-white/80 transition hover:text-white"
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/25"
                            style={{ background: c.color }}
                          />
                          {c.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
