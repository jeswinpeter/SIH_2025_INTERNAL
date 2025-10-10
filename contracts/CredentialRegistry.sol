// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CredentialRegistry
 * @dev Smart contract for managing blockchain-based credential registry
 * @author SkillMaash Team
 */
contract CredentialRegistry is AccessControl, Pausable, ReentrancyGuard {
    // Role definitions
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");

    // Struct to store credential information
    struct Credential {
        bytes32 credentialHash;
        address holder;
        address issuer;
        string metadata; // JSON string containing course, institution, etc.
        uint256 issuedAt;
        bool isValid;
        bool exists;
    }

    // Mapping from credential hash to credential details
    mapping(bytes32 => Credential) public credentials;

    // Mapping from holder address to their credential hashes
    mapping(address => bytes32[]) public holderCredentials;

    // Mapping from issuer address to their issued credential hashes
    mapping(address => bytes32[]) public issuerCredentials;

    // Array to store all authorized issuer addresses
    address[] public authorizedIssuers;

    // Mapping to check if an address is an authorized issuer
    mapping(address => bool) public isAuthorizedIssuer;

    // Events
    event IssuerRegistered(address indexed issuer, address indexed admin);
    event IssuerRevoked(address indexed issuer, address indexed admin);
    event CredentialIssued(
        bytes32 indexed credentialHash,
        address indexed holder,
        address indexed issuer,
        string metadata
    );
    event CredentialRevoked(
        bytes32 indexed credentialHash,
        address indexed issuer,
        string reason
    );
    event CredentialVerified(
        bytes32 indexed credentialHash,
        address indexed verifier
    );

    // Custom errors
    error UnauthorizedIssuer();
    error CredentialAlreadyExists();
    error CredentialNotFound();
    error CredentialAlreadyRevoked();
    error OnlyIssuerCanRevoke();
    error InvalidCredentialHash();
    error IssuerAlreadyRegistered();
    error IssuerNotRegistered();

    /**
     * @dev Constructor sets up roles and initial admin
     */
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    /**
     * @dev Modifier to check if caller is an authorized issuer
     */
    modifier onlyAuthorizedIssuer() {
        if (!hasRole(ISSUER_ROLE, msg.sender)) {
            revert UnauthorizedIssuer();
        }
        _;
    }

    /**
     * @dev Register a new issuer (only admin can call)
     * @param issuer Address of the institution/issuer to authorize
     */
    function registerIssuer(
        address issuer
    ) external onlyRole(ADMIN_ROLE) whenNotPaused {
        if (isAuthorizedIssuer[issuer]) {
            revert IssuerAlreadyRegistered();
        }

        _grantRole(ISSUER_ROLE, issuer);
        isAuthorizedIssuer[issuer] = true;
        authorizedIssuers.push(issuer);

        emit IssuerRegistered(issuer, msg.sender);
    }

    /**
     * @dev Revoke issuer authorization (only admin can call)
     * @param issuer Address of the issuer to revoke
     */
    function revokeIssuer(
        address issuer
    ) external onlyRole(ADMIN_ROLE) whenNotPaused {
        if (!isAuthorizedIssuer[issuer]) {
            revert IssuerNotRegistered();
        }

        _revokeRole(ISSUER_ROLE, issuer);
        isAuthorizedIssuer[issuer] = false;

        // Remove from authorizedIssuers array
        for (uint256 i = 0; i < authorizedIssuers.length; i++) {
            if (authorizedIssuers[i] == issuer) {
                authorizedIssuers[i] = authorizedIssuers[
                    authorizedIssuers.length - 1
                ];
                authorizedIssuers.pop();
                break;
            }
        }

        emit IssuerRevoked(issuer, msg.sender);
    }

    /**
     * @dev Issue a new credential
     * @param credentialHash Unique hash of the credential
     * @param holder Address of the credential holder
     * @param metadata JSON string containing credential details
     */
    function issueCredential(
        bytes32 credentialHash,
        address holder,
        string calldata metadata
    ) external onlyAuthorizedIssuer whenNotPaused nonReentrant {
        if (credentialHash == bytes32(0)) {
            revert InvalidCredentialHash();
        }

        if (credentials[credentialHash].exists) {
            revert CredentialAlreadyExists();
        }

        // Create credential
        credentials[credentialHash] = Credential({
            credentialHash: credentialHash,
            holder: holder,
            issuer: msg.sender,
            metadata: metadata,
            issuedAt: block.timestamp,
            isValid: true,
            exists: true
        });

        // Add to holder's credentials
        holderCredentials[holder].push(credentialHash);

        // Add to issuer's credentials
        issuerCredentials[msg.sender].push(credentialHash);

        emit CredentialIssued(credentialHash, holder, msg.sender, metadata);
    }

    /**
     * @dev Verify a credential by its hash
     * @param credentialHash Hash of the credential to verify
     * @return isValid Whether the credential is valid
     * @return holder Address of the credential holder
     * @return issuer Address of the credential issuer
     * @return metadata Credential metadata
     * @return issuedAt Timestamp when credential was issued
     */
    function verifyCredential(
        bytes32 credentialHash
    )
        external
        view
        returns (
            bool isValid,
            address holder,
            address issuer,
            string memory metadata,
            uint256 issuedAt
        )
    {
        Credential storage cred = credentials[credentialHash];

        if (!cred.exists) {
            return (false, address(0), address(0), "", 0);
        }

        return (
            cred.isValid,
            cred.holder,
            cred.issuer,
            cred.metadata,
            cred.issuedAt
        );
    }

    /**
     * @dev Revoke a credential (only issuer can revoke their own credentials)
     * @param credentialHash Hash of the credential to revoke
     * @param reason Reason for revocation
     */
    function revokeCredential(
        bytes32 credentialHash,
        string calldata reason
    ) external whenNotPaused nonReentrant {
        Credential storage cred = credentials[credentialHash];

        if (!cred.exists) {
            revert CredentialNotFound();
        }

        if (cred.issuer != msg.sender) {
            revert OnlyIssuerCanRevoke();
        }

        if (!cred.isValid) {
            revert CredentialAlreadyRevoked();
        }

        cred.isValid = false;

        emit CredentialRevoked(credentialHash, msg.sender, reason);
    }

    /**
     * @dev Get credential status
     * @param credentialHash Hash of the credential
     * @return exists Whether credential exists
     * @return isValid Whether credential is valid (not revoked)
     */
    function getCredentialStatus(
        bytes32 credentialHash
    ) external view returns (bool exists, bool isValid) {
        Credential storage cred = credentials[credentialHash];
        return (cred.exists, cred.isValid);
    }

    /**
     * @dev Get all credentials held by an address
     * @param holder Address of the credential holder
     * @return Array of credential hashes
     */
    function getHolderCredentials(
        address holder
    ) external view returns (bytes32[] memory) {
        return holderCredentials[holder];
    }

    /**
     * @dev Get all credentials issued by an issuer
     * @param issuer Address of the issuer
     * @return Array of credential hashes
     */
    function getIssuerCredentials(
        address issuer
    ) external view returns (bytes32[] memory) {
        return issuerCredentials[issuer];
    }

    /**
     * @dev Get all authorized issuers
     * @return Array of authorized issuer addresses
     */
    function getAuthorizedIssuers() external view returns (address[] memory) {
        return authorizedIssuers;
    }

    /**
     * @dev Check if an address is an authorized issuer
     * @param issuer Address to check
     * @return Whether the address is an authorized issuer
     */
    function isIssuerAuthorized(address issuer) external view returns (bool) {
        return hasRole(ISSUER_ROLE, issuer);
    }

    /**
     * @dev Get total number of credentials issued
     * @return count Total credential count
     */
    function getTotalCredentialsCount() external view returns (uint256 count) {
        // This is a simple implementation - in production you might want to track this more efficiently
        count = 0;
        for (uint256 i = 0; i < authorizedIssuers.length; i++) {
            count += issuerCredentials[authorizedIssuers[i]].length;
        }
    }

    /**
     * @dev Emergency pause function (only admin)
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause function (only admin)
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Emit verification event for tracking purposes
     * @param credentialHash Hash of the credential being verified
     */
    function logVerification(bytes32 credentialHash) external {
        if (credentials[credentialHash].exists) {
            emit CredentialVerified(credentialHash, msg.sender);
        }
    }
}
