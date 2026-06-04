"use client";

import { useState, useEffect, useRef } from "react";
import { getProvider } from "@/lib/contract";
import { formatEther } from "ethers";
import {
  CheckCircle,
  Wallet,
  SignOut,
  Warning,
  List,
  X,
  CircleNotch,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";

interface Props {
  onAddressChange: (address: string) => void;
}

export default function Header({ onAddressChange }: Props) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  async function fetchBalance(addr: string) {
    try {
      const provider = await getProvider();
      const raw = await provider.getBalance(addr);
      setBalance(parseFloat(formatEther(raw)).toFixed(4));
    } catch {
      setBalance(null);
    }
  }

  useEffect(() => {
    (async () => {
      if (!window.ethereum) return;
      const provider = await getProvider();
      const accounts = await provider.listAccounts();
      if (accounts.length > 0) {
        const addr = accounts[0].address;
        setAddress(addr);
        onAddressChange(addr);
        fetchBalance(addr);
      }
    })();

    window.ethereum?.on("accountsChanged", (accounts: string[]) => {
      if (accounts.length === 0) {
        setAddress(null);
        setBalance(null);
        onAddressChange("");
      } else {
        setAddress(accounts[0]);
        onAddressChange(accounts[0]);
        fetchBalance(accounts[0]);
      }
    });
  }, []);

  // Close mobile menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  async function connect() {
    try {
      setConnecting(true);
      setError(null);
      const provider = await getProvider();
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAddress(addr);
      onAddressChange(addr);
      fetchBalance(addr);
      setMenuOpen(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  }

  function disconnect() {
    setAddress(null);
    setBalance(null);
    onAddressChange("");
    setMenuOpen(false);
  }

  // ─── Wallet UI shared pieces ────────────────────────────────────────────────

  const AddressPill = () => (
    <div className="flex items-center gap-2.5 text-sm bg-purple-950/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-500/20">
      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse shadow-[0_0_8px_#34d399]" />
      <span className="font-mono text-purple-200 text-xs">
        {address!.slice(0, 6)}…{address!.slice(-4)}
      </span>
      {balance !== null && (
        <>
          <span className="text-purple-500/30 text-xs">|</span>
          <span className="text-purple-300 font-medium font-mono text-xs">
            {balance} ETH
          </span>
        </>
      )}
    </div>
  );

  const DisconnectBtn = ({ full = false }: { full?: boolean }) => (
    <button
      onClick={disconnect}
      className={`flex items-center justify-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full border border-purple-900/40 text-purple-400 hover:border-red-500/50 hover:text-red-400 hover:bg-red-950/20 active:scale-95 transition-all cursor-pointer ${full ? "w-full py-2.5 rounded-xl" : ""}`}>
      <SignOut className="w-3.5 h-3.5" />
      <span>Disconnect</span>
    </button>
  );

  const ConnectBtn = ({ full = false }: { full?: boolean }) => (
    <button
      onClick={connect}
      disabled={connecting}
      className={`relative group overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-purple-900/20 hover:shadow-purple-500/30 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${
        full ? "w-full py-3 rounded-xl" : "px-5 py-2.5 rounded-xl"
      }`}>
      {connecting ? (
        <CircleNotch className="w-4 h-4 animate-spin" />
      ) : (
        <Wallet className="w-4 h-4 transition-transform group-hover:rotate-12" />
      )}
      <span>{connecting ? "Connecting…" : "Connect Wallet"}</span>
    </button>
  );

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <header
      ref={menuRef}
      className="relative bg-[#0b0b0f]/60 backdrop-blur-md border-b border-purple-950/20 z-40">
      {/* Main bar */}
      <div className="px-5 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-purple-400" />
          <span className="text-base font-bold tracking-widest bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent uppercase select-none">
            TaskManager
          </span>
        </div>

        {/* ── Desktop wallet UI ── */}
        <div className="hidden md:flex items-center gap-3">
          {address ? (
            <>
              <AddressPill />
              <DisconnectBtn />
            </>
          ) : (
            <div className="relative">
              <ConnectBtn />
              {error && (
                <div className="absolute right-0 top-full mt-2 bg-red-950/80 border border-red-500/30 text-red-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 backdrop-blur-sm z-50 whitespace-nowrap">
                  <Warning className="w-3.5 h-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Mobile: connection indicator + hamburger ── */}
        <div className="flex md:hidden items-center gap-3">
          {address && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          )}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-purple-900/30 bg-purple-950/10 text-purple-300 hover:text-white hover:bg-purple-900/20 transition-all cursor-pointer">
            {menuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <List className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile slide-down sheet ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-purple-950/20">
            <div className="px-5 py-5 space-y-3 bg-[#0d0d12]/80 backdrop-blur-xl">
              {address ? (
                <>
                  {/* Address + balance card */}
                  <div className="bg-purple-950/20 border border-purple-500/10 rounded-2xl px-4 py-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-purple-400/60 uppercase tracking-wider font-semibold">
                        Connected
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399]" />
                    </div>
                    <p className="font-mono text-purple-100 text-sm tracking-wide">
                      {address.slice(0, 10)}…{address.slice(-8)}
                    </p>
                    {balance !== null && (
                      <p className="font-mono text-purple-300/70 text-xs">
                        Balance:{" "}
                        <span className="text-purple-200 font-semibold">
                          {balance} ETH
                        </span>
                      </p>
                    )}
                  </div>
                  <DisconnectBtn full />
                </>
              ) : (
                <>
                  {error && (
                    <div className="bg-red-950/20 border border-red-500/20 text-red-300 text-xs px-3 py-2 rounded-xl flex items-center gap-2">
                      <Warning className="w-3.5 h-3.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                  <ConnectBtn full />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
