pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Create2.sol";
import "./SimpleERC20.sol";
contract TokenFactory is ReentrancyGuard, Ownable2Step {
    uint256 public creationFee; 
    address payable public feeReceiver;

    bytes32 public constant INIT_CODE_HASH = keccak256(type(SimpleERC20).creationCode);

    event TokenCreated(
        address indexed token,
        string name,
        string symbol,
        uint256 supply,
        address indexed owner,
        uint256 fee,
        uint256 timestamp
    );
    event FeeUpdated(uint256 newFee);
    event FeeReceiverUpdated(address indexed newReceiver);

    address[] public allTokens;
    mapping(string => bool) public symbolExists;
    mapping(address => address[]) public tokensByOwner;

    constructor(uint256 _initialFee, address payable _feeReceiver) Ownable(msg.sender){
        creationFee = _initialFee;
        feeReceiver = _feeReceiver;
    }

    function createToken(
        string calldata name,
        string calldata symbol,
        uint256 initialSupply,
        bytes32 salt
    ) external payable nonReentrant returns (address token) {
        require(bytes(name).length > 0, "Name empty");
        require(bytes(name).length <= 50, "Name too long");
        require(bytes(symbol).length >= 2 && bytes(symbol).length <= 10, "Symbol invalid");
        require(initialSupply > 0, "Supply > 0");
        require(!symbolExists[symbol], "Symbol taken");
        require(msg.value >= creationFee, "Fee insufficient");

        bytes memory bytecode = abi.encodePacked(
            type(SimpleERC20).creationCode,
            abi.encode(name, symbol, initialSupply, msg.sender)
        );

        token = Create2.computeAddress(salt, keccak256(bytecode), address(this));
        require(token.code.length == 0, "Token exists");

        SimpleERC20 newToken = SimpleERC20(Create2.deploy(0, salt, bytecode));

        // === Cập nhật state ===
        allTokens.push(address(newToken));
        symbolExists[symbol] = true;
        tokensByOwner[msg.sender].push(address(newToken));

        // === Chuyển fee ===
        if (msg.value > 0) {
            feeReceiver.transfer(msg.value);
        }

        emit TokenCreated(
            address(newToken),
            name,
            symbol,
            initialSupply,
            msg.sender,
            msg.value,
            block.timestamp
        );

        return address(newToken);
    }

    /**
     * @dev Dự đoán địa chỉ token trước khi tạo
     */
    function predictTokenAddress(
        string calldata name,
        string calldata symbol,
        uint256 initialSupply,
        bytes32 salt
    ) external view returns (address) {
        bytes memory bytecode = abi.encodePacked(
            type(SimpleERC20).creationCode,
            abi.encode(name, symbol, initialSupply, address(0)) // owner không ảnh hưởng
        );
        return Create2.computeAddress(salt, keccak256(bytecode), address(this));
    }

    // === ADMIN FUNCTIONS ===
    function setCreationFee(uint256 _fee) external onlyOwner {
        creationFee = _fee;
        emit FeeUpdated(_fee);
    }

    function setFeeReceiver(address payable _receiver) external onlyOwner {
        require(_receiver != address(0), "Zero address");
        feeReceiver = _receiver;
        emit FeeReceiverUpdated(_receiver);
    }

    // === VIEW FUNCTIONS ===
    function getTokensByOwner(address owner) external view returns (address[] memory) {
        return tokensByOwner[owner];
    }

    function getAllTokens() external view returns (address[] memory) {
        return allTokens;
    }

    function totalTokens() external view returns (uint256) {
        return allTokens.length;
    }
}