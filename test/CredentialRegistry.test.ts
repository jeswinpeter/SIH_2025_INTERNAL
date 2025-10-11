import { expect } from "chai";
import { ethers } from "ethers";
import hre from "hardhat";
import { CredentialRegistry } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("CredentialRegistry", function () {
  let credentialRegistry: CredentialRegistry;
  let admin: SignerWithAddress;
  let issuer1: SignerWithAddress;
  let issuer2: SignerWithAddress;
  let holder1: SignerWithAddress;
  let holder2: SignerWithAddress;
  let verifier: SignerWithAddress;
  let unauthorized: SignerWithAddress;

  const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
  const ISSUER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ISSUER_ROLE"));

  // Sample credential data
  const sampleCredential = {
    hash: ethers.keccak256(ethers.toUtf8Bytes("credential1")),
    metadata: JSON.stringify({
      course: "Blockchain Development",
      institution: "Tech University",
      grade: "A+",
      completionDate: "2024-01-15"
    })
  };

  beforeEach(async function () {
    [admin, issuer1, issuer2, holder1, holder2, verifier, unauthorized] = await hre.ethers.getSigners();

    const CredentialRegistryFactory = await hre.ethers.getContractFactory("CredentialRegistry");
    credentialRegistry = (await CredentialRegistryFactory.deploy()) as unknown as CredentialRegistry;
    await credentialRegistry.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the deployer as admin", async function () {
      expect(await credentialRegistry.hasRole(ADMIN_ROLE, admin.address)).to.be.true;
      expect(await credentialRegistry.hasRole(await credentialRegistry.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
    });

    it("Should start with no authorized issuers", async function () {
      const issuers = await credentialRegistry.getAuthorizedIssuers();
      expect(issuers).to.have.length(0);
    });

    it("Should not be paused initially", async function () {
      expect(await credentialRegistry.paused()).to.be.false;
    });
  });

  describe("Issuer Management", function () {
    describe("Register Issuer", function () {
      it("Should allow admin to register an issuer", async function () {
        await expect(credentialRegistry.registerIssuer(issuer1.address))
          .to.emit(credentialRegistry, "IssuerRegistered")
          .withArgs(issuer1.address, admin.address);

        expect(await credentialRegistry.isIssuerAuthorized(issuer1.address)).to.be.true;
        expect(await credentialRegistry.isAuthorizedIssuer(issuer1.address)).to.be.true;

        const issuers = await credentialRegistry.getAuthorizedIssuers();
        expect(issuers).to.include(issuer1.address);
      });

      it("Should not allow non-admin to register an issuer", async function () {
        await expect(credentialRegistry.connect(issuer1).registerIssuer(issuer2.address))
          .to.be.revertedWithCustomError(credentialRegistry, "AccessControlUnauthorizedAccount");
      });

      it("Should not allow registering the same issuer twice", async function () {
        await credentialRegistry.registerIssuer(issuer1.address);
        await expect(credentialRegistry.registerIssuer(issuer1.address))
          .to.be.revertedWithCustomError(credentialRegistry, "IssuerAlreadyRegistered");
      });
    });

    describe("Revoke Issuer", function () {
      beforeEach(async function () {
        await credentialRegistry.registerIssuer(issuer1.address);
      });

      it("Should allow admin to revoke an issuer", async function () {
        await expect(credentialRegistry.revokeIssuer(issuer1.address))
          .to.emit(credentialRegistry, "IssuerRevoked")
          .withArgs(issuer1.address, admin.address);

        expect(await credentialRegistry.isIssuerAuthorized(issuer1.address)).to.be.false;
        expect(await credentialRegistry.isAuthorizedIssuer(issuer1.address)).to.be.false;

        const issuers = await credentialRegistry.getAuthorizedIssuers();
        expect(issuers).to.not.include(issuer1.address);
      });

      it("Should not allow non-admin to revoke an issuer", async function () {
        await expect(credentialRegistry.connect(issuer1).revokeIssuer(issuer1.address))
          .to.be.revertedWithCustomError(credentialRegistry, "AccessControlUnauthorizedAccount");
      });

      it("Should not allow revoking an unregistered issuer", async function () {
        await expect(credentialRegistry.revokeIssuer(issuer2.address))
          .to.be.revertedWithCustomError(credentialRegistry, "IssuerNotRegistered");
      });
    });
  });

  describe("Credential Issuance", function () {
    beforeEach(async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
    });

    it("Should allow authorized issuer to issue a credential", async function () {
      await expect(
        credentialRegistry.connect(issuer1).issueCredential(
          sampleCredential.hash,
          holder1.address,
          sampleCredential.metadata
        )
      )
        .to.emit(credentialRegistry, "CredentialIssued")
        .withArgs(sampleCredential.hash, holder1.address, issuer1.address, sampleCredential.metadata);

      const [isValid, holder, issuer, metadata, issuedAt] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      expect(isValid).to.be.true;
      expect(holder).to.equal(holder1.address);
      expect(issuer).to.equal(issuer1.address);
      expect(metadata).to.equal(sampleCredential.metadata);
      expect(issuedAt).to.be.gt(0);
    });

    it("Should not allow unauthorized issuer to issue a credential", async function () {
      await expect(
        credentialRegistry.connect(unauthorized).issueCredential(
          sampleCredential.hash,
          holder1.address,
          sampleCredential.metadata
        )
      ).to.be.revertedWithCustomError(credentialRegistry, "UnauthorizedIssuer");
    });

    it("Should not allow issuing credential with zero hash", async function () {
      await expect(
        credentialRegistry.connect(issuer1).issueCredential(
          ethers.ZeroHash,
          holder1.address,
          sampleCredential.metadata
        )
      ).to.be.revertedWithCustomError(credentialRegistry, "InvalidCredentialHash");
    });

    it("Should not allow issuing duplicate credentials", async function () {
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );

      await expect(
        credentialRegistry.connect(issuer1).issueCredential(
          sampleCredential.hash,
          holder2.address,
          sampleCredential.metadata
        )
      ).to.be.revertedWithCustomError(credentialRegistry, "CredentialAlreadyExists");
    });

    it("Should add credential to holder's list", async function () {
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );

      const holderCredentials = await credentialRegistry.getHolderCredentials(holder1.address);
      expect(holderCredentials).to.include(sampleCredential.hash);
    });

    it("Should add credential to issuer's list", async function () {
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );

      const issuerCredentials = await credentialRegistry.getIssuerCredentials(issuer1.address);
      expect(issuerCredentials).to.include(sampleCredential.hash);
    });
  });

  describe("Credential Verification", function () {
    beforeEach(async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );
    });

    it("Should return correct credential information for valid credential", async function () {
      const [isValid, holder, issuer, metadata, issuedAt] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      
      expect(isValid).to.be.true;
      expect(holder).to.equal(holder1.address);
      expect(issuer).to.equal(issuer1.address);
      expect(metadata).to.equal(sampleCredential.metadata);
      expect(issuedAt).to.be.gt(0);
    });

    it("Should return false for non-existent credential", async function () {
      const nonExistentHash = ethers.keccak256(ethers.toUtf8Bytes("nonexistent"));
      const [isValid, holder, issuer, metadata, issuedAt] = await credentialRegistry.verifyCredential(nonExistentHash);
      
      expect(isValid).to.be.false;
      expect(holder).to.equal(ethers.ZeroAddress);
      expect(issuer).to.equal(ethers.ZeroAddress);
      expect(metadata).to.equal("");
      expect(issuedAt).to.equal(0);
    });

    it("Should emit verification event when logging verification", async function () {
      await expect(credentialRegistry.connect(verifier).logVerification(sampleCredential.hash))
        .to.emit(credentialRegistry, "CredentialVerified")
        .withArgs(sampleCredential.hash, verifier.address);
    });

    it("Should return correct credential status", async function () {
      const [exists, isValid] = await credentialRegistry.getCredentialStatus(sampleCredential.hash);
      expect(exists).to.be.true;
      expect(isValid).to.be.true;
    });
  });

  describe("Credential Revocation", function () {
    beforeEach(async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );
    });

    it("Should allow issuer to revoke their own credential", async function () {
      const reason = "Course content updated";
      
      await expect(
        credentialRegistry.connect(issuer1).revokeCredential(sampleCredential.hash, reason)
      )
        .to.emit(credentialRegistry, "CredentialRevoked")
        .withArgs(sampleCredential.hash, issuer1.address, reason);

      const [isValid] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      expect(isValid).to.be.false;
    });

    it("Should not allow non-issuer to revoke credential", async function () {
      await credentialRegistry.registerIssuer(issuer2.address);
      
      await expect(
        credentialRegistry.connect(issuer2).revokeCredential(sampleCredential.hash, "unauthorized")
      ).to.be.revertedWithCustomError(credentialRegistry, "OnlyIssuerCanRevoke");
    });

    it("Should not allow revoking non-existent credential", async function () {
      const nonExistentHash = ethers.keccak256(ethers.toUtf8Bytes("nonexistent"));
      
      await expect(
        credentialRegistry.connect(issuer1).revokeCredential(nonExistentHash, "reason")
      ).to.be.revertedWithCustomError(credentialRegistry, "CredentialNotFound");
    });

    it("Should not allow revoking already revoked credential", async function () {
      await credentialRegistry.connect(issuer1).revokeCredential(sampleCredential.hash, "first revocation");
      
      await expect(
        credentialRegistry.connect(issuer1).revokeCredential(sampleCredential.hash, "second revocation")
      ).to.be.revertedWithCustomError(credentialRegistry, "CredentialAlreadyRevoked");
    });

    it("Should maintain credential existence after revocation", async function () {
      await credentialRegistry.connect(issuer1).revokeCredential(sampleCredential.hash, "reason");
      
      const [exists, isValid] = await credentialRegistry.getCredentialStatus(sampleCredential.hash);
      expect(exists).to.be.true;
      expect(isValid).to.be.false;
    });
  });

  describe("Query Functions", function () {
    beforeEach(async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      await credentialRegistry.registerIssuer(issuer2.address);
      
      const credential1Hash = ethers.keccak256(ethers.toUtf8Bytes("credential1"));
      const credential2Hash = ethers.keccak256(ethers.toUtf8Bytes("credential2"));
      
      await credentialRegistry.connect(issuer1).issueCredential(credential1Hash, holder1.address, "metadata1");
      await credentialRegistry.connect(issuer2).issueCredential(credential2Hash, holder2.address, "metadata2");
    });

    it("Should return correct authorized issuers list", async function () {
      const issuers = await credentialRegistry.getAuthorizedIssuers();
      expect(issuers).to.have.length(2);
      expect(issuers).to.include(issuer1.address);
      expect(issuers).to.include(issuer2.address);
    });

    it("Should return correct total credentials count", async function () {
      const count = await credentialRegistry.getTotalCredentialsCount();
      expect(count).to.equal(2);
    });

    it("Should return holder credentials correctly", async function () {
      const credential3Hash = ethers.keccak256(ethers.toUtf8Bytes("credential3"));
      await credentialRegistry.connect(issuer1).issueCredential(credential3Hash, holder1.address, "metadata3");
      
      const holderCredentials = await credentialRegistry.getHolderCredentials(holder1.address);
      expect(holderCredentials).to.have.length(2);
    });

    it("Should return issuer credentials correctly", async function () {
      const credential3Hash = ethers.keccak256(ethers.toUtf8Bytes("credential3"));
      await credentialRegistry.connect(issuer1).issueCredential(credential3Hash, holder2.address, "metadata3");
      
      const issuerCredentials = await credentialRegistry.getIssuerCredentials(issuer1.address);
      expect(issuerCredentials).to.have.length(2);
    });
  });

  describe("Emergency Functions", function () {
    beforeEach(async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
    });

    it("Should allow admin to pause the contract", async function () {
      await credentialRegistry.pause();
      expect(await credentialRegistry.paused()).to.be.true;
    });

    it("Should not allow non-admin to pause the contract", async function () {
      await expect(credentialRegistry.connect(issuer1).pause())
        .to.be.revertedWithCustomError(credentialRegistry, "AccessControlUnauthorizedAccount");
    });

    it("Should allow admin to unpause the contract", async function () {
      await credentialRegistry.pause();
      await credentialRegistry.unpause();
      expect(await credentialRegistry.paused()).to.be.false;
    });

    it("Should prevent operations when paused", async function () {
      await credentialRegistry.pause();
      
      await expect(
        credentialRegistry.registerIssuer(issuer2.address)
      ).to.be.revertedWithCustomError(credentialRegistry, "EnforcedPause");
      
      await expect(
        credentialRegistry.connect(issuer1).issueCredential(
          sampleCredential.hash,
          holder1.address,
          sampleCredential.metadata
        )
      ).to.be.revertedWithCustomError(credentialRegistry, "EnforcedPause");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle empty metadata", async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        ""
      );
      
      const [, , , metadata] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      expect(metadata).to.equal("");
    });

    it("Should handle large metadata", async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      const largeMetadata = "x".repeat(1000);
      
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        largeMetadata
      );
      
      const [, , , metadata] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      expect(metadata).to.equal(largeMetadata);
    });

    it("Should maintain state consistency after issuer revocation", async function () {
      await credentialRegistry.registerIssuer(issuer1.address);
      
      await credentialRegistry.connect(issuer1).issueCredential(
        sampleCredential.hash,
        holder1.address,
        sampleCredential.metadata
      );
      
      // Revoke issuer
      await credentialRegistry.revokeIssuer(issuer1.address);
      
      // Credential should still be verifiable
      const [isValid] = await credentialRegistry.verifyCredential(sampleCredential.hash);
      expect(isValid).to.be.true;
      
      // But issuer should not be able to issue new credentials
      await expect(
        credentialRegistry.connect(issuer1).issueCredential(
          ethers.keccak256(ethers.toUtf8Bytes("new-credential")),
          holder1.address,
          "metadata"
        )
      ).to.be.revertedWithCustomError(credentialRegistry, "UnauthorizedIssuer");
    });
  });
});