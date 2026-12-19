import React, { useEffect, useRef, useState } from 'react';
import { BrandMark } from './BrandLogo';
import { createGlassReveal } from '../lib/glassReveal';
import marca from '../assets/marca-mateus.png';

interface IntroVidroProps {
  onComplete: () => void;
}

/**
 * Abertura "vidro líquido": a marca da loja aparece grande contra a borda de um vidro claro,
 * o vidro a curva em cores nos cantos, depois solta e deixa só a marca. Motor WebGL2 portado do
 * componente Glass Reveal (21st.dev, baseado em zanwei/glass-icon-reveal, MIT).
 *
 * Toca completa mesmo se o sistema estiver com "reduzir movimento" (a intro dura ~3,5 s e pode ser
 * pulada com um clique). Sem WebGL2, ou em aparelho muito lento, usa uma abertura simples com a marca.
 */
export const IntroVidro: React.FC<IntroVidroProps> = ({ onComplete }) => {
  const stage = useRef<HTMLDivElement>(null);
  const [fadingOut, setFadingOut] = useState(false);
  const [simple, setSimple] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    const timers: number[] = [];
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      setFadingOut(true);
      timers.push(window.setTimeout(onComplete, 450));
    };
    (finish as any).now = finish;

    const el = stage.current;
    let engine: any = null;
    if (el) {
      try {
        engine = createGlassReveal(el, {
          logo: marca,
          force: /[?&]intro=vidro/.test(window.location.search), // ?intro=vidro força o efeito mesmo em aparelho lento
          onDone: () => timers.push(window.setTimeout(finish, 450)),
          onError: () => {
            setSimple(true);
            timers.push(window.setTimeout(finish, 1400));
          },
        });
      } catch {
        engine = null;
      }
    }
    if (!engine) {
      setSimple(true);
      timers.push(window.setTimeout(finish, 1400));
    }
    // trava de segurança: nunca prende o cliente na abertura
    timers.push(window.setTimeout(finish, 8000));

    const skip = () => finish();
    el?.addEventListener('click', skip);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      el?.removeEventListener('click', skip);
      engine?.dispose?.();
    };
  }, [onComplete]);

  return (
    <div
      aria-label="Mateus Imports"
      role="img"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#e9e9eb] select-none cursor-pointer transition-opacity duration-500 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div ref={stage} className="absolute inset-0" />
      {simple && <BrandMark className="relative w-24 h-24" color="#0e4d28" />}
    </div>
  );
};
