# RadarRegistry — Gas Report (measured, local)

Measured 2026-11-30 by `scripts/test-local.js` (`npm test`): contract compiled
with **solc 0.8.20+commit.a1b79de6, optimizer enabled, 200 runs**, deployed and
called on a local Hardhat network (chain 31337) with the mock Agent ID registry
installed at the real registry address. Raw numbers also in
`contracts/gas-measured.json`.

## Measured gas

| Operation | Gas | Notes |
|---|---|---|
| Deploy (`RadarRegistry`, no constructor args) | **556,837** | Within the ARCHITECTURE.md estimate of 400–600k. Exact for this bytecode — deployment makes no registry call. |
| `setCriteria` — first time (fresh user) | **117,993** | Above the 50–70k estimate in ARCHITECTURE.md (see note below). |
| `setCriteria` — overwrite (returning user) | **37,406** | |
| `addWatch` — first entry | **73,210** | |
| `addWatch` — list growing 2 → 3 entries | **61,218** | Typical per-add cost once the list exists. |
| `removeWatch` — last entry of a 3-entry list | **39,433** | No shifting needed. |
| `removeWatch` — first entry of a 49-entry list | **314,653** | Shifts 48 entries. |
| `removeWatch` — middle entry of a 50-entry list | **317,107** | Shifts ~48 entries. |

## Notes

- **Why first `setCriteria` costs ~118k:** it initializes 4 storage slots from
  zero (`freeOnly`, `maxFeeUsdCents`, `chainsMask`, `active`), each ~22,100 gas
  cold, plus a cold call to the Agent ID registry and the `CriteriaSet` event.
  Repeat calls only rewrite warm slots: ~37k. The 50–70k figure in
  ARCHITECTURE.md §1 is therefore only accurate for repeat calls; budget ~118k
  for a user's first activation.
- **Why `removeWatch` scales with list size:** removal preserves the order of
  the remaining entries by shifting them left in storage (~5k gas per shifted
  entry). A full 50-entry list costs ~315k to remove an early entry; a short
  list costs ~39k. This is a deliberate tradeoff (order-preserving, predictable
  `getWatchlist` output) over swap-and-pop, which would be cheaper but reorder
  the list. Users who keep short watchlists never hit the high number.
- **Mock vs real registry:** every state-changing call includes one cold
  `balanceOf` call to the Agent ID registry. Locally that call hits the mock;
  the real registry's `balanceOf` may cost a few thousand gas more or less, so
  on BSC testnet/mainnet expect the `setCriteria`/`addWatch`/`removeWatch`
  figures to move by a small amount. Deploy gas is unaffected.
- **Testnet cost example (illustrative, not a quote):** at 1 gwei, deploy =
  556,837 × 1 gwei ≈ 0.000557 BNB; a first `setCriteria` ≈ 0.000118 BNB.
  Testnet tBNB is free from the official faucet (see REMIX-DEPLOY.md). Mainnet
  costs need a fresh gas preview with live gas price + BNB price before any
  mainnet deploy — see REMIX-DEPLOY.md §3 (DO NOT DEPLOY YET).

## How to reproduce

```bash
cd ~/workspace/web3-radar
npm test        # compiles with solc 0.8.20 + runs 18 local tests, rewrites gas-measured.json
```
