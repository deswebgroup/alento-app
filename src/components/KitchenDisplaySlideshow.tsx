"use client";

import { useEffect, useRef, useState } from "react";
import { Pizza } from "lucide-react";
import type { DisplaySlide } from "@/lib/kitchenDisplay";

// Se precarga y decodifica el siguiente archivo, conservando el actual hasta que esté listo.
// El mismo nodo Image decodificado pasa al monitor; no hay canvas ni optimizador.
export default function KitchenDisplaySlideshow({ slides, seconds }: { slides: DisplaySlide[]; seconds: number }) {
  const surface = useRef<HTMLDivElement>(null);
  const [hasImage, setHasImage] = useState(false);

  useEffect(() => {
    const node = surface.current;
    if (!node || !slides.length) return;
    let stopped = false;
    let timer: number | undefined;
    let timeout: number | undefined;
    let cancelLoad: (() => void) | undefined;
    let cancelDelay: (() => void) | undefined;
    let index = 0;
    let shownUrl = "";
    node.replaceChildren();
    setHasImage(false);

    function load(url: string): Promise<HTMLImageElement | null> {
      return new Promise(resolve => {
        const image = new window.Image();
        image.alt = "Promoción de Alentó Pizza";
        image.className = "block h-full w-full object-contain";
        image.decoding = "async";
        let finished = false;
        const finish = (result: HTMLImageElement | null) => {
          if (finished) return;
          finished = true;
          window.clearTimeout(timeout);
          image.onload = null;
          image.onerror = null;
          cancelLoad = undefined;
          if (!result) image.removeAttribute("src");
          resolve(result);
        };
        cancelLoad = () => finish(null);
        timeout = window.setTimeout(() => finish(null), 20000);
        image.onload = () => {
          if (typeof image.decode === "function") void image.decode().then(() => finish(image), () => finish(null));
          else finish(image);
        };
        image.onerror = () => finish(null);
        image.src = url;
      });
    }

    function wait(ms: number) {
      return new Promise<void>(resolve => {
        cancelDelay = resolve;
        timer = window.setTimeout(() => { cancelDelay = undefined; resolve(); }, ms);
      });
    }

    async function play() {
      while (!stopped) {
        const slide = slides[index % slides.length];
        index++;
        if (shownUrl === slide.imageUrl) {
          await wait(seconds * 1000);
          continue;
        }
        const [image] = await Promise.all([load(slide.imageUrl), wait(shownUrl ? seconds * 1000 : 0)]);
        if (stopped) return;
        if (image) {
          node?.replaceChildren(image);
          shownUrl = slide.imageUrl;
          setHasImage(true);
        } else if (!shownUrl) {
          await wait(1000);
        }
      }
    }
    void play();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      cancelLoad?.();
      cancelDelay?.();
      node.replaceChildren();
    };
  }, [slides, seconds]);

  return <div className="relative h-dvh w-full overflow-hidden bg-black">
    <div ref={surface} className="absolute inset-0" />
    {!hasImage && <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center text-amber-100">
      <Pizza className="h-24 w-24 text-orange-400" aria-hidden="true" />
      <p className="text-[clamp(1.6rem,4vw,4rem)] font-black">¡El sabor que te hace volver!</p>
    </div>}
  </div>;
}
