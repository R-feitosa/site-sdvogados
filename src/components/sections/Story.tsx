import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import sede from "@/assets/web/sede-aerea.webp";
import reel720 from "@/assets/web/video/reel-720.mp4";
import reel1080 from "@/assets/web/video/reel-1080.mp4";
import reelPoster from "@/assets/web/video/reel-poster.jpg";
import { AWARDS, STORY_STATS } from "@/content/site";
import { useSite } from "@/providers/SiteProvider";
import { EASE_GLASS } from "@/lib/motion";
import { LITE } from "@/lib/perf";
import { LineReveal, FadeIn } from "@/components/fx/Reveal";
import CountUp from "@/components/fx/CountUp";
import Magnetic from "@/components/fx/Magnetic";

function ReelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lockScroll } = useSite();
  useEffect(() => {
    lockScroll("reel", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, lockScroll]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[160] flex items-center justify-center p-3 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Vídeo institucional"
        >
          <button
            type="button"
            aria-label="Fechar vídeo"
            onClick={onClose}
            className="absolute inset-0 bg-[#0c0406]/80"
            style={{ WebkitBackdropFilter: "blur(18px)", backdropFilter: "blur(18px)" }}
            data-cursor="Fechar"
          />
          <motion.div
            className="relative w-full max-w-[1280px] overflow-hidden rounded-[24px] ring-1 ring-white/15"
            initial={{ scale: 0.92, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.7, ease: EASE_GLASS }}
          >
            <video
              src={reel1080}
              poster={reelPoster}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full bg-black"
            />
          </motion.div>
          <button
            type="button"
            onClick={onClose}
            className="glass absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full md:right-8 md:top-8"
            aria-label="Fechar vídeo"
          >
            <X className="relative z-10 h-5 w-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Vídeo institucional que se abre conforme entra na tela */
function Cinema() {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [56, 28]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || LITE) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <div className="shell py-16 md:py-24">
      <motion.div
        ref={ref}
        className="relative aspect-[4/5] overflow-hidden will-change-transform sm:aspect-video"
        style={LITE ? { borderRadius: 28 } : { scale, borderRadius: radius }}
      >
        {LITE ? (
          <img
            src={reelPoster}
            alt=""
            aria-hidden
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            src={reel720}
            poster={reelPoster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0406]/85 via-[#0c0406]/25 to-[#0c0406]/40" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute inset-0 flex items-center justify-center"
          data-cursor="Assistir"
          aria-label="Assistir ao vídeo institucional com som"
        >
          <Magnetic strength={0.4}>
            <span className="glass glass-wine flex h-24 w-24 items-center justify-center rounded-full md:h-32 md:w-32">
              <Play className="relative z-10 ml-1 h-8 w-8 fill-white md:h-10 md:w-10" />
            </span>
          </Magnetic>
        </button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-between gap-2 p-6 md:flex-row md:items-end md:p-10">
          <p className="display text-[clamp(1.8rem,3.4vw,3rem)] font-light leading-none">Por dentro do escritório</p>
          <p className="text-[14px] text-white/70">Filme institucional, 1 minuto</p>
        </div>
      </motion.div>
      <ReelModal open={open} onClose={close} />
    </div>
  );
}

export default function Story() {
  const { scrollTo } = useSite();
  const plaqueRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: plaqueRef, offset: ["start end", "end start"] });
  // aproximação lenta, ancorada no escritório (fica sempre no centro)
  const sedeScale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);

  return (
    <section id="sobre" aria-label="Nossa história" className="relative">
      <div className="shell grid gap-12 pb-14 pt-20 md:pb-16 md:pt-28 lg:grid-cols-12 lg:gap-16">
        <FadeIn className="lg:col-span-5">
          <div ref={plaqueRef} className="relative h-[460px] overflow-hidden rounded-[28px] md:h-[620px]">
            {/* O escritório fica em ~51% × 38% da foto; o ponto de foco e a origem do zoom são os mesmos */}
            <motion.img
              src={sede}
              alt="Vista aérea da sede da Rfeitosa Advogados Associados, em Sobral (CE)"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover will-change-transform"
              style={{
                objectPosition: "51% 38%",
                transformOrigin: "51% 38%",
                scale: LITE ? 1 : sedeScale,
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0c0406]/75 to-transparent" />
            <div className="glass absolute bottom-4 left-4 right-4 rounded-[20px] p-5">
              <p className="relative z-10 text-[13px] text-white/65">Fundado em</p>
              <p className="display relative z-10 text-[2rem] leading-tight">25 de abril de 2011</p>
              <p className="relative z-10 text-[14px] text-white/75">Sobral, Ceará</p>
            </div>
          </div>
        </FadeIn>

        <div className="flex flex-col lg:col-span-7">
          <LineReveal
            lines={["Nossa história:", "tradição e inovação."]}
            className="display text-[clamp(2.6rem,5vw,4.8rem)] font-light"
          />
          <FadeIn delay={0.1} className="mt-8 space-y-5 text-[17px] leading-[1.75] text-white/70">
            <p>
              O que começou em 25 de abril de 2011, em Sobral/CE, nasceu com um propósito claro: redefinir a advocacia
              empresarial por meio da excelência técnica e da prevenção estratégica. Fundado pelo Dr. Roneely Feitosa,
              o escritório ultrapassou as fronteiras regionais para se tornar uma referência nacional em compliance e
              soluções jurídicas de alto impacto.
            </p>
            <p>
              Nossa força está na visão multidisciplinar. São mais de 70 colaboradores, entre advogados, administradores, médicos, peritos e
              contadores, atuando em sintonia para prevenir passivos e maximizar a economia da sua empresa.
            </p>
            <p>
              Com sede própria e uma rede de unidades estratégicas, crescemos mantendo a essência que nos trouxe até
              aqui: o compromisso inegociável com o resultado do cliente.
            </p>
          </FadeIn>

          <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {STORY_STATS.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dt className="order-2 mt-2 text-[13px] text-white/55 md:text-[14px]">{s.label}</dt>
                <dd className="display text-silver order-1 text-[clamp(2.4rem,5.4vw,5rem)] font-light leading-none">
                  <CountUp to={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => scrollTo("rf-group")}
            className="mt-10 w-fit border-b border-white/40 pb-1 text-[15px] text-white/85 transition hover:border-white hover:text-white"
          >
            Conheça o ecossistema RF Group
          </button>
        </div>
      </div>

      {/* Certificações: só texto, sem selos nem cartões */}
      <FadeIn className="shell">
        <div id="reconhecimento" className="grid gap-8 pt-2 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-[13px] text-white/45">Reconhecimentos</p>
            <h3 className="display mt-2 text-[clamp(1.9rem,3.2vw,2.8rem)] font-light leading-[1.05]">
              Prêmios e certificações.
            </h3>
          </div>
          <ul className="grid gap-7 sm:grid-cols-3 sm:gap-6 lg:col-span-7">
            {AWARDS.map((a) => (
              <li key={a.id} className="border-t border-white/15 pt-4">
                <p className="tabular text-[12.5px] text-white/45">{a.year}</p>
                <h4 className="mt-1 text-[16px] font-normal leading-snug text-white">{a.title}</h4>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/60">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </FadeIn>

      <Cinema />
    </section>
  );
}
