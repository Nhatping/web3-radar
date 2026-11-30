# Web3 Radar — MVP frontend

Static web app for the Binance Agent ID Hackathon (submission deadline 2026-12-09 15:00 +07).
BSC-only, preview-only. Vanilla JS, no build step, no backend, no bundler.

## Run locally

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

Any static server works. Opening `index.html` directly with `file://` also works
for the page itself, but `fetch()` calls to the APIs may be blocked by the
browser under `file://` — use a local server for full functionality.

## Host on GitHub Pages

1. Push the `site/` directory contents to a repo (e.g. `web3-radar`), on the
   `main` branch, in the repo root (or set Pages to serve from `site/`).
2. Repo → Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`.
3. The site is live at `https://<username>.github.io/web3-radar/`.
4. No secrets, tokens, or build secrets are involved — never commit any.

## What the four tabs do

- **Radar** — fetches the MINTS index (`projects.json`, 177 projects as of
  2026-11-30) and lists new BSC mint projects with score, risk, mint terms,
  and links. A criteria form (free-only toggle, max fee in USD, chain
  checklist) filters the list locally; criteria are saved in the browser's
  `localStorage` only. "Enable alerts" requests Notification permission and
  fires a browser notification when a newly fetched project matches the
  criteria. Honest limit: no server push in the MVP — alerts only fire while
  the page is open.
- **Check** — paste a BSC contract address. Checks, each independently:
  (a) on-chain reads via BSC public RPC (name / symbol / decimals /
  totalSupply, code present); (b) Sourcify v2 source verification;
  (c) Dexscreener pairs, price, liquidity; (d) Honeypot.is honeypot flag +
  buy/sell tax; (e) duplicate-name warning when Dexscreener returns other
  tokens with the same symbol. Any source that fails shows "Could not check"
  — never a faked pass. A "Check this contract" link on each Radar card jumps
  here pre-filled.
- **Preview** — enter contract + amount + unit price in BNB. Total in BNB and
  USD (live BNB price from CoinGecko; gas not included; if the price call
  fails the USD line says so). A four-item checklist (verified / tax ≤ 5% /
  not a honeypot / liquidity ≥ $1,000) shows READY only when every box is
  ticked **and** the Check tab data agrees. There is no mint, buy, or sell
  button anywhere in the app. A risk warning is shown on this tab.
- **Vault** — read-only demo list with generic sample entries (11 items:
  7 NFTs, 2 tokens, 2 staked). Nothing in it is a real holding. When a
  wallet is connected, the Vault shows that wallet's live BNB + token
  balances (curated list: USDT, WBNB, BUSD, CAKE, BTCB, SWARM, TRIFORGE,
  ANTZ, APANDA) above the sample list, read via the BSC public RPC.
  NFTs are counted per collection (balanceOf on index + known contracts).
  With the visitor's own free Ankr API key saved in the Vault tab (stored
  only in that browser, sent only to rpc.ankr.com), the Vault also lists
  NFT token IDs and priced token balances outside the checked list.

## APIs called (all keyless, no sign-in)

| Source | Use | Verified working 2026-11-30 |
|---|---|---|
| `https://mints-bnb.pages.dev/projects.json` | Radar project list | Yes — 177 projects, updated 2026-11-30T08:34:05Z |
| `https://bsc-dataseed2.bnbchain.org` (fallback `bsc-dataseed1`) | On-chain reads (`eth_getCode`, `eth_call`) | Yes — WBNB name/symbol/decimals/totalSupply decoded correctly |
| `https://sourcify.dev/server/v2/contract/56/<address>` | Source verification | Yes — WBNB returns `match`; unknown address returns 404 |
| `https://api.dexscreener.com/latest/dex/search?q=<address>` | Pairs, price, liquidity, duplicate symbols | Yes — WBNB/USDT pair, $552.69, ~$8.7M liquidity |
| `https://api.honeypot.is/v2/IsHoneypot?chainID=56&address=<addr>` | Honeypot flag, buy/sell tax | Yes — WBNB: not a honeypot, 0%/0% tax |
| `https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd` | Live BNB price for Preview | Yes — $552.38 at build time |

## Placeholder / disabled — and why

- **`config.js`: `CONTRACT_ADDRESS_TESTNET` / `CONTRACT_ADDRESS_MAINNET` are
  `"0x..."` placeholders.** The RadarRegistry contract is not deployed yet
  (testnet deploy is the next step, via the user's personal MetaMask + Remix;
  the agent wallet cannot deploy). Fill them in after deploy.
- **"Save criteria on-chain" is disabled.** It needs the deployed contract
  plus a wallet connection. This MVP build deliberately contains no wallet
  code, no sign-in button, and no transaction sending, so the button is
  disabled with an honest note instead of a fake transaction.
- **No mint / buy / sell execution anywhere.** Preview-only by design
  (hackathon safety red line). The Preview tab says so explicitly.
- **No server push for alerts.** Browser Notification API only, while the
  page is open.
- **Sourcify v2, not v1.** The v1 endpoints (`/check-by-addresses`, etc.)
  were removed; the app uses `GET /server/v2/contract/56/<address>`
  (200 = verified, 404 = not verified). The older `repo.sourcify.dev`
  contract path returns an HTML page, not API data, so it is not used.
- **MINTS fee filter is best-effort.** The index has no numeric fee field;
  the app parses a `$N` amount from `price_note` / `mint_terms`. Projects
  with no parseable fee are shown and flagged "FEE UNKNOWN" rather than
  hidden. The index is BSC-only today, so the non-BSC chain boxes filter
  everything out until a multi-chain index exists.
- **Vault demo entries are sample data, not real holdings.** Live balances
  appear only for a connected wallet (BNB + curated tokens); NFT token IDs
  and extra priced tokens need the visitor's own free Ankr API key. Nothing
  in the Vault is live account data unless a wallet is connected.
- **No prices are invented.** Every number shown comes from a live API call
  or is labelled seeded / last-known.
