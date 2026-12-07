import { NetworkId } from '../types';

/**
 * Donation handler contract addresses per network
 * These contracts are used to batch/distribute donations to multiple recipients
 */
export const DONATION_HANDLER_ADDRESSES: Record<number, string[]> = {
  [NetworkId.MAINNET]: [
    '0x97b2cb568e0880B99Cd16EFc6edFF5272Aa02676', // Giveth Donation Handler on Ethereum Mainnet
  ],
  [NetworkId.POLYGON]: [
    '0x4102E15f4621Fc45fCe8E07442A702BD49fcea4b', // Giveth Donation Handler on Polygon
    // Legacy Polygon handler kept for verifying historical donations.
    // The frontend no longer sends new donations to this address. Its
    // native-token donations are cut off: see NATIVE_DONATION_CUTOFF_BLOCKS.
    '0x6e349C56F512cB4250276BF36335c8dd618944A1',
  ],
  [NetworkId.OPTIMISM]: [
    '0x8D685A56C51Cf54685d3dB0Ea50748D3A2c2e0dC', // Giveth Donation Handler on Optimism
  ],
  [NetworkId.OPTIMISM_SEPOLIA]: [
    '0x0810d67AF8A815761C6E50A736aCd5EB0630606F', // Giveth Donation Handler on Optimism Sepolia (staging)
  ],
  [NetworkId.ARBITRUM]: [
    '0x97b2cb568e0880B99Cd16EFc6edFF5272Aa02676', // Giveth Donation Handler on Arbitrum
  ],
  [NetworkId.GNOSIS]: [
    '0x97b2cb568e0880B99Cd16EFc6edFF5272Aa02676', // Giveth Donation Handler on Gnosis
  ],
  [NetworkId.CELO]: [
    '0x97b2cb568e0880B99Cd16EFc6edFF5272Aa02676', // Giveth Donation Handler on Celo
  ],
  [NetworkId.BASE]: [
    '0x7a5D2A00a25b95fd8739bc52Cd79f8F971C37Ca1', // Giveth Donation Handler on Base
  ],
};

/**
 * Check if an address is a known donation handler contract
 */
export function isDonationHandlerAddress(
  networkId: number,
  address: string,
): boolean {
  const handlers = DONATION_HANDLER_ADDRESSES[networkId] || [];
  return handlers.some(
    (handler) => handler.toLowerCase() === address.toLowerCase(),
  );
}

/**
 * Handlers whose native-token donations are only trusted before a cutoff
 * block (GSEC-2026-002).
 *
 * The legacy Polygon handler runs an old implementation whose donateManyETH
 * never checks that the per-recipient amounts add up to msg.value. Native
 * funds left over by an under-summed batch can be paid out by anyone's
 * over-summed batch, whose DonationMade events then claim more than the
 * sender paid. The proxy can't be upgraded (its ProxyAdmin is owned by
 * another ProxyAdmin), so native donations through it are credited only up
 * to this block: the first block of 2026-06-01 UTC, about three weeks after
 * the frontend moved to the new handler (2026-05-06). ERC-20 donations are
 * unaffected: that path only ever spends the caller's own tokens.
 */
const NATIVE_DONATION_CUTOFF_BLOCKS: Record<number, Record<string, number>> = {
  [NetworkId.POLYGON]: {
    '0x6e349c56f512cb4250276bf36335c8dd618944a1': 87_732_731,
  },
};

/**
 * Whether a native-token DonationMade event emitted by `handlerAddress` in
 * `blockNumber` can be credited. Fails closed when the block is unknown for a
 * handler that has a cutoff.
 */
export function isNativeDonationAccepted(
  networkId: number,
  handlerAddress: string,
  blockNumber: number | null | undefined,
): boolean {
  const cutoff =
    NATIVE_DONATION_CUTOFF_BLOCKS[networkId]?.[handlerAddress.toLowerCase()];
  if (cutoff === undefined) {
    return true;
  }
  return typeof blockNumber === 'number' && blockNumber < cutoff;
}

/**
 * Get donation handler addresses for a network
 */
export function getDonationHandlerAddresses(networkId: number): string[] {
  return DONATION_HANDLER_ADDRESSES[networkId] || [];
}
