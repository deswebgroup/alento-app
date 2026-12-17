"use client";

import { useEffect, useState } from "react";
import PublicStoreClosedNotice from "@/components/PublicStoreClosedNotice";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SEO_ICON } from "@/lib/seo";
import { publicVisualVariant } from "@/lib/publicHome";
import styles from "./PublicLandingPageClient.module.css";

const FALLBACK_INTRO_IMAGE =
  "https://storage.googleapis.com/glide-prod.appspot.com/uploads-v2/ka91FhewP8WCQ2jD9VzF/pub/CpQ55KIWphJs8CeomkY3.png";

type PublicHomeSettings = {
  landing?: {
    mobileImageUrl?: string;
    desktopImageUrl?: string;
  };
};

export default function PublicLandingPageClient() {
  const [home, setHome] = useState<PublicHomeSettings | null>(null);
  const [homeLoaded, setHomeLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/public-home", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (!cancelled) setHome(data?.settings ?? null); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setHomeLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  const mobileImage = home?.landing?.mobileImageUrl || FALLBACK_INTRO_IMAGE;
  const desktopImage =
    home?.landing?.desktopImageUrl ||
    home?.landing?.mobileImageUrl ||
    FALLBACK_INTRO_IMAGE;

  return (
    <main className={styles.landing}>
      <div className={styles.frame}>
        {homeLoaded ? (
          <picture>
            <source media="(min-width: 1920px)" srcSet={publicVisualVariant(desktopImage, "high")} />
            <source media="(min-width: 900px)" srcSet={desktopImage} />
            <img
              src={publicVisualVariant(mobileImage, "small")}
              alt="Alentó Pizza"
              className={styles.art}
              draggable={false}
            />
          </picture>
        ) : (
          <div className="absolute inset-0 -z-10 bg-black" aria-hidden="true" />
        )}

        <div aria-hidden="true" className={styles.shade} />

        <div className="px-4 pt-[max(12px,env(safe-area-inset-top))]">
          <PublicStoreClosedNotice />
        </div>

        <section aria-labelledby="landing-welcome-title" className={styles.welcome}>
          {/* Se conserva el icono original; el mockup no es un recurso de marca. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SEO_ICON} alt="Alentó Pizza" className={styles.logo} />
          <h1 id="landing-welcome-title" className={styles.title}>
            Sabor que te <span>hace volver.</span>
          </h1>
          <p className={styles.description}>
            Comparte momentos especiales alrededor de una pizza recién horneada.
          </p>
          <Link href="/menu" className={styles.primary}>
            Ver menú <ArrowRight size={22} aria-hidden="true" />
          </Link>
          <Link href="/cuenta" prefetch={false} className={styles.signIn}>
            <span>¿Ya tienes cuenta?</span> <strong>Inicia sesión</strong>
          </Link>
        </section>
      </div>
    </main>
  );
}
