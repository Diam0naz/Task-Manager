"use client";

import { useState } from "react";
import Header from "@/components/Header";
import CreateTask from "@/components/CreateTask";
import TaskList from "@/components/TaskList";
import Particles from "@/components/Particles";
import SplitText from "@/components/SplitText";
import { Lock } from "@phosphor-icons/react";
import ConnectWallet from "@/components/ConnectWallet";

export default function Home() {
  const [address, setAddress] = useState<string>("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  function refresh() {
    setRefreshTrigger((n) => n + 1);
  }

  return (
    <main className="min-h-screen bg-[#07070a] relative overflow-hidden text-slate-100">
      {/* Background Particles */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <Particles
          particleCount={150}
          particleSpread={8}
          speed={0.1}
          particleColors={["#6D28D9", "#A78BFA", "#4C1D95", "#020617"]}
          alphaParticles={true}
          particleBaseSize={80}
          sizeRandomness={0.6}
          disableRotation={false}
        />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <Header onAddressChange={setAddress} />

        <div className="max-w-6xl w-full mx-auto px-4 py-10 flex-1 flex flex-col justify-start gap-8">
          {!address ? (
            <div className="text-center py-16 my-auto bg-[#13131a]/30 backdrop-blur-xl border border-purple-500/10 rounded-3xl p-8 max-w-lg mx-auto w-full relative overflow-hidden shadow-2xl shadow-purple-950/10">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
              <div className="w-16 h-16 rounded-2xl bg-purple-950/30 border border-purple-500/20 flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(109,40,217,0.15)]">
                <Lock className="w-8 h-8 text-purple-400" />
              </div>

              <div className="mb-6">
                <SplitText
                  text="Connect Your Wallet"
                  className="text-xl font-bold uppercase tracking-wider text-purple-100"
                  delay={40}
                  duration={0.8}
                  textAlign="center"
                  tag="h2"
                />
                <p className="text-purple-300/60 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
                  Your tasks live on-chain, secured by smart contracts and owned entirely by your private key.
                </p>
              </div>

              {/* Inline connect prompt — uses a separate ConnectWallet so landing CTA still works */}
              <div className="flex justify-center">
                <ConnectWallet onConnected={setAddress} />
              </div>
            </div>
          ) : (
            <div className="space-y-10 animate-in fade-in duration-500">
              <div className="md:text-left">
                <SplitText
                  text="Decentralized Tasks"
                  className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest bg-gradient-to-r from-purple-400 via-indigo-200 to-purple-300 bg-clip-text text-transparent"
                  delay={25}
                  duration={0.6}
                  tag="h1"
                  textAlign="left"
                />
                <p className="text-purple-400/60 text-sm mt-1 uppercase tracking-wider">
                  Manage tasks directly through the smart contract
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-[1.2fr_1.8fr] items-start">
                <div className="md:sticky md:top-6">
                  <CreateTask onCreated={refresh} />
                </div>
                <div>
                  <TaskList connectedAddress={address} refreshTrigger={refreshTrigger} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
