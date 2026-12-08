# WebTimize Live browser-store submission

## Current package

- Version: `1.0.0`
- Supported profile: `coolmathgames.com` and its `www` host
- Chrome package: `dist/WebTimize-Live-v1.0.0-chrome.zip`
- Firefox package: `dist/WebTimize-Live-v1.0.0-firefox.zip`
- Package contents: 22 entries each; `LICENSE` included; source tests, private metadata, store
  documents, and `node_modules` excluded.

Build and validate locally:

```powershell
npm test
npm run build
./scripts/package-extension.ps1 -Browser chrome -ForSubmission -Force
./scripts/package-extension.ps1 -Browser firefox -ForSubmission -Force
```

## Chrome Web Store

Status: **prepared, not submitted**.

Use `CHROMEWEBSTORE.md` for the listing copy, permissions justification, support URL, privacy URL,
and supplied screenshots. The package must be uploaded through the owner's authenticated Chrome
Web Store account and remains subject to Google's review.

## Firefox Add-ons (AMO)

Status: **prepared, not submitted**.

The Firefox archive is generated from the same source and receives the Firefox-specific manifest
background and data-collection fields during the build. Use the same privacy policy and support
contact, and disclose that the extension currently has one tested site profile. AMO account access,
publisher identity, legal acknowledgements, signing, and review remain owner actions.

## Microsoft Edge Add-ons

Status: **not submitted; compatibility candidate only**.

The Chrome MV3 archive may be a candidate for Edge because it uses standard MV3 APIs, but no Edge
browser run or marketplace validation is recorded. Do not describe Edge as supported until the
archive is loaded in Edge, the supported-site workflow is tested, and the listing requirements are
checked.

## Publication boundary

No marketplace upload, legal acceptance, identity verification, paid registration, or public store
claim is made by this document. A package is **prepared** until the corresponding marketplace URL
is publicly accessible and the listing status is recorded here.
