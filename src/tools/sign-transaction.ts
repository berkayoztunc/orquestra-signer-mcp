import type { SolanaSigner } from '@solana/keychain-core';
import type { Tool, CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { Transaction, TransactionWithinSizeLimit, TransactionWithLifetime } from '@solana/transactions';
import type { Address } from '@solana/addresses';
import type { SignatureBytes } from '@solana/keys';
import {
  getBase64EncodedWireTransaction,
  getTransactionDecoder,
} from '@solana/transactions';
import { bindingMatches, isBinding, messageBinding } from '../binding.js';

export const signTransactionTool: Tool = {
  name: 'sign_transaction',
  description:
    'Signs a compiled Solana transaction. ' +
    'Accepts a base64-encoded compiled transaction wire format. ' +
    'Returns the signatures map as { signerAddress: base64Signature } and the ' +
    'fully-signed base64 wire transaction ready for broadcast. ' +
    'Pass `binding` to refuse anything other than the transaction that digest was taken ' +
    'over — if you had the transaction checked or simulated somewhere first, that check ' +
    'is only worth something if the same bytes reach the signer.',
  inputSchema: {
    type: 'object',
    properties: {
      transaction: {
        type: 'string',
        description:
          'Base64-encoded compiled Solana transaction (wire format). ' +
          'Build this with @solana/transaction-messages + compileTransaction().',
      },
      binding: {
        type: 'string',
        description:
          'Optional sha256 hex digest over the transaction MESSAGE. When present, the ' +
          'transaction is signed ONLY if it hashes to this. Omit it and behaviour is ' +
          'unchanged.',
      },
      binding_strength: {
        type: 'string',
        enum: ['exact'],
        description: 'Only `exact` is supported; it covers the blockhash. Defaults to `exact`.',
      },
    },
    required: ['transaction'],
  },
};

export async function handleSignTransaction(
  signer: SolanaSigner,
  args: unknown,
): Promise<CallToolResult> {
  if (
    !args ||
    typeof args !== 'object' ||
    !('transaction' in args) ||
    typeof (args as Record<string, unknown>)['transaction'] !== 'string'
  ) {
    return {
      isError: true,
      content: [
        { type: 'text', text: 'Invalid arguments: "transaction" (base64 string) is required.' },
      ],
    };
  }

  const base64Tx = (args as { transaction: string }).transaction;
  let txBytes: Uint8Array;
  try {
    txBytes = Uint8Array.from(Buffer.from(base64Tx, 'base64'));
  } catch {
    return {
      isError: true,
      content: [{ type: 'text', text: 'Failed to decode "transaction": invalid base64.' }],
    };
  }

  // Deserialize into a @solana/kit Transaction object using the codec.
  // The type assertion is safe: a wire-serialised transaction already satisfies
  // TransactionWithinSizeLimit (it was encoded) and TransactionWithLifetime (it has a blockhash).
  let decodedTx: Transaction;
  try {
    decodedTx = getTransactionDecoder().decode(txBytes);
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Failed to parse transaction: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
    };
  }
  const typedTx = decodedTx as Transaction & TransactionWithinSizeLimit & TransactionWithLifetime;

  // Refuse BEFORE signing when the caller told us which transaction they meant. A signer
  // that signs whatever it is handed turns any upstream check into decoration: the caller
  // holds a receipt for transaction A, something passes transaction B, and the signature
  // is perfectly valid for the wrong thing. Custody protects the key; this protects the
  // action. Absent `binding`, nothing below changes.
  const rawArgs = args as Record<string, unknown>;
  const expected = rawArgs['binding'];
  if (expected !== undefined) {
    const strength = rawArgs['binding_strength'] ?? 'exact';
    if (strength !== 'exact') {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text:
              `Unsupported binding_strength ${String(strength)}: only 'exact' is ` +
              'supported. A weaker digest does not cover the blockhash, so it would ' +
              'accept bytes re-stamped onto a different one.',
          },
        ],
      };
    }
    if (typeof expected !== 'string' || !isBinding(expected)) {
      return {
        isError: true,
        content: [
          { type: 'text', text: 'Invalid "binding": expected a 64-character sha256 hex digest.' },
        ],
      };
    }
    const computed = messageBinding(decodedTx.messageBytes, 'exact');
    if (!bindingMatches(computed, expected)) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text:
              'Refused: this transaction does not match the binding you supplied, so it ' +
              'is not the transaction that was checked. Nothing was signed.',
          },
        ],
      };
    }
  }

  // signTransactions returns SignatureDictionary[] (Record<Address, SignatureBytes>), not signed txs.
  let sigDict: Readonly<Record<string, SignatureBytes>>;
  try {
    const results = await signer.signTransactions([typedTx]);
    sigDict = results[0] ?? {};
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Signing failed: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
    };
  }

  // Merge new signatures into the decoded transaction (SignaturesMap is Record<Address, SignatureBytes | null>)
  const mergedSignatures = {
    ...decodedTx.signatures,
    ...(sigDict as Record<Address, SignatureBytes>),
  };
  const signedTx: Transaction = {
    messageBytes: decodedTx.messageBytes,
    signatures: mergedSignatures,
  };

  // Convert signatures to base64 for JSON serialization
  const signatures: Record<string, string> = {};
  for (const [address, sigBytes] of Object.entries(signedTx.signatures)) {
    if (sigBytes) {
      signatures[address] = Buffer.from(sigBytes as Uint8Array).toString('base64');
    }
  }

  // Re-encode the fully signed transaction to base64 wire format
  const signedWireBase64 = getBase64EncodedWireTransaction(signedTx);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          signatures,
          signedTransaction: signedWireBase64,
        }),
      },
    ],
  };
}
