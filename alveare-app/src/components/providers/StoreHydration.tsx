"use client";

import { useEffect } from "react";
import { useAlveareStore } from "@/lib/store";

/**
 * Riallinea lo store Zustand con i dati salvati in localStorage e applica le
 * scadenze a 7 giorni dei punti d'incontro (sezione 3.2) a ogni avvio e poi
 * periodicamente, così che un'offerta accettata e non ritirata in tempo
 * torni visibile come necessità aperta anche senza ricaricare la pagina.
 */
export function StoreHydration() {
  useEffect(() => {
    useAlveareStore.persist.rehydrate();
    useAlveareStore.getState().setHasHydrated(true);
    useAlveareStore.getState().tickExpirations();

    const interval = setInterval(() => {
      useAlveareStore.getState().tickExpirations();
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  return null;
}
