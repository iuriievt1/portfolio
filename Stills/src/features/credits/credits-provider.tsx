"use client";

import { createContext, use, useRef, useState, type ReactNode } from "react";

type CreditsContextValue = {
  balance: number;
  spend: (amount: number) => boolean;
  refund: (amount: number) => void;
};

type CreditsProviderProps = {
  initialBalance: number;
  children: ReactNode;
};

const CreditsContext = createContext<CreditsContextValue | null>(null);

export function CreditsProvider({
  initialBalance,
  children,
}: CreditsProviderProps) {
  const [balance, setBalance] = useState(initialBalance);
  const ledger = useRef(initialBalance);

  function spend(amount: number): boolean {
    if (amount > ledger.current) return false;
    ledger.current -= amount;
    setBalance(ledger.current);
    return true;
  }

  function refund(amount: number): void {
    ledger.current += amount;
    setBalance(ledger.current);
  }

  return (
    <CreditsContext value={{ balance, spend, refund }}>
      {children}
    </CreditsContext>
  );
}

export function useCredits(): CreditsContextValue {
  const context = use(CreditsContext);
  if (!context)
    throw new Error("useCredits must be used within CreditsProvider");
  return context;
}
