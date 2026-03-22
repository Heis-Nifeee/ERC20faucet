# Faucet Token (FTK) & Frontend

A full-stack Web3 application featuring an ERC20 token with built-in faucet capabilities and a React-based user interface.

## 🌟 Features
- **Faucet Token (FTK):** Custom ERC20 token with a 10M `MAX_SUPPLY`.
- **Time-Locked Faucet:** Users can claim 100 FTK every 24 hours via the `requestToken()` function.
- **Owner Minting:** Admin can `mint()` additional tokens up to the max supply limit.
- **Modern Web3 Frontend:** Built with React, TypeScript, Vite, Wagmi, and Viem for seamless blockchain interactions.

## 🛠️ Technology Stack
- **Smart Contracts:** [Foundry](https://getfoundry.sh/) (Solidity ^0.8.20, OpenZeppelin Contracts).
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Wagmi, Viem.

## 🚀 Getting Started

### 1. Smart Contract (Foundry)
Located in the root directory.

```bash
# Install dependencies
forge install

# Compile contracts
forge build

# Run tests
forge test

# Start local node
anvil

# Deploy (Example with local local node)
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast -vvvv
```

### 2. Frontend (React + Vite)
Located in the `frontend` directory.

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

## 📜 Contract Details
- **Name:** Faucet Token
- **Symbol:** FTK
- **Max Supply:** 10,000,000 FTK
- **Faucet Amount:** 100 FTK / 24 hrs
# ERC20faucet
