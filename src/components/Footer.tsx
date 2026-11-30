import { ArrowUp, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import logo from "@/assets/web/logo-header-trim.png";
import { FIRM, NAV, UNITS } from "@/content/site";
import Magnetic from "@/components/fx/Magnetic";
import { useSite } from "@/providers/SiteProvider";

/**
 * Rodapé. Logo em tamanho de marca (não de cartaz) e unidades em cartões:
 * 2 × 2 no celular, centralizados; alinhados à esquerda no desktop.
 * Na home rola até a seção; em outras páginas o link segue para /#secao.
 */
export default function Footer() {
  const { scrollTo } = useSite();
  const go = (e: React.MouseEvent, id: string) => {
    if (!document.getElementById(id)) return; // fora da home: deixa o link seguir para /#id
    e.preventDefault();
    scrollTo(id);
  };

  const social = [
    { href: FIRM.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: FIRM.instagram, label: "Instagram", icon: Instagram },
    { href: `mailto:${FIRM.email}`, label: "E-mail", icon: Mail },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/10" aria-label="Rodapé">
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-40%] left-1/2 h-[520px] w-[min(1100px,140vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(128,0,32,.35),transparent)]"
      />

      <div className="shell relative pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Marca */}
          <div className="flex flex-col items-center text-center lg:col-span-4 lg:items-start lg:text-left">
            <a
              href="/#inicio"
              onClick={(e) => go(e, "inicio")}
              aria-label="Rfeitosa Advogados Associados, voltar ao início"
              className="inline-block"
            >
              <img src={logo} alt="Rfeitosa Advogados Associados" className="h-12 w-auto md:h-14" loading="lazy" />
            </a>
            <p className="display mt-6 max-w-[22ch] text-[1.7rem] font-light leading-[1.1] md:text-[1.9rem]">
              Excelência jurídica e compromisso com resultados.
            </p>
            <p className="mt-3 max-w-[36ch] text-[14px] text-white/55">Sua confiança é nossa maior responsabilidade.</p>
            <div className="mt-6 flex gap-2.5">
              {social.map((s) => (
                <Magnetic key={s.label}>
                  <a
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="glass flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white/10"
                  >
                    <s.icon className="relative z-10 h-[17px] w-[17px]" />
                  </a>
                </Magnetic>
              ))}
            </div>
          </div>

          {/* Navegação */}
          <nav aria-label="Rodapé" className="lg:col-span-2">
            <p className="mb-4 hidden text-[13px] text-white/45 lg:block">Navegação</p>
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2.5 text-[15px] text-white/70 lg:flex-col lg:justify-start">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`/#${n.id}`} onClick={(e) => go(e, n.id)} className="transition hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Unidades */}
          <div className="lg:col-span-6">
            <p className="mb-4 text-center text-[13px] text-white/45 lg:text-left">Nossas unidades</p>
            <div className="grid grid-cols-2 gap-2.5 md:gap-3">
              {UNITS.map((u) => (
                <address
                  key={u.id}
                  className="glass glass-soft flex flex-col items-center rounded-[18px] px-3 py-4 text-center not-italic md:px-4 lg:items-start lg:px-5 lg:py-5 lg:text-left"
                >
                  <span className="relative z-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 lg:justify-start">
                    <span className="display text-[1.3rem] leading-tight md:text-[1.45rem]">
                      {u.city}
                    </span>
                    {u.tag && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/75 ring-1 ring-white/15">
                        {u.tag}
                      </span>
                    )}
                  </span>
                  <a
                    href={`tel:${u.tel}`}
                    className="relative z-10 mt-2.5 inline-flex items-center gap-1.5 text-[13px] text-white/85 transition hover:text-white md:text-[14px]"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <span className="tabular whitespace-nowrap">{u.phone}</span>
                  </a>
                  <a
                    href={u.maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 mt-1.5 inline-flex items-start gap-1.5 text-[12px] leading-snug text-white/50 transition hover:text-white/80 md:text-[13px]"
                  >
                    <MapPin className="mt-[2px] hidden h-3.5 w-3.5 shrink-0 opacity-70 lg:block" />
                    <span>{u.address}</span>
                  </a>
                </address>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 py-7 pb-24 text-center text-[12.5px] text-white/45 md:mt-16 md:flex-row md:pb-7 md:pr-24 md:text-left">
          <p>© {new Date().getFullYear()} Rfeitosa Advogados Associados. Todos os direitos reservados.</p>
          <Magnetic>
            <a
              href="#inicio"
              onClick={(e) => go(e, "inicio")}
              className="flex items-center gap-2 rounded-full px-4 py-2 text-white/70 ring-1 ring-white/15 transition hover:text-white hover:ring-white/40"
            >
              <ArrowUp className="h-4 w-4" /> Voltar ao topo
            </a>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
