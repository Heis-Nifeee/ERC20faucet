// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/FaucetToken.sol";

contract FaucetTokenTest is Test {
    FaucetToken public token;
    address public owner = address(1);
    address public user1 = address(2);
    address public user2 = address(3);

    function setUp() public {
        vm.prank(owner);
        token = new FaucetToken();
    }

    function testNameAndSymbol() public {
        assertEq(token.name(), "Faucet Token");
        assertEq(token.symbol(), "FTK");
    }

    function testRequestTokenSuccess() public {
        vm.prank(user1);
        token.requestToken();

        assertEq(token.balanceOf(user1), token.FAUCET_AMOUNT());
        assertEq(token.nextClaimTime(user1), block.timestamp + 24 hours);
    }

    function testRequestTokenRevertsBefore24Hours() public {
        vm.startPrank(user1);
        token.requestToken();
        
        // Try immediately
        vm.expectRevert(abi.encodeWithSelector(FaucetToken.ClaimTooEarly.selector, 24 hours));
        token.requestToken();
        
        // Fast forward 23 hours
        vm.warp(block.timestamp + 23 hours);
        vm.expectRevert(abi.encodeWithSelector(FaucetToken.ClaimTooEarly.selector, 1 hours));
        token.requestToken();

        // Fast forward another 1 hour (24 total)
        vm.warp(block.timestamp + 1 hours);
        token.requestToken(); // Should succeed

        assertEq(token.balanceOf(user1), token.FAUCET_AMOUNT() * 2);
        vm.stopPrank();
    }

    function testMintSuccess() public {
        uint256 mintAmount = 1000 * 10**18;
        vm.prank(owner);
        token.mint(user2, mintAmount);

        assertEq(token.balanceOf(user2), mintAmount);
    }

    function testMintRevertsNotOwner() public {
        uint256 mintAmount = 1000 * 10**18;
        vm.prank(user1);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, user1));
        token.mint(user2, mintAmount);
    }

    function testMintRevertsExceedMaxSupply() public {
        uint256 maxSupply = token.MAX_SUPPLY();
        
        vm.prank(owner);
        vm.expectRevert(FaucetToken.ExceedsMaxSupply.selector);
        token.mint(user2, maxSupply + 1);
    }
    
    function testRequestTokenRevertsExceedMaxSupply() public {
        uint256 maxSupply = token.MAX_SUPPLY();
        uint256 faucetAmount = token.FAUCET_AMOUNT();
        
        // Mint up to almost max supply
        vm.prank(owner);
        token.mint(owner, maxSupply - (faucetAmount - 1));
        
        // Try to request token which would put it over the edge
        vm.prank(user1);
        vm.expectRevert(FaucetToken.ExceedsMaxSupply.selector);
        token.requestToken();
    }
}
