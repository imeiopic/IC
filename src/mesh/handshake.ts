import { ethers } from 'ethers';

/**
 * Validates a node's signature using EIP-191 (standard Ethereum signing).
 * This allows nodes to prove ownership of an address (the DID) by signing a challenge.
 */
export async function verifyNodeHandshake(
  nodeAddress: string,    // The node's Ethereum-compatible address
  signature: string,      // The hex-encoded signature
  challenge: string       // The message the node signed
): Promise<boolean> {
  try {
    // 1. Verify the signature against the message
    // ethers.verifyMessage automatically handles the EIP-191 prefix (\x19Ethereum Signed Message:\n...)
    const recoveredAddress = ethers.verifyMessage(challenge, signature);

    // 2. Validate against the expected address
    const isValid = recoveredAddress.toLowerCase() === nodeAddress.toLowerCase();

    if (!isValid) {
      console.warn(`[HANDSHAKE] Verification failed. Expected ${nodeAddress}, got ${recoveredAddress}`);
      return false;
    }

    return true;
  } catch (err) {
    console.error(`[HANDSHAKE] Cryptographic exception:`, err);
    return false;
  }
}

/**
 * Generates a challenge that is safe for Ethers signing
 */
export function generateHandshakeChallenge(): string {
  // Use a secure random hex string
  return `IOpic-Substrate-Handshake-${ethers.hexlify(ethers.randomBytes(16))}`;
}