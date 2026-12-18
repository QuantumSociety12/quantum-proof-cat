# Quantum Proof Cat (QCAT)

<img src="public/cat.png" alt="Quantum Proof Cat mascot" width="280">

**The future is uncertain. The cat is curious.**

An open-source, browser-based playground for post-quantum cryptography. Quantum Proof Cat combines the neon pixel mascot with real cryptographic operations implemented using established libraries.

## What you can do

- **Quantum Shield:** Generate a fresh ML-KEM-768 key pair, encapsulate and decapsulate a shared secret, use HKDF-SHA-256 to derive AES-256-GCM keys, recover a message, and confirm that AES-GCM rejects ciphertext tampering.
- **Quantum Signature:** Generate an ML-DSA-65 key pair, sign your message, verify the original, then verify that the modified message is rejected.
- **Pixel Identity:** Visualize a SHA-256 public-key fingerprint as a downloadable 8×8 abstract pixel image. The reduced-color pattern is aesthetic and is not a collision-resistant identifier.
- Inspect or copy demonstration output (which may include your input). Keys and shared secrets are never intentionally displayed or persisted.

All computations occur locally in the browser. Both participants are simulated within the same browser; no remote parties, wallet connections, analytics, network requests from the demo logic, or token operations are involved.

## Run locally

Requires Node.js 24 and npm. Use a recent browser with Web Crypto, on HTTPS or localhost.

```bash
npm ci
npm run dev
```

Open the localhost URL shown in your terminal.

```bash
npm test          # functional crypto and fingerprint tests
npm run build     # regenerate docs/
npm run preview   # preview the production build
```

## Publish on GitHub Pages

The package contains the compiled website in `docs/`, so you do not need to install Node just to publish the existing build.

1. Unzip the project. Create a new public GitHub repository called `quantum-proof-cat`.
2. Upload or commit the **contents** of the extracted project folder, keeping `docs/`, `src/`, `public/`, `tests/`, and the root project files at repository root. GitHub web upload may omit dotfiles; Git CLI is recommended for preserving the entire tree.
3. Go to repository **Settings → Pages**.
4. Select **Deploy from a branch**, choose the `main` branch and `/docs` directory, then save.
5. GitHub will provide the public URL, usually `https://YOUR-USERNAME.github.io/quantum-proof-cat/`.

Alternatively, from the extracted project directory, with an empty GitHub repository already created:
```bash
git init
git add .
git commit -m "Launch Quantum Proof Cat"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/quantum-proof-cat.git
git push -u origin main
```
Replace YOUR-USERNAME. Authenticate with GitHub using your own credentials. Never commit credentials. After source changes, run the tests and build, then commit the updated `docs/` along with the source. GitHub's [Pages setup documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) has more information.

## Repository structure

| Path | Purpose |
| --- | --- |
| `index.html` | Website markup |
| `src/crypto.js` | Cryptographic demo logic |
| `src/main.js` | Interactive UI and fingerprint rendering |
| `src/style.css` | Responsive retro-terminal theme |
| `public/cat.png` | Original mascot supplied for the project |
| `docs/` | Prebuilt static site |
| `tests/` | Functional tests |
| `package-lock.json` | Pinned dependency tree |

## Technical references

- [NIST FIPS 203: ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204: ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [noble-post-quantum](https://github.com/paulmillr/noble-post-quantum), pinned to 0.8.0.
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

## Security model and limitations

“Quantum Proof Cat” is a project name, not a guarantee of security. The algorithms demonstrated are designed to resist known classical and quantum attacks, but cryptography is not absolutely proven secure against all future attacks. This application is educational, has not been independently audited, and is not a FIPS-validated cryptographic module. It does not implement an authenticated network protocol, key exchange authentication, identity trust, secure key storage, or a production encryption format. The KEM alone does not authenticate parties. Clearing arrays is best effort; JavaScript cannot guarantee memory erasure. The demo output may include the entered plaintext; do not enter actual secrets or share sensitive output. Use only test messages. Functional tests are not cryptographic conformance or security audits.

**No associated token, wallet, smart contract or blockchain is made quantum-resistant by this project.** The code is independent of any token and requires no blockchain. Any actual quantum-resistance claim about a token would require separate evidence about its underlying chain, signatures, custody, and protocol.

## License

Original project source is MIT-licensed. The supplied mascot is included for this project; confirm your desired rights and license for that artwork before publishing or redistributing it. Third-party notices are included at `public/THIRD-PARTY-NOTICES.txt` and in the built website.
