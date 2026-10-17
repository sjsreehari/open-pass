# Hallmark Key Management & Rotation Runbook

Hallmark is designed with cryptographic key lifecycle management in mind. Key rotation ensures that the platform can rotate signing keys periodically or in the event of suspected exposure, without invalidating previously issued credentials or breaking offline verifiers.

---

## 1. Key Architecture & The `Signer` Interface

Signing operations in Hallmark are decoupled from environment variables through the `Signer` and `KeyRegistry` abstractions defined in [`lib/crypto/signer.ts`](../lib/crypto/signer.ts).

### The `Signer` Interface

```typescript
export interface Signer {
  readonly keyId: string;
  readonly algorithm: string; // "Ed25519"
  getPublicKey(): Promise<string>;
  sign(data: Uint8Array): Promise<Uint8Array>;
}
```

By default, Hallmark uses `EnvEd25519Signer`, which signs credentials using a 32-byte Ed25519 private key seed stored in memory. The interface allows dropping in Cloud KMS providers (AWS KMS, Google Cloud KMS, Azure Key Vault, or HashiCorp Vault) without modifying the issuance or verification pipelines.

---

## 2. Public Key Distribution (JWKS)

Public keys are served via the standard JSON Web Key Set (JWKS) format at:
```http
GET /.well-known/keys.json
```

When key rotation occurs, the JWKS serves **both** the currently active signing key and all historical public keys:

```json
{
  "keys": [
    {
      "kid": "key-2",
      "kty": "OKP",
      "crv": "Ed25519",
      "x": "ZgNPlzYINH3YkfIzDbzZ-pFw05D0X1TpaukLiB6e7oE",
      "use": "sig",
      "alg": "EdDSA"
    },
    {
      "kid": "key-1",
      "kty": "OKP",
      "crv": "Ed25519",
      "x": "O2onvM62pC1io6jQKm8Nc2UyFXcd4kOmOsBIoYtZ2ik",
      "use": "sig",
      "alg": "EdDSA"
    }
  ]
}
```

Each issued credential references its specific signing key in `proof.verificationMethod`:
```json
"verificationMethod": "https://hallmark.dev/.well-known/keys.json#key-2"
```

Verifiers (including the standalone CLI verifier `pnpm verify`) extract the `#fragment` (`key-1`, `key-2`) and look up the matching public key directly from the JWKS.

---

## 3. Step-by-Step Key Rotation Runbook

Follow this operational runbook to rotate from `key-1` to `key-2`:

### Step 1: Generate a New Ed25519 Keypair
Run the Hallmark key generation utility:
```bash
pnpm keygen
```
This generates a new 32-byte Ed25519 private key seed and corresponding public key.

### Step 2: Configure Environment Variables
Update your production environment variables (e.g. in your deployment dashboard or `.env.local`):

1. **Set the new active key**:
   ```env
   SIGNING_KEY_ID="key-2"
   SIGNING_PRIVATE_KEY="<new-base64url-private-key-seed>"
   SIGNING_PUBLIC_KEY="<new-base64url-public-key>"
   ```

2. **Preserve the old key for historical verification**:
   Add the previous public key to `SIGNING_PREVIOUS_KEYS` as a JSON array:
   ```env
   SIGNING_PREVIOUS_KEYS='[{"kid":"key-1","publicKey":"<previous-base64url-public-key>"}]'
   ```
   *Alternative format:* You can also set `SIGNING_PUBLIC_KEY_KEY_1="<previous-base64url-public-key>"`.

### Step 3: Deploy & Verify JWKS
Deploy the updated configuration and query the public keys endpoint:
```bash
curl -s https://hallmark.dev/.well-known/keys.json | jq .
```
Verify that:
1. `key-2` is listed as the primary key.
2. `key-1` is present in the `keys` array.

### Step 4: Verify Old and New Credentials
1. Issue a new test badge and verify its proof uses `verificationMethod: "...#key-2"`.
2. Inspect an older credential issued under `key-1`:
   ```bash
   pnpm verify https://hallmark.dev/v/<old-badge-id>
   ```
   Verification will succeed using `key-1` retrieved from the JWKS.

---

## 4. Cloud KMS Integration Example

To integrate an external KMS (such as AWS KMS):

```typescript
import { KMSClient, SignCommand, GetPublicKeyCommand } from "@aws-sdk/client-kms";
import { Signer } from "@/lib/crypto/signer";

export class AwsKmsEd25519Signer implements Signer {
  readonly algorithm = "Ed25519";
  private kms: KMSClient;

  constructor(
    readonly keyId: string, // e.g. "arn:aws:kms:us-east-1:123456789012:key/..."
    private keyArn: string
  ) {
    this.kms = new KMSClient({});
  }

  async getPublicKey(): Promise<string> {
    const cmd = new GetPublicKeyCommand({ KeyId: this.keyArn });
    const res = await this.kms.send(cmd);
    // Parse SubjectPublicKeyInfo and convert raw Ed25519 bytes to base64url
    return Buffer.from(res.PublicKey!).toString("base64url");
  }

  async sign(data: Uint8Array): Promise<Uint8Array> {
    const cmd = new SignCommand({
      KeyId: this.keyArn,
      Message: data,
      MessageType: "RAW",
      SigningAlgorithm: "ED25519_RAW",
    });
    const res = await this.kms.send(cmd);
    return new Uint8Array(res.Signature!);
  }
}
```
Plug the custom signer directly into `issueAndStoreCredential({ signer: new AwsKmsEd25519Signer(...) })`.
