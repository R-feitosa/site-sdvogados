/**
 * Perfil "leve" de animação: celulares, tablets e telas estreitas.
 * Avaliado uma vez no carregamento. Nele o site:
 * - usa a rolagem nativa (sem Lenis);
 * - troca vídeos de fundo por pôster;
 * - reduz o desfoque do vidro e desliga camadas decorativas (ruído, luzes animadas);
 * - pausa todo loop de animação fora da tela.
 */
export const LITE =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(max-width: 1023px)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/** Executa `cb` só quando o elemento está visível (IntersectionObserver). */
export function observeVisibility(el: Element, cb: (visible: boolean) => void, rootMargin = "100px") {
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin });
  io.observe(el);
  return () => io.disconnect();
}
