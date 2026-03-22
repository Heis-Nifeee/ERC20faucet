// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FaucetToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10**18;
    uint256 public constant FAUCET_AMOUNT = 100 * 10**18;
    
    mapping(address => uint256) public nextClaimTime;

    error ExceedsMaxSupply();
    error ClaimTooEarly(uint256 timeRemaining);

    constructor() ERC20("Faucet Token", "FTK") Ownable(msg.sender) {}

    /**
     * @dev Allows any user to claim FAUCET_AMOUNT tokens every 24 hours.
     */
    function requestToken() external {
        if (block.timestamp < nextClaimTime[msg.sender]) {
            revert ClaimTooEarly(nextClaimTime[msg.sender] - block.timestamp);
        }
        
        if (totalSupply() + FAUCET_AMOUNT > MAX_SUPPLY) {
            revert ExceedsMaxSupply();
        }

        nextClaimTime[msg.sender] = block.timestamp + 24 hours;
        _mint(msg.sender, FAUCET_AMOUNT);
    }

    /**
     * @dev Allows owner to mint tokens up to the max supply.
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (totalSupply() + amount > MAX_SUPPLY) {
            revert ExceedsMaxSupply();
        }
        _mint(to, amount);
    }
}
