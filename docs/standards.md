# Hallmark Standards Compliance & Audit Matrix

This document provides an audit of Hallmark's cryptographic credential formats against current open standards, detailing what is conformant, what is intentionally adapted, and backward-compatibility guarantees.

---

## 1. Standards Baseline

Hallmark targets compliance with the following formal specifications:
- **W3C Verifiable Credentials Data Model v2.0** (W3C Recommendation 2024)
- **1EdTech Open Badges 3.0** (Final Release)
- **W3C Verifiable Credential Data Integrity 1.0** (W3C Recommendation 2024)
- **W3C Data Integrity EdDSA Cryptosuites v1.0 (`eddsa-jcs-2022`)**
- **IETF RFC 8785**: JSON Canonicalization Scheme (JCS)
- **IETF RFC 8032**: Edwards-Curve Digital Signature Algorithm (Ed25519)
- **IETF RFC 7517**: JSON Web Key (JWK) / JWKS

---

## 2. What IS Conformant

### A. Document Envelope (W3C VC 2.0)
| Field | Conformance Status | Specification Details |
| :--- | :---: | :--- |
| `@context` | ✅ Full | Contains `https://www.w3.org/ns/credentials/v2` as the **first** element per VC 2.0 rules, followed by Open Badges 3.0 and Data Integrity contexts. |
| `type` | ✅ Full | Array containing `VerifiableCredential` and `OpenBadgeCredential`. |
| `id` | ✅ Full | Unique absolute URI (`https://<host>/v/<credentialId>`). |
| `issuer` | ✅ Full | Object containing URI `id` and human-readable `name`. |
| `validFrom` | ✅ Full | ISO 8601 UTC timestamp representing issuance date (replacing VC 1.1 `issuanceDate`). |
| `credentialSubject` | ✅ Full | Contains unique subject URI `id` (`https://github.com/<login>`) along with achievement metadata. |

### B. Badge Achievement Structure (Open Badges 3.0)
| Field | Conformance Status | Specification Details |
| :--- | :---: | :--- |
| `achievement` | ✅ Full | Encapsulates badge level, badge type, repository context, and descriptive criteria. |
| `evidence` | ✅ Full | Contains verified pull request URLs, merged PR counts, code review counts, and activity duration. |

### C. Cryptographic Proof (W3C Data Integrity `eddsa-jcs-2022`)
| Field | Conformance Status | Specification Details |
| :--- | :---: | :--- |
| `proof.type` | ✅ Full | `DataIntegrityProof` |
| `proof.cryptosuite`| ✅ Full | `eddsa-jcs-2022` |
| `proof.proofPurpose`| ✅ Full | `assertionMethod` |
| `proof.verificationMethod` | ✅ Full | URI pointing to issuer's public key with key identifier fragment (`/.well-known/keys.json#key-1`). |
| `proof.proofValue` | ✅ Full | Multibase-encoded Ed25519 digital signature prefixed with `z` (base58-btc). |
| Canonicalization | ✅ Full | RFC 8785 (JCS) deterministic key sorting (UTF-16 code units) and ES6 number formatting. |
| Combined Hash | ✅ Full | Signs `SHA-256(JCS(proofConfig)) || SHA-256(JCS(document))`. |

---

## 3. Backward Compatibility & Versioned Proofs

Hallmark ensures that migrating from VC 1.1 suites to VC 2.0 Data Integrity does not invalidate existing badges:

1. **New Credentials**: Issued with `DataIntegrityProof` and `cryptosuite: "eddsa-jcs-2022"`.
2. **Existing Credentials**: Issued under `Ed25519Signature2020` continue to verify seamlessly:
   - The verifier inspects `proof.type`:
     - If `DataIntegrityProof`, it evaluates the combined hash `proofConfigHash || docHashBytes` and decodes multibase `z...`.
     - If `Ed25519Signature2020`, it evaluates the canonical document bytes directly and decodes base64url.
3. **Offline CLI Compatibility**: The standalone CLI verifier (`pnpm verify`) verifies both formats offline.

---

## 4. What Is NOT Conformant (Deliberate Architectural Choices)

To maintain high performance, minimal dependency bloat, and web ergonomics, Hallmark consciously departs from certain optional/alternative facets of the ecosystem:

1. **HTTPS URIs vs. DIDs**:
   - *Choice*: Hallmark uses Web HTTPS URIs (e.g. `https://hallmark.dev/v/:id` and `https://hallmark.dev/.well-known/keys.json#key-1`) rather than Decentralized Identifiers (`did:key`, `did:ion`, `did:web`).
   - *Rationale*: W3C VC 2.0 explicitly permits any valid URI for `id` and `issuer`. Standard HTTPS URIs provide direct browser inspectability and instant DNS-based ownership verification without requiring DID resolution infrastructure.

2. **JCS Canonicalization vs. RDF Dataset Normalization (URDNA2015)**:
   - *Choice*: Hallmark adopts `eddsa-jcs-2022` (JSON Canonicalization Scheme) instead of `eddsa-rdfc-2022` (RDF Dataset Canonicalization).
   - *Rationale*: RFC 8785 JCS is orders of magnitude faster, deterministic across programming languages, and eliminates heavy RDF/graph-processing dependencies in browser and Edge runtimes.

3. **No Embedded PNG/SVG Metadata Blocks**:
   - *Choice*: Badges are served as dynamic SVG and PNG images where the image links to the verification page, rather than embedding the raw signed JSON inside image EXIF/iTXt chunks.
   - *Rationale*: The verification URL guarantees live re-checking, revocation status, and tamper detection. Anyone copying or screenshotting an image cannot forge the signature at the canonical URL.
