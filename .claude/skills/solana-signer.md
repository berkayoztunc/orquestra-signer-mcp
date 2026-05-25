---
name: solana-signer
description: |
  Use this skill when signing Solana transactions or messages via @orquestradev/signer-mcp.
  Covers: checking signer availability, getting wallet address, signing messages,
  signing transactions, and signing + broadcasting transactions.
  Triggers: "sign transaction", "sign and send", "get signer address", "sign message",
  "broadcast transaction", "send solana tx", "submit transaction", "solana signer",
  "use signer mcp", "sign with signer", "send signed tx".
---

# Solana Signer MCP — Usage Guide

Tools provided by `@orquestradev/signer-mcp`. Use these to sign and broadcast Solana transactions.

---

## Step 0 — Check availability (optional but recommended)

Before signing, confirm backend is reachable:

```
check_signer_availability()
```

Returns `{ available: true }` on success. If it fails, backend is misconfigured — stop and report the error to the user.

---

## Step 1 — Get signer address

Retrieve the public key of the configured signer:

```
get_signer_address()
```

Returns a base58 Solana public key. Use this as `feePayer` when building transactions with Orquestra or any other tx builder.

---

## Step 2 — Sign a message (optional)

Sign arbitrary data for verification purposes:

```
sign_message({ message: "<UTF-8 string or 0x-prefixed hex>" })
```

Returns a base64-encoded signature.

---

## Step 3a — Sign only (no broadcast)

Sign a compiled transaction without sending it:

```
sign_transaction({ transaction: "<base64 wire bytes>" })
```

- Input: base64-encoded compiled Solana transaction wire bytes
- Returns: base64-encoded signed transaction wire bytes

Use when you need to inspect or relay the signed tx yourself.

---

## Step 3b — Sign + Send (most common)

Sign and broadcast in one call:

```
sign_and_send_transaction({
  transaction: "<base64 wire bytes>",
  rpcUrl: "https://api.mainnet-beta.solana.com",  // optional, overrides SOLANA_RPC_URL env
  skipPreflight: false                              // optional, default false
})
```

- Input: base64-encoded compiled Solana transaction wire bytes
- Returns: base58 transaction signature

If `rpcUrl` is omitted, uses `SOLANA_RPC_URL` env var. Falls back to mainnet.

---

## Full Workflow with Orquestra

```
1. get_signer_address()                   → feePayer pubkey
2. build_instruction({ ..., feePayer })   → base64 wire tx   (Orquestra MCP)
3. simulate_instruction({ ... })          → preflight check  (Orquestra MCP)
4. sign_and_send_transaction({ transaction: "<base64>" })  → tx signature
```

Never skip step 3 (simulate). If simulation fails, fix accounts/args before signing.

---

## Error Reference

| Error | Cause | Fix |
|-------|-------|-----|
| `check_signer_availability` fails | Backend unreachable or misconfigured | Verify env vars for chosen `KEYCHAIN_BACKEND` |
| `sign_transaction` rejects | Invalid base64 or malformed wire bytes | Re-build transaction, ensure proper encoding |
| `sign_and_send_transaction` fails | RPC error, simulation failure, or bad tx | Check `rpcUrl`, run simulate first |
| `get_signer_address` fails | Backend not initialized | Check `KEYCHAIN_BACKEND` + required env vars |

---

## Env Vars (set at MCP server startup)

| Var | Purpose |
|-----|---------|
| `KEYCHAIN_BACKEND` | Which signing backend to use (memory, privy, aws-kms, etc.) |
| `SOLANA_RPC_URL` | Default RPC endpoint for `sign_and_send_transaction` |

Override `SOLANA_RPC_URL` per-call via the `rpcUrl` argument.
