"use client";

import { createContext, useContext, useEffect, useState } from "react";

type InstallChoice = {
  outcome: "accepted" | "dismissed";
  platform: string;
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
}

declare global {
  interface Navigator {
    standalone?: boolean;
  }
}

const InstallContext = createContext<React.ReactNode>(null);

export function InstallOption() {
  return useContext(InstallContext);
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true
  );
}

export default function PwaInstallPrompt({ children }: { children: React.ReactNode }) {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = isStandalone();
    setInstalled(standalone);

    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !standalone;

    setIsIos(ios);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function install() {
    if (!installEvent) return;
    setInstallEvent(null);
    try {
      await installEvent.prompt();
      await installEvent.userChoice;
    } catch {
      // El navegador puede invalidar el evento si la app ya se instaló.
    }
  }

  const option = installed ? null : isIos ? (
    <p>Para instalar Alentó en Safari, toca Compartir y luego Agregar a pantalla de inicio.</p>
  ) : installEvent ? (
    <button type="button" className="min-h-11 rounded-full bg-red-700 px-4 font-bold text-white" onClick={() => void install()}>
      Instalar Alentó
    </button>
  ) : null;

  return <InstallContext.Provider value={option}>{children}</InstallContext.Provider>;
}
