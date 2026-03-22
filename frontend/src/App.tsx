import Dashboard from "./components/Dashboard";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected } from "wagmi/connectors";

function App() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  return (
    <div className="min-h-screen flex flex-col items-center p-8 bg-slate-950 text-slate-50 font-sans selection:bg-purple-900 selection:text-white">
      <header className="w-full max-w-4xl flex justify-between items-center mb-12">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          FaucetToken DApp
        </h1>
        {isConnected ? (
          <div className="flex items-center gap-4">
            <span className="bg-slate-800 px-4 py-2 rounded-full text-sm border border-slate-700 font-mono">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </span>
            <button
              onClick={() => disconnect()}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-full text-sm font-semibold transition-colors"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={() => connect({ connector: injected() })}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-full font-semibold transition-colors shadow-lg shadow-purple-500/30"
          >
            Connect Wallet
          </button>
        )}
      </header>

      <main className="w-full max-w-4xl flex-1 flex flex-col gap-8">
        {!isConnected ? (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-800 rounded-3xl">
            <p className="text-slate-400 text-lg">Please connect your wallet to interact with the Faucet.</p>
          </div>
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}

export default App;
