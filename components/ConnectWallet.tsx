"use client";

import { useState, useEffect } from "react";
import { getProvider } from "@/lib/contract";
import { formatEther } from "ethers";
import { Wallet, Warning, SignOut } from "@phosphor-icons/react";

interface Props {
  onConnected: (address: string) => void;
}

export default function ConnectWallet({ onConnected }: Props) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        onConnected(addr);
        fetchBalance(addr);
      }
    })();

    window.ethereum?.on("accountsChanged", (accounts: string[]) => {
      if (accounts.length === 0) {
        setAddress(null);
        setBalance(null);
      } else {
        setAddress(accounts[0]);
        onConnected(accounts[0]);
        fetchBalance(accounts[0]);
      }
    });
  }, []);

  async function connect() {
    try {
      setConnecting(true);
      setError(null);
      const provider = await getProvider();
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAddress(addr);
      onConnected(addr);
      fetchBalance(addr);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  }

  function disconnect() {
    setAddress(null);
    setBalance(null);
    onConnected("");
  }

  if (address) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 text-sm bg-purple-950/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse shadow-[0_0_8px_#34d399]" />
          <span className="font-mono text-purple-200">
            {address.slice(0, 6)}…{address.slice(-4)}
          </span>
          {balance !== null && (
            <>
              <span className="text-purple-500/30">|</span>
              <span className="text-purple-300 font-medium font-mono">{balance} ETH</span>
            </>
          )}
        </div>
        <button
          onClick={disconnect}
          className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full border border-purple-900/40 text-purple-400 hover:border-red-500/50 hover:text-red-400 hover:bg-red-950/20 active:scale-95 transition-all cursor-pointer"
        >
          <SignOut className="w-3.5 h-3.5" />
          <span>Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={connect}
        disabled={connecting}
        className="relative group overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-purple-900/20 hover:shadow-purple-500/30 active:scale-98 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
      >
        <Wallet className="w-4 h-4 transition-transform group-hover:rotate-12" />
        <span>{connecting ? "Connecting…" : "Connect Wallet"}</span>
      </button>
      {error && (
        <div className="absolute right-0 top-full mt-2 bg-red-950/80 border border-red-500/30 text-red-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 backdrop-blur-sm z-50 animate-in fade-in slide-in-from-top-1">
          <Warning className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

