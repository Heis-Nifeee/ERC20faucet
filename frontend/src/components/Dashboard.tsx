import { useState } from "react";
import { useAccount, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatUnits, parseUnits } from "viem";
import { faucetTokenAbi } from "../abi/FaucetToken";
import Countdown from "./Countdown";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const faucetContract = {
  address: CONTRACT_ADDRESS as `0x${string}`,
  abi: faucetTokenAbi,
};

export default function Dashboard() {
  const { address } = useAccount();

  // Write configurations
  const { writeContract: requestToken, data: reqTokenTxHash, isPending: isReqPen } = useWriteContract();
  const { writeContract: mintToken, data: mintTxHash, isPending: isMintPen } = useWriteContract();
  const { writeContract: transferToken, data: transferTxHash, isPending: isTransPen } = useWriteContract();

  // Transaction watchers to trigger refetch
  const { isLoading: isReqTxLoading } = useWaitForTransactionReceipt({ hash: reqTokenTxHash });
  const { isLoading: isMintTxLoading } = useWaitForTransactionReceipt({ hash: mintTxHash });
  const { isLoading: isTransTxLoading } = useWaitForTransactionReceipt({ hash: transferTxHash });

  // Read all data
  const { data, refetch } = useReadContracts({
    contracts: [
      { ...faucetContract, functionName: "name" },
      { ...faucetContract, functionName: "symbol" },
      { ...faucetContract, functionName: "totalSupply" },
      { ...faucetContract, functionName: "balanceOf", args: [address as `0x${string}`] },
      { ...faucetContract, functionName: "nextClaimTime", args: [address as `0x${string}`] },
      { ...faucetContract, functionName: "owner" },
      { ...faucetContract, functionName: "decimals" },
    ],
  });

  // Derived state from reads
  const name = data?.[0].result as string | undefined;
  const symbol = data?.[1].result as string | undefined;
  const totalSupplyRaw = data?.[2].result as bigint | undefined;
  const balanceRaw = data?.[3].result as bigint | undefined;
  const nextClaimTime = Number(data?.[4].result ?? 0);
  const owner = data?.[5].result as string | undefined;
  const decimals = Number(data?.[6].result ?? 18);

  const isOwner = address?.toLowerCase() === owner?.toLowerCase();
  
  // Format for display
  const totalSupply = totalSupplyRaw ? formatUnits(totalSupplyRaw, decimals) : "0";
  const balance = balanceRaw ? formatUnits(balanceRaw, decimals) : "0";
  
  // Mint state
  const [mintAmount, setMintAmount] = useState("");
  const [mintTo, setMintTo] = useState("");
  
  // Transfer state
  const [transferAmount, setTransferAmount] = useState("");
  const [transferTo, setTransferTo] = useState("");

  const handleRequest = () => {
    requestToken({
      ...faucetContract,
      functionName: "requestToken"
    }, { onSuccess: () => setTimeout(() => refetch(), 2000) });
  };

  const handleMint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintTo || !mintAmount) return;
    mintToken({
      ...faucetContract,
      functionName: "mint",
      args: [mintTo as `0x${string}`, parseUnits(mintAmount, decimals)]
    }, { onSuccess: () => setTimeout(() => refetch(), 2000) });
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTo || !transferAmount) return;
    transferToken({
      ...faucetContract,
      functionName: "transfer",
      args: [transferTo as `0x${string}`, parseUnits(transferAmount, decimals)]
    }, { onSuccess: () => setTimeout(() => refetch(), 2000) });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Information Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-purple-500/50 transition-colors flex flex-col justify-between">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
        <div>
          <h2 className="text-xl font-bold mb-6 text-slate-200">Token Info</h2>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">Name / Symbol</span>
              <span className="font-semibold">{name || "..."} ({symbol || "..."})</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">Total Supply</span>
              <span className="font-mono">{totalSupply}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 bg-purple-900/10 p-2 rounded -mx-2">
              <span className="text-purple-300 font-medium">Your Balance</span>
              <span className="font-mono font-bold text-purple-400">{balance} {symbol}</span>
            </div>
            <div className="flex justify-between pt-2 items-center">
              <span className="text-slate-400">Next Claim</span>
              <Countdown targetTimeSec={nextClaimTime} />
            </div>
          </div>
        </div>
        
        {/* Connection info */}
        <div className="mt-8 pt-4 border-t border-slate-800 text-xs text-slate-500 text-center flex flex-col gap-1">
           <span>Connected to Foundry Local</span>
           <span className="break-all font-mono opacity-50">Contract: {CONTRACT_ADDRESS}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-6">
        {/* Faucet Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl hover:border-pink-500/50 transition-colors">
          <h2 className="text-xl font-bold mb-4 text-slate-200">Faucet</h2>
          <p className="text-sm text-slate-400 mb-6">Receive free tokens every 24 hours.</p>
          <button
            onClick={handleRequest}
            disabled={isReqPen || isReqTxLoading || (nextClaimTime * 1000 > Date.now())}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold uppercase tracking-wider text-sm transition-all active:scale-95 shadow-lg shadow-pink-500/20"
          >
            {isReqPen || isReqTxLoading ? "Processing Tx..." : "Request Tokens"}
          </button>
        </div>

        {/* Transfer Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl hover:border-blue-500/50 transition-colors">
          <h2 className="text-xl font-bold mb-4 text-slate-200">Transfer</h2>
          <form onSubmit={handleTransfer} className="space-y-4">
            <input
              type="text"
              placeholder="Recipient Address (0x...)"
              value={transferTo}
              onChange={e => setTransferTo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
            />
            <input
              type="number"
              placeholder="Amount"
              value={transferAmount}
              onChange={e => setTransferAmount(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={isTransPen || isTransTxLoading}
              className="w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white py-2 rounded-lg text-sm transition-colors border border-slate-700 hover:border-blue-500"
            >
              {isTransPen || isTransTxLoading ? "Processing Tx..." : "Send Tokens"}
            </button>
          </form>
        </div>

        {/* Owner Mint Card */}
        {isOwner && (
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl hover:border-amber-500/60 transition-colors">
            <h2 className="text-xl font-bold mb-4 text-amber-200 flex items-center gap-2">
              <span className="text-xl">👑</span> Owner Mint
            </h2>
            <form onSubmit={handleMint} className="space-y-4">
              <input
                type="text"
                placeholder="Recipient Address"
                value={mintTo}
                onChange={e => setMintTo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors font-mono"
              />
              <input
                type="number"
                placeholder="Amount to mint"
                value={mintAmount}
                onChange={e => setMintAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
              />
              <button
                type="submit"
                disabled={isMintPen || isMintTxLoading}
                className="w-full bg-amber-600/20 hover:bg-amber-600/40 text-amber-500 disabled:opacity-50 py-2 rounded-lg text-sm transition-colors border border-amber-600/50"
              >
                {isMintPen || isMintTxLoading ? "Processing Tx..." : "Mint Tokens"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
