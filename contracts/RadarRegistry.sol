// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Web3 Radar — RadarRegistry
/// @notice On-chain anchor for the Web3 Radar MVP (Binance Agent ID Hackathon).
/// @dev Single contract, no proxy, no owner, no fees, no token, no payments,
///      no transfers, no upgrades. Nothing moves user assets: it only stores
///      each Agent ID holder's scan criteria and watchlist, and emits events
///      the frontend reads. Every state-changing function is gated on holding
///      an Agent ID (ERC-721, non-transferable) on the registry below.
interface IERC721 {
    function balanceOf(address owner) external view returns (uint256);
}

contract RadarRegistry {
    /// @notice Binance Agent ID registry (ERC-721, non-transferable).
    address public constant AGENT_ID_REGISTRY =
        0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F;

    /// @notice Maximum watchlist entries per user.
    uint256 public constant MAX_WATCHLIST = 50;

    /// @notice A user's scan criteria.
    /// @dev chainsMask bits: 1 = BSC, 2 = Ethereum, 4 = Solana, 8 = Base,
    ///      16 = Robinhood. maxFeeUsdCents is the max fee in US cents
    ///      (e.g. 400 = $4.00). `active` is set to true by setCriteria.
    struct Criteria {
        bool freeOnly;
        uint256 maxFeeUsdCents;
        uint256 chainsMask;
        bool active;
    }

    /// @notice Scan criteria per user address.
    mapping(address => Criteria) public criteria;

    /// @notice Watchlist (project/token contract addresses) per user address.
    mapping(address => address[]) public watchlist;

    event CriteriaSet(
        address indexed user,
        bool freeOnly,
        uint256 maxFeeUsdCents,
        uint256 chainsMask
    );
    event WatchAdded(address indexed user, address indexed token);
    event WatchRemoved(address indexed user, address indexed token);

    error NotAgentIdHolder();
    error DuplicateWatch(address token);
    error WatchNotFound(address token);
    error WatchlistFull();
    error ZeroAddress();

    /// @notice Reverts unless the caller holds at least one Agent ID.
    modifier onlyAgentIdHolder() {
        if (
            IERC721(AGENT_ID_REGISTRY).balanceOf(msg.sender) == 0
        ) revert NotAgentIdHolder();
        _;
    }

    /// @notice Save (or overwrite) the caller's scan criteria. Activates Radar.
    function setCriteria(
        bool freeOnly,
        uint256 maxFeeUsdCents,
        uint256 chainsMask
    ) external onlyAgentIdHolder {
        criteria[msg.sender] = Criteria({
            freeOnly: freeOnly,
            maxFeeUsdCents: maxFeeUsdCents,
            chainsMask: chainsMask,
            active: true
        });
        emit CriteriaSet(msg.sender, freeOnly, maxFeeUsdCents, chainsMask);
    }

    /// @notice Add a project/token contract address to the caller's watchlist.
    /// @dev Reverts on zero address, duplicate entry, or a full watchlist.
    function addWatch(address token) external onlyAgentIdHolder {
        if (token == address(0)) revert ZeroAddress();
        address[] storage list = watchlist[msg.sender];
        if (list.length >= MAX_WATCHLIST) revert WatchlistFull();
        for (uint256 i = 0; i < list.length; i++) {
            if (list[i] == token) revert DuplicateWatch(token);
        }
        list.push(token);
        emit WatchAdded(msg.sender, token);
    }

    /// @notice Remove a project/token contract address from the caller's
    ///         watchlist. Preserves the order of the remaining entries.
    /// @dev Reverts if the token is not on the caller's watchlist.
    function removeWatch(address token) external onlyAgentIdHolder {
        address[] storage list = watchlist[msg.sender];
        uint256 len = list.length;
        for (uint256 i = 0; i < len; i++) {
            if (list[i] == token) {
                for (uint256 j = i; j < len - 1; j++) {
                    list[j] = list[j + 1];
                }
                list.pop();
                emit WatchRemoved(msg.sender, token);
                return;
            }
        }
        revert WatchNotFound(token);
    }

    /// @notice Return the full watchlist for a user address.
    function getWatchlist(
        address user
    ) external view returns (address[] memory) {
        return watchlist[user];
    }
}
