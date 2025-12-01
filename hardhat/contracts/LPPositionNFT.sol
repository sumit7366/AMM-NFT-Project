// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LPPositionNFT is ERC721, Ownable {
    uint256 private _nextId = 1;
    struct Position { uint256 share; string metadata; }
    mapping(uint256 => Position) public positions;

    constructor() ERC721("LPPosition", "LPN") {}

    function mintPosition(address to, uint256 share, string calldata metadata) external returns (uint256) {
        uint256 id = _nextId++;
        positions[id] = Position({ share: share, metadata: metadata });
        _safeMint(to, id);
        return id;
    }

    function burnOrReduce(uint256 tokenId, uint256 reduceShare, address to) external {
        require(_exists(tokenId), "no token");
        Position storage p = positions[tokenId];
        require(p.share >= reduceShare, "bad share");
        p.share -= reduceShare;
        if (p.share == 0) {
            _burn(tokenId);
        }
    }

    function tokenShare(uint256 tokenId) external view returns (uint256) {
        return positions[tokenId].share;
    }

    function tokenMetadata(uint256 tokenId) external view returns (string memory) {
        return positions[tokenId].metadata;
    }
}
