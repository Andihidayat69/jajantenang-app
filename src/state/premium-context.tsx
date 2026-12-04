import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type PremiumContextValue = {
  isPremium: boolean;
  /** Development builds only: the hidden toggle in Profil. */
  setPremiumForDev: (value: boolean) => void;
};

const PremiumContext = createContext<PremiumContextValue | null>(null);

/**
 * The one place that decides premium access (docs/specs/education-library.md, "Premium entitlement").
 * How a user becomes premium is not decided yet, so release builds treat everyone as free.
 */
export function PremiumProvider({ initialPremium = false, children }: { initialPremium?: boolean; children: ReactNode }) {
  const [isPremium, setIsPremium] = useState(initialPremium);
  const value = useMemo(
    () => ({
      isPremium,
      setPremiumForDev: (v: boolean) => {
        if (__DEV__) setIsPremium(v);
      },
    }),
    [isPremium],
  );
  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumContextValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error("usePremium must be used inside PremiumProvider");
  return ctx;
}
