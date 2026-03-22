export const faucetTokenAbi = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function nextClaimTime(address user) view returns (uint256)",
  "function requestToken()",
  "function mint(address to, uint256 amount)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function owner() view returns (address)",
  "function decimals() view returns (uint8)",
  "error ClaimTooEarly(uint256 timeRemaining)",
  "error ExceedsMaxSupply()"
] as const;
