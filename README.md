# @orquestradev/signer-mcp

MCP server for signing Solana transactions and messages using any backend supported by [`@solana/keychain`](https://github.com/solana-foundation/solana-keychain).

One command to add to any MCP client:

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "memory",
        "KEYCHAIN_PRIVATE_KEY": "<your-base58-private-key>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

> `SOLANA_RPC_URL` sets the default RPC endpoint used by `sign_and_send_transaction`. You can also override it per-call by passing `rpcUrl` in the tool arguments.

## Tools

| Tool | Description |
|---|---|
| `get_signer_address` | Returns the signer's Solana public key |
| `check_signer_availability` | Pings the backend to verify it is reachable |
| `sign_message` | Signs an arbitrary message (UTF-8 or `0x`-prefixed hex) |
| `sign_transaction` | Signs a base64-encoded compiled transaction wire bytes; optionally refuses anything but the transaction a given `binding` was taken over |
| `sign_and_send_transaction` | Signs and broadcasts a transaction; returns the tx signature (base58) |

## Supported Backends

| `KEYCHAIN_BACKEND` | Required env vars | Optional package |
|---|---|---|
| `memory` | `KEYCHAIN_PRIVATE_KEY` | *(bundled)* |
| `privy` | `PRIVY_APP_ID`, `PRIVY_APP_SECRET`, `PRIVY_WALLET_ID` | `@solana/keychain-privy` |
| `turnkey` | `TURNKEY_API_PUBLIC_KEY`, `TURNKEY_API_PRIVATE_KEY`, `TURNKEY_ORGANIZATION_ID`, `TURNKEY_SIGN_WITH` | `@solana/keychain-turnkey` |
| `aws-kms` | `AWS_KMS_KEY_ID`, `AWS_REGION` | `@solana/keychain-aws-kms` |
| `gcp-kms` | `GCP_PROJECT_ID`, `GCP_LOCATION_ID`, `GCP_KEY_RING_ID`, `GCP_CRYPTO_KEY_ID`, `GCP_CRYPTO_KEY_VERSION_ID` | `@solana/keychain-gcp-kms` |
| `fireblocks` | `FIREBLOCKS_API_KEY`, `FIREBLOCKS_API_SECRET_PATH`, `FIREBLOCKS_VAULT_ACCOUNT_ID` | `@solana/keychain-fireblocks` |
| `dfns` | `DFNS_APP_ID`, `DFNS_AUTH_TOKEN`, `DFNS_WALLET_ID`, `DFNS_CREDENTIAL_ID`, `DFNS_PRIVATE_KEY_PEM_PATH` | `@solana/keychain-dfns` |
| `vault` | `VAULT_ADDR`, `VAULT_TOKEN`, `VAULT_KEY_NAME` | `@solana/keychain-vault` |
| `cdp` | `CDP_API_KEY_NAME`, `CDP_API_KEY_PRIVATE_KEY`, `CDP_WALLET_ID`, `CDP_ADDRESS_ID` | `@solana/keychain-cdp` |
| `crossmint` | `CROSSMINT_API_KEY`, `CROSSMINT_WALLET_LOCATOR` | `@solana/keychain-crossmint` |
| `openfort` | `OPENFORT_SECRET_KEY`, `OPENFORT_ACCOUNT_ADDRESS` | `@solana/keychain-openfort` |
| `para` | `PARA_API_KEY`, `PARA_WALLET_ID`, `PARA_USER_SHARE` | `@solana/keychain-para` |

Non-memory backends require their optional package to be installed alongside this package:

```bash
npm install @orquestradev/signer-mcp @solana/keychain-privy
```

## MCP Client Config Examples

Each section below shows how to configure a specific backend for both **Claude Desktop** and **Claude Code**.

> **Claude Desktop config file location:**
> - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
> - Windows: `%APPDATA%\Claude\claude_desktop_config.json`

> **Claude Code** — run the `claude mcp add` command, or manually edit `~/.claude.json` (user-level) or `.claude/settings.json` (project-level).

---

### Memory (built-in)

No extra package needed. Private key stored in-process via Web Crypto API.

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "memory",
        "KEYCHAIN_PRIVATE_KEY": "<base58-private-key-or-path-to-keypair.json>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=memory \
  --env "KEYCHAIN_PRIVATE_KEY=<base58-private-key-or-path-to-keypair.json>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Privy

```bash
npm install @orquestradev/signer-mcp @solana/keychain-privy
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "privy",
        "PRIVY_APP_ID": "clxxxxxxxxxxxxxxxx",
        "PRIVY_APP_SECRET": "<your-app-secret>",
        "PRIVY_WALLET_ID": "<your-wallet-id>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=privy \
  --env "PRIVY_APP_ID=clxxxxxxxxxxxxxxxx" \
  --env "PRIVY_APP_SECRET=<your-app-secret>" \
  --env "PRIVY_WALLET_ID=<your-wallet-id>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Turnkey

```bash
npm install @orquestradev/signer-mcp @solana/keychain-turnkey
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "turnkey",
        "TURNKEY_API_PUBLIC_KEY": "<your-api-public-key>",
        "TURNKEY_API_PRIVATE_KEY": "<your-api-private-key>",
        "TURNKEY_ORGANIZATION_ID": "<your-org-id>",
        "TURNKEY_SIGN_WITH": "<private-key-id-or-address>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=turnkey \
  --env "TURNKEY_API_PUBLIC_KEY=<your-api-public-key>" \
  --env "TURNKEY_API_PRIVATE_KEY=<your-api-private-key>" \
  --env "TURNKEY_ORGANIZATION_ID=<your-org-id>" \
  --env "TURNKEY_SIGN_WITH=<private-key-id-or-address>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### AWS KMS

```bash
npm install @orquestradev/signer-mcp @solana/keychain-aws-kms
```

Credentials are read from the standard AWS credential chain (env vars, `~/.aws/credentials`, IAM role, etc.).

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "aws-kms",
        "AWS_KMS_KEY_ID": "arn:aws:kms:us-east-1:123456789012:key/<key-id>",
        "AWS_REGION": "us-east-1",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=aws-kms \
  --env "AWS_KMS_KEY_ID=arn:aws:kms:us-east-1:123456789012:key/<key-id>" \
  --env "AWS_REGION=us-east-1" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### GCP KMS

```bash
npm install @orquestradev/signer-mcp @solana/keychain-gcp-kms
```

Credentials are read from Application Default Credentials (`gcloud auth application-default login`).

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "gcp-kms",
        "GCP_PROJECT_ID": "<your-project-id>",
        "GCP_LOCATION_ID": "us-east1",
        "GCP_KEY_RING_ID": "<your-key-ring>",
        "GCP_CRYPTO_KEY_ID": "<your-crypto-key>",
        "GCP_CRYPTO_KEY_VERSION_ID": "1",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=gcp-kms \
  --env "GCP_PROJECT_ID=<your-project-id>" \
  --env "GCP_LOCATION_ID=us-east1" \
  --env "GCP_KEY_RING_ID=<your-key-ring>" \
  --env "GCP_CRYPTO_KEY_ID=<your-crypto-key>" \
  --env "GCP_CRYPTO_KEY_VERSION_ID=1" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Fireblocks

```bash
npm install @orquestradev/signer-mcp @solana/keychain-fireblocks
```

`FIREBLOCKS_API_SECRET_PATH` must point to a local file containing the RSA private key.

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "fireblocks",
        "FIREBLOCKS_API_KEY": "<your-api-key>",
        "FIREBLOCKS_API_SECRET_PATH": "/path/to/fireblocks_secret.key",
        "FIREBLOCKS_VAULT_ACCOUNT_ID": "0",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=fireblocks \
  --env "FIREBLOCKS_API_KEY=<your-api-key>" \
  --env "FIREBLOCKS_API_SECRET_PATH=/path/to/fireblocks_secret.key" \
  --env "FIREBLOCKS_VAULT_ACCOUNT_ID=0" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### DFNS

```bash
npm install @orquestradev/signer-mcp @solana/keychain-dfns
```

`DFNS_PRIVATE_KEY_PEM_PATH` must point to a local file containing the service account private key in PEM format.

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "dfns",
        "DFNS_APP_ID": "<your-app-id>",
        "DFNS_AUTH_TOKEN": "<your-auth-token>",
        "DFNS_WALLET_ID": "<your-wallet-id>",
        "DFNS_CREDENTIAL_ID": "<your-credential-id>",
        "DFNS_PRIVATE_KEY_PEM_PATH": "/path/to/dfns_private_key.pem",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=dfns \
  --env "DFNS_APP_ID=<your-app-id>" \
  --env "DFNS_AUTH_TOKEN=<your-auth-token>" \
  --env "DFNS_WALLET_ID=<your-wallet-id>" \
  --env "DFNS_CREDENTIAL_ID=<your-credential-id>" \
  --env "DFNS_PRIVATE_KEY_PEM_PATH=/path/to/dfns_private_key.pem" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### HashiCorp Vault

```bash
npm install @orquestradev/signer-mcp @solana/keychain-vault
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "vault",
        "VAULT_ADDR": "https://vault.example.com:8200",
        "VAULT_TOKEN": "<your-vault-token>",
        "VAULT_KEY_NAME": "<your-key-name>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=vault \
  --env "VAULT_ADDR=https://vault.example.com:8200" \
  --env "VAULT_TOKEN=<your-vault-token>" \
  --env "VAULT_KEY_NAME=<your-key-name>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Coinbase Developer Platform (CDP)

```bash
npm install @orquestradev/signer-mcp @solana/keychain-cdp
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "cdp",
        "CDP_API_KEY_NAME": "<your-api-key-name>",
        "CDP_API_KEY_PRIVATE_KEY": "<your-api-key-private-key>",
        "CDP_WALLET_ID": "<your-wallet-id>",
        "CDP_ADDRESS_ID": "<your-address-id>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=cdp \
  --env "CDP_API_KEY_NAME=<your-api-key-name>" \
  --env "CDP_API_KEY_PRIVATE_KEY=<your-api-key-private-key>" \
  --env "CDP_WALLET_ID=<your-wallet-id>" \
  --env "CDP_ADDRESS_ID=<your-address-id>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Crossmint

```bash
npm install @orquestradev/signer-mcp @solana/keychain-crossmint
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "crossmint",
        "CROSSMINT_API_KEY": "<your-api-key>",
        "CROSSMINT_WALLET_LOCATOR": "<your-wallet-locator>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=crossmint \
  --env "CROSSMINT_API_KEY=<your-api-key>" \
  --env "CROSSMINT_WALLET_LOCATOR=<your-wallet-locator>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Openfort

```bash
npm install @orquestradev/signer-mcp @solana/keychain-openfort
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "openfort",
        "OPENFORT_SECRET_KEY": "<your-secret-key>",
        "OPENFORT_ACCOUNT_ADDRESS": "<your-account-address>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=openfort \
  --env "OPENFORT_SECRET_KEY=<your-secret-key>" \
  --env "OPENFORT_ACCOUNT_ADDRESS=<your-account-address>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

---

### Para

```bash
npm install @orquestradev/signer-mcp @solana/keychain-para
```

**Claude Desktop**

```json
{
  "mcpServers": {
    "solana-signer": {
      "command": "npx",
      "args": ["-y", "@orquestradev/signer-mcp"],
      "env": {
        "KEYCHAIN_BACKEND": "para",
        "PARA_API_KEY": "<your-api-key>",
        "PARA_WALLET_ID": "<your-wallet-id>",
        "PARA_USER_SHARE": "<your-user-share>",
        "SOLANA_RPC_URL": "https://api.mainnet-beta.solana.com"
      }
    }
  }
}
```

**Claude Code**

```bash
claude code mcp add solana-signer \
  --command npx \
  --args "-y" --args "@orquestradev/signer-mcp" \
  --env KEYCHAIN_BACKEND=para \
  --env "PARA_API_KEY=<your-api-key>" \
  --env "PARA_WALLET_ID=<your-wallet-id>" \
  --env "PARA_USER_SHARE=<your-user-share>" \
  --env "SOLANA_RPC_URL=https://api.mainnet-beta.solana.com"
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run locally (memory backend)
KEYCHAIN_BACKEND=memory KEYCHAIN_PRIVATE_KEY=<base58-key> node dist/index.js
```

### sign_transaction

Accepts `transaction` (base64 wire), and optionally `binding` and `binding_strength`.

```json
{
  "transaction": "<base64-wire-bytes>"
}
```

**Optional: refuse bytes that were not the ones you checked.**

If you had the transaction simulated or verified somewhere before it reached the signer,
that check is only worth something when the same bytes arrive here. Pass the digest and the
transaction is signed *only* if it hashes to it:

```json
{
  "transaction": "<base64-wire-bytes>",
  "binding": "3069f491a924d8f2...",
  "binding_strength": "exact"
}
```

Omit `binding` and behaviour is unchanged. Supply one that does not match and nothing is
signed — the tool returns an error and no signature.

The digest is taken over the transaction's **message**, not the whole transaction, which is
why it survives signing: signatures are not part of what it covers.

```
versioned = (messageBytes[0] & 0x80) !== 0
version   = versioned ? "v0" : "legacy"
body      = versioned ? messageBytes.slice(1) : messageBytes
binding   = sha256( utf8(strength) || 0x00 || utf8(version) || 0x00 || body )
```

Note that a **v0** message excludes its version prefix byte from the body. Only `exact` is
accepted: a weaker digest does not cover the blockhash and would admit bytes re-stamped
onto a different one.

### sign_and_send_transaction

Accepts `transaction` (base64 wire), optional `rpcUrl`, and optional `skipPreflight`. Uses `SOLANA_RPC_URL` env var if `rpcUrl` is not passed; falls back to mainnet.

```json
{
  "transaction": "<base64-wire-bytes>",
  "rpcUrl": "https://api.devnet.solana.com",
  "skipPreflight": false
}
```

## Security

- Private keys for the `memory` backend are held in-process as non-extractable `CryptoKey` objects via the Web Crypto API.
- Never commit private keys to source control. Use environment variables or a secret manager.
- For production workloads, prefer a remote signing backend (AWS KMS, GCP KMS, Turnkey, Privy, etc.).
- All tool inputs are validated before being passed to the signer.

## License

MIT



