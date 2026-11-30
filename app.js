/* Web3 Radar MVP — vanilla JS, no build step, no backend.
 * All data comes from live keyless APIs or from the labelled seeded Vault data.
 * Wallet code (section 5) only runs on explicit user clicks: "Connect wallet"
 * and "Save criteria on-chain". It never sends anything by itself, and the
 * wallet always asks the user to confirm the transaction.
 */
"use strict";

/* ---------- small helpers ---------- */

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
const isAddr = (a) => /^0x[0-9a-fA-F]{40}$/.test((a || "").trim());
const fmtUsd = (n) =>
  n == null || !isFinite(n) ? "—"
    : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 2 });
const fmtNum = (n) =>
  n == null || !isFinite(n) ? "—" : Number(n).toLocaleString("en-US");

async function fetchJson(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return { ok: res.ok, status: res.status, json: res.ok ? await res.json().catch(() => null) : null };
  } catch (e) {
    return { ok: false, status: 0, json: null, error: String(e && e.message || e) };
  } finally {
    clearTimeout(t);
  }
}

async function fetchPostJson(url, body, timeoutMs = 25000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal });
    return { ok: res.ok, status: res.status, json: res.ok ? await res.json().catch(() => null) : null };
  } catch (e) {
    return { ok: false, status: 0, json: null, error: String(e && e.message || e) };
  } finally {
    clearTimeout(t);
  }
}

async function fetchText(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return { ok: res.ok, status: res.status, text: await res.text() };
  } catch (e) {
    return { ok: false, status: 0, text: "", error: String(e && e.message || e) };
  } finally {
    clearTimeout(t);
  }
}

/* ---------- language (VI / EN) ---------- */
/* Static UI strings only. Live check results, errors and verdicts stay in English. */
const I18N = {
  en: {
    tagline: "Scan new BSC mints. Verify contracts. Preview before you mint or sell. Track what you hold.",
    guideTitle: "New here? Start here — 60 seconds",
    guideIntro: "<b>No wallet needed to browse.</b> Radar, Check, Preview and Vault all work right away. Saving your criteria on-chain is optional, and only for Agent ID holders.",
    guideStep1: "<b>Browse new mints</b> in Radar below, filtered by your criteria (free-only, max fee, chains).",
    guideStep2: "<b>Paste any contract</b> in Check to verify it — source, tax, honeypot, liquidity — before you mint.",
    guideStep3: "<b>Run Preview</b> before minting or selling, and track what you hold in Vault.",
    guideStep4: "<b>Optional — save on-chain:</b> if you hold an Agent ID, click <b>Connect wallet</b> (in Radar) to store your criteria in the contract. Binance Agentic Wallet holders: your agent saves it for you, no browser wallet needed.",
    guideDemo: "Watch the 60-second demo: <a href=\"demo-video.mp4\">demo-video.mp4</a> · No auto-trades, no approvals — this dApp never moves your funds.",
    radarTitle: "Radar — new projects",
    criteriaTitle: "Your criteria (filter locally)",
    freeOnly: "Free only (free mint, gas only)",
    maxFee: "Max fee (USD) — leave empty for no limit",
    maxFeePh: "e.g. 4",
    chains: "Chains",
    hideSoldOut: "Hide sold-out projects",
    verifiedOnly: "Only source-verified projects",
    lowRiskOnly: "Only low-risk projects",
    fullyFree: "Only fully free (no paid mints after the first)",
    hasWebsite: "Only projects with a website",
    applyFilter: "Apply filter",
    refreshIndex: "Refresh index",
    enableAlerts: "Enable alerts",
    saveNotice: "<strong>On-chain save — optional, and only for Agent ID holders.</strong> Everything on this page works without a wallet. Saving writes your criteria to the RadarRegistry contract on BSC mainnet (address below). Nothing is sent without your confirmation in the wallet; the transaction only stores your criteria — no funds move. \"Hide sold-out\" stays local-only: the contract stores free-only, max fee and chains. Empty max fee is saved as 0, meaning no cap. The extra filters (verified, low-risk, fully free, website) are local-only too.",
    connectWallet: "Connect wallet",
    notConnected: "Not connected.",
    saveOnChain: "Save criteria on-chain",
    alertsTitle: "Browser alerts:",
    alertsText: "This MVP has no server push — alerts only fire while this page is open and re-checks the index. New projects that match your criteria trigger one browser notification each.",
    checkTitle: "Check — contract verification",
    checkIntro: "Paste a BSC contract address. Each source is checked independently; if a source fails it says so — a failed check is never shown as a pass.",
    checkAddress: "BSC contract address",
    runChecks: "Run checks",
    useSample: "Use WBNB sample",
    checkOnchain: "On-chain (BSC public RPC)",
    checkSourcify: "Source verification (Sourcify)",
    checkDex: "Market (Dexscreener)",
    checkHoneypot: "Honeypot & tax (Honeypot.is)",
    checkDupes: "Duplicate-name / counterfeit warning",
    checkRisk: "<strong>Risk warning:</strong> a passing check does not mean a token is safe. Contracts can change (tax switches, blacklists, upgradeable proxies), and thin liquidity can make a token unsellable. Never mint or buy on this screen alone — use the Preview tab, and never spend more than you can afford to lose.",
    previewTitle: "Preview — mint / sell estimate",
    previewRisk: "<strong>Risk warning:</strong> this is a preview only. Prices move, gas is not included in the total below, and a token with no live pool may be unsellable at any price. Web3 Radar never mints, buys, or sells for you — there is no transaction button in this app.",
    previewAddress: "Contract address (optional — fills checks from the Check tab)",
    previewAmount: "Amount (quantity)",
    previewPrice: "Unit price (BNB)",
    previewPricePh: "e.g. 0.001",
    calcTotal: "Calculate total",
    loadCheck: "Load last Check result",
    estimate: "Estimate",
    total: "Total",
    totalUsd: "Total (USD)",
    bnbPrice: "BNB price",
    gasNote: "Gas fees are not included. USD uses the live BNB price from CoinGecko; if that call fails the USD line says so instead of guessing.",
    checklistTitle: "Pre-flight checklist",
    checklistIntro: "Tick each box only if you have verified it. \"READY\" appears only when every box is ticked <em>and</em> the Check tab data agrees.",
    pvVerified: "Contract source is verified",
    pvTax: "Buy/sell tax is acceptable (each ≤ 5%)",
    pvHoneypot: "Not a honeypot (can sell)",
    pvLiquidity: "Live pool with liquidity ≥ $1,000",
    verdictNotReady: "NOT READY — run the Check tab first, then tick every box.",
    previewNote: "No mint, buy, or sell button exists in this MVP. If everything is green, you execute the trade yourself in your own wallet — this app never touches your funds.",
    vaultTitle: "Vault — sample holdings (demo, read-only)",
    vaultIntro: "Sample data for demonstration only — nothing here is a real holding. Connect a wallet to see your own live BNB and token balances above. Read-only: nothing can be listed, sold, or moved from this page.",
    vaultFilter: "Filter by type",
    vaultAll: "All holdings",
    vaultNft: "NFTs",
    vaultToken: "Tokens",
    vaultStaked: "Staked",
    vaultRefresh: "Refresh live prices",
    vaultLiveTitle: "Your wallet — live balances",
    vaultLiveIntro: "Read from BSC mainnet for {addr}. Tokens in the checked list are shown — popular tokens plus every token project in the MINTS index, so a new token mint listed there appears automatically. NFTs are counted per collection below. Add your free Ankr API key below to also list NFT token IDs and priced token balances.",
    vaultLiveLoading: "Reading your wallet balances…",
    vaultLiveEmpty: "No balances found in the checked token list (BNB is 0 too).",
    vaultLiveError: "Could not read wallet balances — the BSC public RPC did not answer. The seeded demo list below is unaffected.",
    vaultLiveNfts: "Your NFTs — Agent ID mints held",
    vaultLiveNftsLoading: "Checking NFT collections…",
    vaultLiveNftsEmpty: "No Agent ID mint NFTs found in the checked collections.",
    vaultLiveNftsNote: "Counts per collection only. With an Ankr key saved below, token IDs appear in the full list further down.",
    ankrKeyLabel: "Ankr API key (optional — yours, stays in this browser)",
    ankrKeyPh: "Paste your Ankr API key",
    ankrKeySave: "Save key",
    ankrKeyClear: "Remove key",
    ankrKeyHelp: "Get a free key at <a href=\"https://www.ankr.com/rpc/\" target=\"_blank\" rel=\"noopener\">ankr.com</a> — sign up, create a project (Freemium, $0). The key is stored only in this browser and sent only to rpc.ankr.com. With it, the Vault also lists your NFT token IDs and priced token balances. Without it, the keyless view above still works.",
    ankrKeySaved: "Key saved in this browser.",
    ankrKeyRemoved: "Key removed.",
    ankrKeyEmpty: "Paste a key first.",
    vaultFullTitle: "Full holdings — via your Ankr key",
    vaultFullLoading: "Loading full holdings from Ankr…",
    vaultFullError: "Ankr rejected the key or did not answer — showing the keyless view only. Check the key and save again.",
    vaultFullEmpty: "No NFTs or extra tokens found via Ankr.",
    vaultFullTokens: "Other priced tokens",
    vaultFullNote: "NFTs and tokens come from Ankr's Advanced API (BSC). Token balances list priced tokens only; unpriced tokens stay in the keyless list above when they are in the checked list.",
    footer: "Web3 Radar MVP — static site, no backend, no sign-in, no wallet connection, no transactions. Data sources: MINTS index, BSC public RPC, Sourcify, Dexscreener, Honeypot.is, CoinGecko (all keyless) + optional Ankr Advanced API (visitor's own free key). Vault demo entries are sample data, not real holdings; live balances appear only for a connected wallet. Not financial advice. See <a href=\"README.md\">README.md</a> for what is placeholder or disabled and why.",
  },
  vi: {
    tagline: "Quét mint mới trên BSC. Kiểm tra hợp đồng. Xem trước khi mint hoặc bán. Theo dõi những gì bạn đang giữ.",
    guideTitle: "Mới vào? Bắt đầu ở đây — 60 giây",
    guideIntro: "<b>Không cần ví để xem.</b> Radar, Check, Preview và Vault dùng được ngay. Lưu tiêu chí lên chain là tùy chọn, chỉ dành cho người có Agent ID.",
    guideStep1: "<b>Xem mint mới</b> trong Radar bên dưới, lọc theo tiêu chí của bạn (chỉ miễn phí, phí tối đa, chain).",
    guideStep2: "<b>Dán hợp đồng bất kỳ</b> vào Check để kiểm tra — mã nguồn, thuế, honeypot, thanh khoản — trước khi mint.",
    guideStep3: "<b>Chạy Preview</b> trước khi mint hoặc bán, và theo dõi những gì bạn giữ trong Vault.",
    guideStep4: "<b>Tùy chọn — lưu lên chain:</b> nếu bạn có Agent ID, bấm <b>Connect wallet</b> (trong Radar) để lưu tiêu chí vào hợp đồng. Người dùng Binance Agentic Wallet: agent lưu thay cho bạn, không cần ví trình duyệt.",
    guideDemo: "Xem video demo 60 giây: <a href=\"demo-video.mp4\">demo-video.mp4</a> · Không tự giao dịch, không xin quyền — dApp này không bao giờ động vào tiền của bạn.",
    radarTitle: "Radar — dự án mới",
    criteriaTitle: "Tiêu chí của bạn (lọc tại chỗ)",
    freeOnly: "Chỉ miễn phí (mint miễn phí, chỉ tốn gas)",
    maxFee: "Phí tối đa (USD) — để trống nếu không giới hạn",
    maxFeePh: "vd: 4",
    chains: "Chain",
    hideSoldOut: "Ẩn dự án đã bán hết",
    verifiedOnly: "Chỉ dự án đã xác minh mã nguồn",
    lowRiskOnly: "Chỉ dự án rủi ro thấp",
    fullyFree: "Chỉ miễn phí hoàn toàn (không tính tiền từ lượt sau)",
    hasWebsite: "Chỉ dự án có website",
    applyFilter: "Áp dụng bộ lọc",
    refreshIndex: "Tải lại danh sách",
    enableAlerts: "Bật thông báo",
    saveNotice: "<strong>Lưu lên chain — tùy chọn, chỉ dành cho người có Agent ID.</strong> Mọi thứ trên trang này đều dùng được mà không cần ví. Lưu sẽ ghi tiêu chí của bạn vào hợp đồng RadarRegistry trên BSC mainnet (địa chỉ bên dưới). Không có gì được gửi đi nếu bạn chưa xác nhận trong ví; giao dịch chỉ lưu tiêu chí — không động vào tiền. \"Ẩn dự án đã bán hết\" chỉ lưu tại chỗ: hợp đồng chỉ lưu chỉ miễn phí, phí tối đa và chain. Để trống phí tối đa sẽ lưu là 0, nghĩa là không giới hạn. Các bộ lọc thêm (đã xác minh, rủi ro thấp, miễn phí hoàn toàn, có website) cũng chỉ lọc tại chỗ.",
    connectWallet: "Kết nối ví",
    notConnected: "Chưa kết nối.",
    saveOnChain: "Lưu tiêu chí lên chain",
    alertsTitle: "Thông báo trình duyệt:",
    alertsText: "MVP này không có server push — thông báo chỉ chạy khi trang này đang mở và tự kiểm tra lại danh sách. Dự án mới khớp tiêu chí của bạn sẽ gửi một thông báo trình duyệt.",
    checkTitle: "Check — kiểm tra hợp đồng",
    checkIntro: "Dán địa chỉ hợp đồng BSC. Mỗi nguồn được kiểm tra độc lập; nguồn nào lỗi thì sẽ báo lỗi — kiểm tra lỗi không bao giờ hiển thị thành đạt.",
    checkAddress: "Địa chỉ hợp đồng BSC",
    runChecks: "Chạy kiểm tra",
    useSample: "Dùng mẫu WBNB",
    checkOnchain: "On-chain (BSC public RPC)",
    checkSourcify: "Xác minh mã nguồn (Sourcify)",
    checkDex: "Thị trường (Dexscreener)",
    checkHoneypot: "Honeypot & thuế (Honeypot.is)",
    checkDupes: "Cảnh báo trùng tên / hàng giả",
    checkRisk: "<strong>Cảnh báo rủi ro:</strong> kiểm tra đạt không có nghĩa là token an toàn. Hợp đồng có thể thay đổi (bật tắt thuế, blacklist, proxy nâng cấp), và thanh khoản mỏng có thể khiến token không bán được. Đừng chỉ dựa vào màn hình này để mint hay mua — dùng tab Preview, và đừng bao giờ bỏ số tiền bạn không chịu mất được.",
    previewTitle: "Preview — ước tính mint / bán",
    previewRisk: "<strong>Cảnh báo rủi ro:</strong> đây chỉ là bản xem trước. Giá thay đổi, phí gas chưa tính trong tổng bên dưới, và token không có pool có thể không bán được ở bất kỳ giá nào. Web3 Radar không bao giờ mint, mua hay bán thay bạn — trong app không có nút giao dịch.",
    previewAddress: "Địa chỉ hợp đồng (tùy chọn — lấy kết quả từ tab Check)",
    previewAmount: "Số lượng",
    previewPrice: "Đơn giá (BNB)",
    previewPricePh: "vd: 0.001",
    calcTotal: "Tính tổng",
    loadCheck: "Lấy kết quả Check gần nhất",
    estimate: "Ước tính",
    total: "Tổng",
    totalUsd: "Tổng (USD)",
    bnbPrice: "Giá BNB",
    gasNote: "Chưa tính phí gas. USD dùng giá BNB trực tiếp từ CoinGecko; nếu gọi lỗi thì dòng USD sẽ báo lỗi thay vì đoán.",
    checklistTitle: "Checklist trước khi mint",
    checklistIntro: "Chỉ tick ô nào bạn đã kiểm tra. \"READY\" chỉ hiện khi tick đủ mọi ô <em>và</em> dữ liệu tab Check đồng ý.",
    pvVerified: "Mã nguồn hợp đồng đã được xác minh",
    pvTax: "Thuế mua/bán chấp nhận được (mỗi loại ≤ 5%)",
    pvHoneypot: "Không phải honeypot (bán được)",
    pvLiquidity: "Có pool đang chạy, thanh khoản ≥ $1.000",
    verdictNotReady: "CHƯA SẴN SÀNG — chạy tab Check trước, rồi tick đủ mọi ô.",
    previewNote: "Trong MVP này không có nút mint, mua hay bán. Nếu mọi thứ đều xanh, bạn tự thực hiện giao dịch trong ví của mình — app này không bao giờ chạm vào tiền của bạn.",
    vaultTitle: "Vault — tài sản mẫu (demo, chỉ đọc)",
    vaultIntro: "Dữ liệu mẫu để minh họa — không có món nào là tài sản thật. Kết nối ví để xem số dư BNB và token trực tiếp của bạn phía trên. Chỉ đọc: không thể list, bán hay chuyển gì từ trang này.",
    vaultFilter: "Lọc theo loại",
    vaultAll: "Tất cả",
    vaultNft: "NFT",
    vaultToken: "Token",
    vaultStaked: "Đã stake",
    vaultRefresh: "Tải lại giá trực tiếp",
    vaultLiveTitle: "Ví của bạn — số dư trực tiếp",
    vaultLiveIntro: "Đọc từ BSC mainnet cho {addr}. Chỉ hiện các token trong danh sách kiểm tra — token phổ biến cộng mọi dự án token trong MINTS index, nên token mới nào được liệt kê ở đó sẽ tự hiện. NFT được đếm theo bộ sưu tập bên dưới. Thêm key API Ankr miễn phí của bạn bên dưới để xem thêm số hiệu NFT và số dư các token có giá.",
    vaultLiveLoading: "Đang đọc số dư ví của bạn…",
    vaultLiveEmpty: "Không thấy số dư nào trong danh sách token đã kiểm tra (cả BNB cũng 0).",
    vaultLiveError: "Không đọc được số dư ví — BSC public RPC không trả lời. Danh sách mẫu phía dưới không bị ảnh hưởng.",
    vaultLiveNfts: "NFT của bạn — các mint Agent ID đang giữ",
    vaultLiveNftsLoading: "Đang kiểm tra các bộ sưu tập NFT…",
    vaultLiveNftsEmpty: "Không thấy NFT mint Agent ID nào trong các bộ sưu tập đã kiểm tra.",
    vaultLiveNftsNote: "Chỉ đếm theo bộ sưu tập. Lưu key Ankr bên dưới thì số hiệu token sẽ hiện trong danh sách đầy đủ phía dưới.",
    ankrKeyLabel: "Key API Ankr (tùy chọn — key của bạn, chỉ lưu trong trình duyệt này)",
    ankrKeyPh: "Dán key API Ankr của bạn",
    ankrKeySave: "Lưu key",
    ankrKeyClear: "Xóa key",
    ankrKeyHelp: "Lấy key miễn phí ở <a href=\"https://www.ankr.com/rpc/\" target=\"_blank\" rel=\"noopener\">ankr.com</a> — đăng ký, tạo project (Freemium, $0). Key chỉ lưu trong trình duyệt này và chỉ gửi tới rpc.ankr.com. Có key, Vault sẽ liệt kê thêm số hiệu NFT và số dư các token có giá. Không có key, phần xem không cần key phía trên vẫn dùng được.",
    ankrKeySaved: "Đã lưu key trong trình duyệt này.",
    ankrKeyRemoved: "Đã xóa key.",
    ankrKeyEmpty: "Dán key vào trước đã.",
    vaultFullTitle: "Tài sản đầy đủ — qua key Ankr của bạn",
    vaultFullLoading: "Đang tải đầy đủ tài sản từ Ankr…",
    vaultFullError: "Ankr từ chối key hoặc không trả lời — chỉ hiện phần xem không cần key. Kiểm tra lại key rồi lưu lại.",
    vaultFullEmpty: "Không thấy thêm NFT hay token nào qua Ankr.",
    vaultFullTokens: "Token khác có giá",
    vaultFullNote: "NFT và token lấy từ Ankr Advanced API (BSC). Số dư token chỉ liệt kê các token có giá; token không có giá vẫn nằm trong danh sách kiểm tra phía trên nếu thuộc danh sách đó.",
    footer: "Web3 Radar MVP — trang tĩnh, không backend, không đăng nhập, không kết nối ví, không giao dịch. Nguồn dữ liệu: MINTS index, BSC public RPC, Sourcify, Dexscreener, Honeypot.is, CoinGecko (đều không cần key) + Ankr Advanced API tùy chọn (key miễn phí của chính người xem). Các mục Vault mẫu là dữ liệu minh họa, không phải tài sản thật; số dư trực tiếp chỉ hiện khi đã kết nối ví. Không phải lời khuyên tài chính. Xem <a href=\"README.md\">README.md</a> để biết phần nào là mẫu hoặc đã tắt và tại sao.",
  },
};

let currentLang = "en";
function tr(key) {
  const d = I18N[currentLang] || I18N.en;
  return d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
}
function applyLang(lang) {
  if (!I18N[lang]) lang = "en";
  currentLang = lang;
  document.documentElement.lang = lang;
  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k] != null) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (dict[k] != null) el.innerHTML = dict[k];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const k = el.getAttribute("data-i18n-ph");
    if (dict[k] != null) el.setAttribute("placeholder", dict[k]);
  });
  const toggle = $("lang-toggle");
  if (toggle) toggle.textContent = lang === "en" ? "Tiếng Việt" : "English";
  try { localStorage.setItem("wr-lang", lang); } catch (e) {}
  if (typeof renderLiveVault === "function") renderLiveVault();
}
function initLang() {
  let saved = null;
  try { saved = localStorage.getItem("wr-lang"); } catch (e) {}
  const lang = saved || ((navigator.language || "en").toLowerCase().startsWith("vi") ? "vi" : "en");
  applyLang(lang);
  const toggle = $("lang-toggle");
  if (toggle) toggle.addEventListener("click", () => applyLang(currentLang === "en" ? "vi" : "en"));
}
initLang();

/* ---------- tabs ---------- */

document.querySelectorAll("nav.tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("nav.tabs button").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll("section.tab").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    $("tab-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "vault") { renderVault(); renderLiveVault(); }
  });
});

function switchTab(name) {
  document.querySelector("nav.tabs button[data-tab='" + name + "']").click();
}

/* ---------- 1. RADAR ---------- */

let radarProjects = [];   // normalized {name, contract, kind, status, score, risk, minted, maxSupply, mintTerms, priceNote, website, bscscan, sourceVerified, agentIdRequired, freeFirst, soldOut, addedAt, featured}
let radarLoaded = false;

function parseFeeUsd(p) {
  const text = [p.priceNote, p.mintTerms].filter(Boolean).join(" ");
  const m = text.match(/\$\s?([\d,]+(?:\.\d+)?)/);
  return m ? parseFloat(m[1].replace(/,/g, "")) : null;
}

function projectIsFree(p) {
  if (p.status === "free_live") return true;
  if (p.freeFirst) return true;
  return /^free\b/i.test(p.mintTerms || "");
}

function readCriteria() {
  const chains = [];
  document.querySelectorAll("#crit-chains input[type=checkbox]").forEach((c) => {
    if (c.checked) chains.push(parseInt(c.value, 10));
  });
  return {
    freeOnly: $("crit-free-only").checked,
    maxFeeUsd: $("crit-max-fee").value === "" ? null : parseFloat($("crit-max-fee").value),
    chainsMask: chains.reduce((a, b) => a | b, 0),
    hideSoldOut: $("crit-hide-soldout").checked,
    verifiedOnly: $("crit-verified-only").checked,
    lowRiskOnly: $("crit-low-risk-only").checked,
    fullyFree: $("crit-fully-free").checked,
    hasWebsite: $("crit-has-website").checked
  };
}

function saveCriteriaLocal() {
  try { localStorage.setItem("wr_criteria", JSON.stringify(readCriteria())); } catch (e) { /* private mode: ignore */ }
}

function loadCriteriaLocal() {
  try {
    const c = JSON.parse(localStorage.getItem("wr_criteria") || "null");
    if (!c) return;
    $("crit-free-only").checked = !!c.freeOnly;
    if (c.maxFeeUsd != null) $("crit-max-fee").value = c.maxFeeUsd;
    if (typeof c.chainsMask === "number") {
      document.querySelectorAll("#crit-chains input[type=checkbox]").forEach((box) => {
        box.checked = (c.chainsMask & parseInt(box.value, 10)) !== 0;
      });
    }
    if (typeof c.hideSoldOut === "boolean") $("crit-hide-soldout").checked = c.hideSoldOut;
    if (typeof c.verifiedOnly === "boolean") $("crit-verified-only").checked = c.verifiedOnly;
    if (typeof c.lowRiskOnly === "boolean") $("crit-low-risk-only").checked = c.lowRiskOnly;
    if (typeof c.fullyFree === "boolean") $("crit-fully-free").checked = c.fullyFree;
    if (typeof c.hasWebsite === "boolean") $("crit-has-website").checked = c.hasWebsite;
  } catch (e) { /* ignore corrupt saved criteria */ }
}

function projectMatches(p, crit) {
  if (crit.hideSoldOut && p.soldOut) return false;
  if (crit.freeOnly && !projectIsFree(p)) return false;
  if (crit.verifiedOnly && !p.sourceVerified) return false;
  if (crit.lowRiskOnly && p.risk !== "low") return false;
  if (crit.fullyFree && (!projectIsFree(p) || p.freeFirst)) return false;
  if (crit.hasWebsite && !p.website) return false;
  if (crit.maxFeeUsd != null && !isNaN(crit.maxFeeUsd)) {
    const fee = parseFeeUsd(p);
    if (projectIsFree(p)) return true;               // free passes any fee cap
    if (fee != null && fee > crit.maxFeeUsd) return false;
    // fee unknown: kept, but flagged in the card — never silently hidden
  }
  // Chain filter: the MINTS index is BSC-only (chainId 56) today.
  const bit = p.chainId === 56 ? 1 : 0;
  if (bit && (crit.chainsMask & bit) === 0) return false;
  if (!bit) return false; // non-BSC entries are out of scope for this BSC-only MVP
  return true;
}

function projectCard(p, crit) {
  const fee = parseFeeUsd(p);
  const feeLabel = projectIsFree(p)
    ? '<span class="tag free">FREE</span>'
    : fee != null
      ? '<span class="tag paid">' + esc("$" + fee) + '</span>'
      : '<span class="tag">FEE UNKNOWN — CHECK MINT TERMS</span>';
  const riskCls = p.risk === "low" ? "risk-low" : p.risk === "medium" ? "risk-med" : "risk-high";
  const supply = p.maxSupply ? fmtNum(p.minted) + " / " + fmtNum(p.maxSupply) + " minted" : (p.minted != null ? fmtNum(p.minted) + " minted" : "");
  const matched = projectMatches(p, crit);
  return '<article class="card">' +
    '<h3>' + esc(p.name) + ' <span class="score">score ' + esc(p.score) + '</span></h3>' +
    '<div class="meta">' + esc(p.kind || "") + ' · ' + esc(p.standard || "") +
    ' · ' + esc(p.status || "") + (supply ? ' · ' + esc(supply) : '') + '</div>' +
    '<div class="tags">' + feeLabel +
    '<span class="tag ' + riskCls + '">RISK: ' + esc((p.risk || "unknown").toUpperCase()) + '</span>' +
    (p.sourceVerified ? '<span class="tag">SOURCE VERIFIED</span>' : '<span class="tag">SOURCE NOT VERIFIED</span>') +
    (p.agentIdRequired ? '<span class="tag">AGENT ID REQUIRED</span>' : '') +
    (p.soldOut ? '<span class="tag soldout">SOLD OUT</span>' : '') +
    (p.featured ? '<span class="tag">FEATURED</span>' : '') +
    (!matched ? '<span class="tag">FILTERED OUT BY YOUR CRITERIA</span>' : '') +
    '</div>' +
    (p.mintTerms ? '<p>' + esc(p.mintTerms) + '</p>' : '') +
    '<p class="small muted mono">' + esc(p.contract) + '</p>' +
    '<p>' +
    (p.website ? '<a href="' + esc(p.website) + '" target="_blank" rel="noopener">Website</a> · ' : '') +
    (p.bscscan ? '<a href="' + esc(p.bscscan) + '" target="_blank" rel="noopener">BscScan</a> · ' : '') +
    '<a href="#" data-check-addr="' + esc(p.contract) + '">Check this contract</a>' +
    '</p></article>';
}

function renderRadar() {
  const crit = readCriteria();
  const list = $("radar-list");
  if (!radarProjects.length) {
    list.innerHTML = '<p class="empty">No projects in the index right now.</p>';
    $("radar-count").textContent = "";
    return;
  }
  const shown = radarProjects.filter((p) => projectMatches(p, crit));
  $("radar-count").textContent =
    shown.length + " of " + radarProjects.length + " projects match your criteria" +
    (crit.maxFeeUsd != null && !isNaN(crit.maxFeeUsd)
      ? " (projects with an unknown fee are shown and flagged, not hidden)" : "") +
    ". MINTS index is BSC-only today.";
  // Matching projects first (by rank), then the rest collapsed behind the same list, flagged.
  const ordered = [...shown, ...radarProjects.filter((p) => !projectMatches(p, crit))];
  list.innerHTML = ordered.slice(0, 60).map((p) => projectCard(p, crit)).join("") +
    (ordered.length > 60 ? '<p class="muted small">Showing first 60 of ' + ordered.length + '. Narrow the filter to see fewer.</p>' : "");
  list.querySelectorAll("[data-check-addr]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      $("check-address").value = a.dataset.checkAddr;
      switchTab("check");
      runCheck();
    });
  });
}

function notifyMatch(p) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    new Notification("Web3 Radar: new match — " + p.name, {
      body: (p.mintTerms || "New project on the MINTS index.") + " Score " + p.score + ".",
      tag: "wr-" + p.contract
    });
  } catch (e) { /* notification failed: non-fatal */ }
}

function seenContracts() {
  try { return new Set(JSON.parse(localStorage.getItem("wr_seen_contracts") || "[]")); }
  catch (e) { return new Set(); }
}

function saveSeen(contracts) {
  try { localStorage.setItem("wr_seen_contracts", JSON.stringify([...contracts].slice(-500))); } catch (e) { /* ignore */ }
}

async function loadRadar() {
  const list = $("radar-list");
  list.innerHTML = '<p class="spinner">Loading MINTS index…</p>';
  const r = await fetchJson(RADAR_CONFIG.MINTS_INDEX_URL);
  if (!r.ok || !r.json || !Array.isArray(r.json.projects)) {
    list.innerHTML = '<p class="empty">Could not load the MINTS index (network error' +
      (r.status ? ", HTTP " + r.status : "") + '). Your criteria are still saved locally — try Refresh.</p>';
    return;
  }
  const seen = seenContracts();
  const isFirstLoad = seen.size === 0;
  const norm = (p, featured) => ({
    name: p.name || "Unnamed project",
    contract: p.contract || "",
    chainId: p.chainId || 56,
    kind: p.kind || "",
    standard: p.standard || "",
    status: p.status || "",
    score: p.score != null ? p.score : "—",
    risk: p.risk || "unknown",
    minted: p.minted, maxSupply: p.max_supply,
    mintTerms: p.mint_terms || "",
    priceNote: p.price_note || null,
    website: p.website || "",
    bscscan: p.bscscan || "",
    sourceVerified: !!p.source_verified,
    agentIdRequired: !!p.agent_id_required,
    freeFirst: !!p.free_first_then_paid,
    soldOut: !!p.sold_out,
    addedAt: p.added_at || "",
    featured: !!featured
  });
  const fresh = [
    ...(r.json.featured || []).map((p) => norm(p, true)),
    ...(r.json.projects || []).map((p) => norm(p, false))
  ].filter((p) => p.contract);
  // Dedupe by contract, keep first (featured) occurrence.
  const byAddr = new Map();
  fresh.forEach((p) => { if (!byAddr.has(p.contract.toLowerCase())) byAddr.set(p.contract.toLowerCase(), p); });
  radarProjects = [...byAddr.values()];
  radarProjects.sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1));
  $("radar-updated").textContent = r.json.updated_at
    ? " · index updated " + esc(r.json.updated_at) : "";
  // New-project alerts: only for contracts never seen before, matching criteria.
  if (!isFirstLoad) {
    const crit = readCriteria();
    radarProjects.forEach((p) => {
      if (!seen.has(p.contract.toLowerCase()) && projectMatches(p, crit)) notifyMatch(p);
    });
  }
  radarProjects.forEach((p) => seen.add(p.contract.toLowerCase()));
  saveSeen(seen);
  radarLoaded = true;
  renderRadar();
}

$("radar-apply").addEventListener("click", () => { saveCriteriaLocal(); renderRadar(); });
$("radar-refresh").addEventListener("click", loadRadar);
document.querySelectorAll("#crit-free-only, #crit-max-fee, #crit-hide-soldout, #crit-verified-only, #crit-low-risk-only, #crit-fully-free, #crit-has-website, #crit-chains input")
  .forEach((el) => el.addEventListener("change", saveCriteriaLocal));

$("radar-alerts").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    $("alerts-note").hidden = false;
    $("alerts-status").textContent = "This browser does not support notifications.";
    return;
  }
  const perm = await Notification.requestPermission();
  $("alerts-note").hidden = false;
  $("alerts-status").textContent =
    perm === "granted"
      ? "Alerts ON. New matching projects will pop a notification while this page stays open."
      : perm === "denied"
        ? "Notifications are blocked in this browser. Re-enable them in browser settings to use alerts."
        : "Permission not granted — no alerts will fire.";
});

/* ---------- 2. CHECK ---------- */

/* Minimal eth_call decoding (no library): name()/symbol() return a dynamic
 * string, or a bytes32 for older tokens; decimals()/totalSupply() are uints. */
function hexToBytes(hex) {
  const h = hex.startsWith("0x") ? hex.slice(2) : hex;
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
  return out;
}
function decodeAbiString(hex) {
  try {
    const bytes = hexToBytes(hex);
    if (bytes.length >= 64) {
      let lenHex = "";
      for (let i = 32; i < 64; i++) lenHex += bytes[i].toString(16).padStart(2, "0");
      const len = Number(BigInt("0x" + lenHex));
      if (len >= 0 && len <= bytes.length - 64) {
        return new TextDecoder().decode(bytes.slice(64, 64 + len));
      }
    }
    if (bytes.length === 32) {
      return new TextDecoder().decode(bytes).replace(/\0+$/g, "");
    }
    return null;
  } catch (e) { return null; }
}
function decodeAbiUint(hex) {
  try { return BigInt(hex); } catch (e) { return null; }
}

async function bscRpc(method, params) {
  const body = JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 });
  for (const url of RADAR_CONFIG.BSC_RPC_URLS) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body, signal: ctrl.signal
      });
      clearTimeout(t);
      if (!res.ok) continue;
      const j = await res.json().catch(() => null);
      if (j && j.result !== undefined && j.result !== null) return { ok: true, result: j.result, rpc: url };
    } catch (e) { /* try next endpoint */ }
  }
  return { ok: false };
}

async function rpcEthCall(to, data) {
  return bscRpc("eth_call", [{ to, data }, "latest"]);
}

let lastCheck = null; // shared with the Preview tab

function setSection(id, html) { $(id).innerHTML = html; }
const loadingHtml = '<p class="spinner">Checking…</p>';
const couldNotCheck = (what) =>
  '<p><span class="status-unknown">Could not check</span> — ' + esc(what) +
  '. This is not a pass or a fail; the source did not answer.</p>';

async function runCheck() {
  const addr = $("check-address").value.trim();
  $("check-error").textContent = "";
  if (!isAddr(addr)) {
    $("check-error").textContent = "Enter a valid BSC contract address (0x followed by 40 hex characters).";
    return;
  }
  const address = addr; // keep user-typed checksum as-is
  $("check-results").hidden = false;
  ["check-onchain", "check-sourcify", "check-dex", "check-honeypot", "check-duplicates"]
    .forEach((id) => setSection(id, loadingHtml));
  lastCheck = { address, verified: null, isHoneypot: null, buyTax: null, sellTax: null, liquidityUsd: null, hasPair: false, symbol: null, name: null };

  /* (a) On-chain reads via BSC RPC */
  const code = await bscRpc("eth_getCode", [address, "latest"]);
  const hasCode = code.ok && code.result && code.result !== "0x" && code.result !== "0x0";
  let name = null, symbol = null, decimals = null, totalSupply = null;
  if (hasCode) {
    const [n, s, d, t] = await Promise.all([
      rpcEthCall(address, "0x06fdde03"), // name()
      rpcEthCall(address, "0x95d89b41"), // symbol()
      rpcEthCall(address, "0x313ce567"), // decimals()
      rpcEthCall(address, "0x18160ddd")  // totalSupply()
    ]);
    if (n.ok) name = decodeAbiString(n.result);
    if (s.ok) symbol = decodeAbiString(s.result);
    if (d.ok) { const v = decodeAbiUint(d.result); decimals = v == null ? null : Number(v); }
    if (t.ok) totalSupply = decodeAbiUint(t.result);
  }
  lastCheck.name = name; lastCheck.symbol = symbol;
  if (!code.ok) {
    setSection("check-onchain", couldNotCheck("the BSC public RPC did not answer (tried bsc-dataseed2 and bsc-dataseed1)"));
  } else if (!hasCode) {
    setSection("check-onchain", '<p><span class="status-bad">No code at this address.</span> ' +
      'This is an externally-owned account (or an empty address), not a contract. ' +
      'Do not mint or buy anything "from" it.</p>');
  } else {
    const supplyStr = (totalSupply != null && decimals != null)
      ? (Number(totalSupply) / Math.pow(10, decimals)).toLocaleString("en-US", { maximumFractionDigits: 4 }) +
        ' <span class="muted small">(raw ' + esc(totalSupply.toString()) + ')</span>'
      : (totalSupply != null ? esc(totalSupply.toString()) + ' <span class="muted small">(raw, decimals unknown)</span>' : '<span class="status-muted">unreadable — this contract may not be a standard token</span>');
    setSection("check-onchain",
      '<dl class="kv">' +
      '<dt>Code present</dt><dd><span class="status-ok">Yes</span></dd>' +
      '<dt>Name</dt><dd>' + (name != null ? esc(name) : '<span class="status-muted">unreadable</span>') + '</dd>' +
      '<dt>Symbol</dt><dd>' + (symbol != null ? esc(symbol) : '<span class="status-muted">unreadable</span>') + '</dd>' +
      '<dt>Decimals</dt><dd>' + (decimals != null ? esc(decimals) : '<span class="status-muted">unreadable</span>') + '</dd>' +
      '<dt>Total supply</dt><dd>' + supplyStr + '</dd>' +
      '<dt>RPC used</dt><dd class="small">' + esc(code.rpc || "") + '</dd>' +
      '</dl>');
  }

  /* (b) Sourcify verification (v2; v1 was removed) */
  const src = await fetchJson(RADAR_CONFIG.SOURCIFY_V2_URL + address, 15000);
  if (src.ok && src.json) {
    const match = src.json.match || src.json.creationMatch || src.json.runtimeMatch;
    lastCheck.verified = match === "match" || match === "partial";
    setSection("check-sourcify",
      lastCheck.verified
        ? '<p><span class="status-ok">Verified — ' + esc(match) + ' match</span> on Sourcify' +
          (src.json.verifiedAt ? ' (verified ' + esc(src.json.verifiedAt) + ')' : '') + '.</p>'
        : '<p><span class="status-unknown">Partial / unclear match</span> — Sourcify returned data but not a full match. Treat as unverified.</p>');
  } else if (src.status === 404) {
    lastCheck.verified = false;
    setSection("check-sourcify", '<p><span class="status-bad">Not verified on Sourcify.</span> ' +
      'No matching source code was found for this address on BSC. Unverified code is a red flag — do not assume it does what its website claims.</p>');
  } else {
    setSection("check-sourcify", couldNotCheck("Sourcify did not answer (HTTP " + (src.status || "network error") + ")"));
  }

  /* (c) Dexscreener market data */
  const dex = await fetchJson(RADAR_CONFIG.DEXSCREENER_SEARCH_URL + encodeURIComponent(address), 15000);
  let pairs = [];
  if (dex.ok && dex.json && Array.isArray(dex.json.pairs)) {
    const lc = address.toLowerCase();
    pairs = dex.json.pairs.filter((p) =>
      (p.baseToken && p.baseToken.address && p.baseToken.address.toLowerCase() === lc) ||
      (p.quoteToken && p.quoteToken.address && p.quoteToken.address.toLowerCase() === lc));
    pairs.sort((a, b) => (b.liquidity && b.liquidity.usd || 0) - (a.liquidity && a.liquidity.usd || 0));
  }
  if (!dex.ok) {
    setSection("check-dex", couldNotCheck("Dexscreener did not answer (HTTP " + (dex.status || "network error") + ")"));
    setSection("check-duplicates", couldNotCheck("Dexscreener did not answer, so counterfeits could not be checked either"));
  } else if (!pairs.length) {
    lastCheck.hasPair = false; lastCheck.liquidityUsd = 0;
    setSection("check-dex", '<p><span class="status-bad">No trading pair found.</span> ' +
      'Dexscreener lists no pool for this address — the token has no verifiable market price or liquidity right now, and may be unsellable.</p>');
    setSection("check-duplicates", '<p><span class="status-muted">No pairs found, so no same-symbol tokens could be compared.</span></p>');
  } else {
    const top = pairs[0];
    lastCheck.hasPair = true;
    lastCheck.liquidityUsd = top.liquidity ? top.liquidity.usd : 0;
    const rows = pairs.slice(0, 5).map((p) =>
      '<tr><td>' + esc(p.dexId || "") + ' ' + esc(p.chainId || "") + '</td>' +
      '<td>' + esc(p.baseToken ? p.baseToken.symbol : "") + ' / ' + esc(p.quoteToken ? p.quoteToken.symbol : "") + '</td>' +
      '<td>' + fmtUsd(p.priceUsd) + '</td>' +
      '<td>' + fmtUsd(p.liquidity ? p.liquidity.usd : null) + '</td>' +
      '<td><a href="' + esc(p.url || "") + '" target="_blank" rel="noopener">pair</a></td></tr>').join("");
    setSection("check-dex",
      '<table><thead><tr><th>DEX</th><th>Pair</th><th>Price</th><th>Liquidity</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="small muted">' + pairs.length + ' pair(s) found. Top pair by liquidity shown first.</p>');

    /* (e) Duplicate-name warning: same symbol, different contract */
    const sym = (top.baseToken && top.baseToken.address.toLowerCase() === address.toLowerCase())
      ? top.baseToken.symbol : (top.quoteToken ? top.quoteToken.symbol : null);
    const others = new Map();
    (dex.json.pairs || []).forEach((p) => {
      if (!p.baseToken || !p.baseToken.symbol || !sym) return;
      if (p.baseToken.symbol.toLowerCase() !== sym.toLowerCase()) return;
      if (p.baseToken.address.toLowerCase() === address.toLowerCase()) return;
      if (!others.has(p.baseToken.address.toLowerCase())) {
        others.set(p.baseToken.address.toLowerCase(), {
          address: p.baseToken.address, name: p.baseToken.name, symbol: p.baseToken.symbol,
          dex: p.dexId, url: p.url, priceUsd: p.priceUsd
        });
      }
    });
    if (others.size) {
      const items = [...others.values()].slice(0, 5).map((o) =>
        '<li><span class="mono">' + esc(o.address) + '</span> — ' + esc(o.name || "") +
        ' (' + esc(o.symbol) + ') on ' + esc(o.dex || "") + ', price ' + fmtUsd(o.priceUsd) +
        (o.url ? ' — <a href="' + esc(o.url) + '" target="_blank" rel="noopener">pair</a>' : '') + '</li>').join("");
      setSection("check-duplicates",
        '<p><span class="status-bad">Warning: ' + others.size + ' other token(s) use the same symbol "' + esc(sym) + '".</span></p>' +
        '<p class="small">Same symbol does not mean same token. Only the exact contract address counts — double-check it against the project\'s official site before minting or buying.</p><ul>' + items + '</ul>');
    } else {
      setSection("check-duplicates",
        '<p><span class="status-ok">No same-symbol token found on Dexscreener.</span> ' +
        'No other contract with the symbol "' + esc(sym || "?") + '" appeared in the search results.</p>');
    }
  }

  /* (d) Honeypot.is */
  const hp = await fetchJson(RADAR_CONFIG.HONEYPOT_URL + encodeURIComponent(address), 20000);
  if (hp.ok && hp.json && hp.json.honeypotResult) {
    const isHp = !!hp.json.honeypotResult.isHoneypot;
    const buyTax = hp.json.simulationResult ? hp.json.simulationResult.buyTax : null;
    const sellTax = hp.json.simulationResult ? hp.json.simulationResult.sellTax : null;
    lastCheck.isHoneypot = isHp;
    lastCheck.buyTax = buyTax; lastCheck.sellTax = sellTax;
    setSection("check-honeypot",
      '<dl class="kv">' +
      '<dt>Honeypot</dt><dd>' + (isHp
        ? '<span class="status-bad">YES — flagged as a honeypot (sales may fail)</span>'
        : '<span class="status-ok">No — simulation could sell</span>') + '</dd>' +
      '<dt>Buy tax</dt><dd>' + (buyTax != null ? esc(buyTax) + '%' : '<span class="status-muted">unknown</span>') + '</dd>' +
      '<dt>Sell tax</dt><dd>' + (sellTax != null ? esc(sellTax) + '%' : '<span class="status-muted">unknown</span>') + '</dd>' +
      '<dt>Risk</dt><dd>' + esc(hp.json.summary ? (hp.json.summary.risk || "") : "") +
      (hp.json.summary && hp.json.summary.riskLevel != null ? ' (level ' + esc(hp.json.summary.riskLevel) + ')' : '') + '</dd>' +
      '<dt>Open source</dt><dd>' + (hp.json.contractCode ? (hp.json.contractCode.openSource ? 'Yes' : 'No') : '<span class="status-muted">unknown</span>') + '</dd>' +
      '</dl>');
  } else if (hp.ok && hp.json && hp.json.error) {
    setSection("check-honeypot", couldNotCheck("Honeypot.is returned an error for this address (" + esc(hp.json.error) + "). NFT contracts and non-tradeable tokens usually cannot be simulated"));
  } else {
    setSection("check-honeypot", couldNotCheck("Honeypot.is did not answer (HTTP " + (hp.status || "network error") + "). NFT contracts and non-tradeable tokens usually cannot be simulated"));
  }

  updatePreviewVerdict();
}

$("check-run").addEventListener("click", runCheck);
$("check-address").addEventListener("keydown", (e) => { if (e.key === "Enter") runCheck(); });
$("check-use-sample").addEventListener("click", () => {
  $("check-address").value = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"; // WBNB
  runCheck();
});

/* ---------- 3. PREVIEW ---------- */

let bnbPriceUsd = null; // cached CoinGecko price

async function getBnbPrice() {
  if (bnbPriceUsd != null) return bnbPriceUsd;
  const r = await fetchJson(RADAR_CONFIG.COINGECKO_BNB_URL, 15000);
  if (r.ok && r.json && r.json.binancecoin && typeof r.json.binancecoin.usd === "number") {
    bnbPriceUsd = r.json.binancecoin.usd;
    return bnbPriceUsd;
  }
  return null;
}

$("preview-calc").addEventListener("click", async () => {
  const amount = parseFloat($("preview-amount").value);
  const unitBnb = parseFloat($("preview-price-bnb").value);
  $("preview-result").hidden = false;
  if (isNaN(amount) || isNaN(unitBnb) || amount < 0 || unitBnb < 0) {
    $("preview-total-bnb").textContent = "Enter a valid amount and unit price (numbers ≥ 0).";
    $("preview-total-usd").textContent = "—";
    $("preview-bnb-price").textContent = "—";
    return;
  }
  const totalBnb = amount * unitBnb;
  $("preview-total-bnb").textContent = totalBnb.toLocaleString("en-US", { maximumFractionDigits: 8 }) + " BNB";
  $("preview-bnb-price").textContent = "Fetching live BNB price…";
  const price = await getBnbPrice();
  if (price == null) {
    $("preview-total-usd").textContent = "Could not fetch the BNB price (CoinGecko did not answer) — USD total unknown, not estimated.";
    $("preview-bnb-price").textContent = "Could not fetch (CoinGecko did not answer).";
  } else {
    $("preview-total-usd").textContent = fmtUsd(totalBnb * price) + " (at " + fmtUsd(price) + " / BNB)";
    $("preview-bnb-price").textContent = fmtUsd(price) + " / BNB (CoinGecko, live)";
  }
  updatePreviewVerdict();
});

$("preview-load-check").addEventListener("click", () => {
  if (!lastCheck) {
    updatePreviewVerdict();
    return;
  }
  $("preview-address").value = lastCheck.address;
  // Pre-tick boxes from the Check data; the user still confirms each one by
  // leaving it ticked, and READY additionally requires the data to agree.
  $("pv-verified").checked = lastCheck.verified === true;
  $("pv-honeypot").checked = lastCheck.isHoneypot === false;
  $("pv-tax").checked = lastCheck.buyTax != null && lastCheck.sellTax != null &&
    lastCheck.buyTax <= 5 && lastCheck.sellTax <= 5;
  $("pv-liquidity").checked = lastCheck.hasPair && lastCheck.liquidityUsd != null && lastCheck.liquidityUsd >= 1000;
  updatePreviewVerdict();
});

function updatePreviewVerdict() {
  const box = $("preview-verdict");
  const boxes = {
    verified: $("pv-verified").checked,
    tax: $("pv-tax").checked,
    honeypot: $("pv-honeypot").checked,
    liquidity: $("pv-liquidity").checked
  };
  const allBoxes = boxes.verified && boxes.tax && boxes.honeypot && boxes.liquidity;
  if (!lastCheck) {
    box.className = "verdict not-ready";
    box.textContent = "NOT READY — run the Check tab first, then tick every box.";
    return;
  }
  const previewAddr = $("preview-address").value.trim().toLowerCase();
  if (previewAddr && previewAddr !== lastCheck.address.toLowerCase()) {
    box.className = "verdict not-ready";
    box.textContent = "NOT READY — the address above does not match the last Check result (" +
      lastCheck.address + "). Run Check on this address first.";
    return;
  }
  const failures = [];
  if (lastCheck.verified !== true) failures.push("contract is not verified");
  if (lastCheck.isHoneypot !== false) failures.push(lastCheck.isHoneypot === true ? "flagged as a honeypot" : "honeypot status unknown");
  if (lastCheck.buyTax == null || lastCheck.sellTax == null) failures.push("buy/sell tax unknown");
  else if (lastCheck.buyTax > 5 || lastCheck.sellTax > 5) failures.push("tax above 5% (buy " + lastCheck.buyTax + "%, sell " + lastCheck.sellTax + "%)");
  if (!lastCheck.hasPair || lastCheck.liquidityUsd == null || lastCheck.liquidityUsd < 1000) failures.push("no live pool with ≥ $1,000 liquidity");
  if (failures.length) {
    box.className = "verdict blocked";
    box.textContent = "BLOCKED — Check data says: " + failures.join("; ") + ". Do not proceed on this token.";
    return;
  }
  if (!allBoxes) {
    box.className = "verdict not-ready";
    box.textContent = "NOT READY — Check data passes, but tick every checklist box to confirm you verified each item.";
    return;
  }
  box.className = "verdict ready";
  box.textContent = "READY — all checks pass: verified, not a honeypot, tax ≤ 5%, liquidity ≥ $1,000. " +
    "This app still cannot mint, buy, or sell for you — execute it yourself in your own wallet, if you choose to.";
}

["pv-verified", "pv-tax", "pv-honeypot", "pv-liquidity"].forEach((id) =>
  $(id).addEventListener("change", updatePreviewVerdict));
$("preview-address").addEventListener("input", updatePreviewVerdict);

/* ---------- 4. VAULT (seeded, read-only) ---------- */

/* Seeded with generic SAMPLE data for demonstration only — nothing here is
 * a real holding. A connected wallet's own live balances appear above this
 * list (see loadLiveVault). No wallet is connected; nothing here is live
 * account data. */
const VAULT_SEED = [
  { id: "sample-nft-1", group: "nft", project: "Demo", name: "Sample NFT #101",
    detail: "Sample entry — not a real holding.", status: "Unlisted", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-2", group: "nft", project: "Demo", name: "Sample NFT #202",
    detail: "Sample entry — not a real holding.", status: "Listed", listing: "0.01 BNB",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-3", group: "nft", project: "Demo", name: "Sample NFT #303",
    detail: "Sample entry — not a real holding.", status: "Unlisted", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-4", group: "nft", project: "Demo", name: "Sample NFT #404",
    detail: "Sample entry — not a real holding.", status: "Listed", listing: "5 USDT",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-5", group: "nft", project: "Demo", name: "Sample NFT #505",
    detail: "Sample entry — not a real holding.", status: "Unlisted", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-6", group: "nft", project: "Demo", name: "Sample NFT #606",
    detail: "Sample entry — not a real holding.", status: "Unlisted", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-nft-7", group: "nft", project: "Demo", name: "Sample NFT #707",
    detail: "Sample entry — not a real holding.", status: "Listed", listing: "0.001 BNB",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-token-1", group: "token", project: "Demo", name: "Sample Token — 1,000 SMT",
    detail: "Sample token balance.", status: "Held", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-token-2", group: "token", project: "Demo", name: "Sample Token — 250 SMT",
    detail: "Sample token balance.", status: "Held", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-staked-1", group: "staked", project: "Demo", name: "Sample NFT #808 (staked)",
    detail: "Sample staked entry.", status: "Staked", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null },
  { id: "sample-staked-2", group: "staked", project: "Demo", name: "Sample NFT #909 (staked)",
    detail: "Sample staked entry.", status: "Staked", listing: "—",
    floor: "—", note: "Sample data for demonstration only.", tokenContract: null }
];

const vaultLive = {}; // tokenContract (lowercase) -> {priceUsd, liquidityUsd, fetchedAt} | {none:true}

function vaultCard(item) {
  const live = item.tokenContract ? vaultLive[item.tokenContract.toLowerCase()] : null;
  let liveLine;
  if (!item.tokenContract) {
    liveLine = '<p class="small muted">Live price: not applicable (NFT with no token price feed in this MVP).</p>';
  } else if (!live) {
    liveLine = '<p class="small muted">Live price: not fetched yet — press "Refresh live prices".</p>';
  } else if (live.none) {
    liveLine = '<p class="small"><span class="status-unknown">No live pool found on Dexscreener</span> — last-known value shown; token may be unsellable right now.</p>';
  } else {
    liveLine = '<p class="small">Live: <strong>' + fmtUsd(live.priceUsd) + '</strong> / ' + esc(item.tokenSymbol || "") +
      ' · liquidity ' + fmtUsd(live.liquidityUsd) +
      ' <span class="muted">(Dexscreener, ' + esc(live.fetchedAt) + ')</span></p>';
  }
  return '<article class="card">' +
    '<h3>' + esc(item.name) + ' <span class="score">' + esc(item.group.toUpperCase()) + '</span></h3>' +
    '<div class="meta">' + esc(item.project) + ' · ' + esc(item.detail) + '</div>' +
    '<dl class="kv" style="margin-top:8px">' +
    '<dt>Status</dt><dd>' + esc(item.status) + '</dd>' +
    '<dt>Listing</dt><dd>' + esc(item.listing) + ' <span class="muted small">(sample data)</span></dd>' +
    '<dt>Floor</dt><dd>' + esc(item.floor) + '</dd>' +
    '</dl>' + liveLine +
    '<p class="small muted">' + esc(item.note) + '</p>' +
    '</article>';
}

function renderVault() {
  const filter = $("vault-filter").value;
  const items = VAULT_SEED.filter((i) => filter === "all" || i.group === filter);
  $("vault-note").textContent = items.length + " holding(s) shown · " +
    VAULT_SEED.length + " seeded in total · read-only" +
    (wallet.address
      ? " · live balances for " + shortAddr(wallet.address) + " shown above · seeded demo below."
      : " · no wallet connected.");
  $("vault-list").innerHTML = items.map(vaultCard).join("");
}

/* Live balances for the connected wallet (BSC mainnet). Reads BNB + a
 * curated token list via the public BSC RPC; only non-zero balances shown.
 * NFTs are NOT listed here: enumerating an address's NFTs needs an indexer
 * API (BscScan/Moralis) and no key is configured in this MVP. One flaky
 * token must never break the rest — each read fails independently. */
const LIVE_TOKENS = [
  { symbol: "USDT", address: "0x55d398326f99059fF775485246999027B3197955" },
  { symbol: "WBNB", address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c" },
  { symbol: "BUSD", address: "0xe9e7CEA3DedcA5984780Bafc599bD3cADfD3c34" },
  { symbol: "CAKE", address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82" },
  { symbol: "BTCB", address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c" },
  { symbol: "SWARM", address: "0x04Fd77C2F97d044B3C719282fD0A0568f4254AFa" },
  { symbol: "TRIFORGE", address: "0xC73ddcd3A25fD576F1e10B6e755f04C9fBDF51dd" },
  { symbol: "ANTZ", address: "0x73BAcE4461E9bFD686E73994a91Dd1e4c01Ad6C9" },
  { symbol: "APANDA", address: "0x5ee7730164796a353ff7e8f5f8d7d9d2679f7e40" }
];
const DECIMALS_SELECTOR = "0x313ce567"; // decimals()

/* MINTS index projects: prefer the already-loaded Radar list, else fetch
 * once and cache, so the token and NFT checks share one fetch. */
let cachedIndexProjects = null;
async function getIndexProjects() {
  if (radarProjects.length) return radarProjects;
  if (cachedIndexProjects) return cachedIndexProjects;
  const r = await fetchJson(RADAR_CONFIG.MINTS_INDEX_URL, 15000);
  cachedIndexProjects = (r.ok && r.json) ? [...(r.json.featured || []), ...(r.json.projects || [])] : [];
  return cachedIndexProjects;
}

function fmtBig(raw, decimals) {
  // raw: BigInt. Decimal string, max 4 places, trailing zeros trimmed.
  const neg = raw < 0n; if (neg) raw = -raw;
  const s = raw.toString().padStart(decimals + 1, "0");
  const intPart = s.slice(0, s.length - decimals) || "0";
  const frac = s.slice(s.length - decimals).slice(0, 4).replace(/0+$/, "");
  return (neg ? "-" : "") + intPart + (frac ? "." + frac : "");
}

var liveVaultState = null; // {address, rows:[{symbol, amount}], error} | null
// NOTE: `var` on purpose — applyLang() runs at load (initLang) before this
// section executes, and calls renderLiveVault(); `let` would throw a TDZ error.

async function loadLiveVault() {
  const box = $("vault-live");
  if (!box || !wallet.address) return;
  const addr = wallet.address;
  box.innerHTML = '<h3>' + esc(tr("vaultLiveTitle")) + '</h3><p class="small muted">' + esc(tr("vaultLiveLoading")) + '</p>';
  const rows = [];
  let anyError = false;
  let checkedContracts = new Set();
  try {
    const bnb = await bscRpc("eth_getBalance", [addr, "latest"]);
    if (bnb.ok) {
      const v = BigInt(bnb.result);
      if (v > 0n) rows.push({ label: "BNB", amount: fmtBig(v, 18) });
    } else anyError = true;
    // Checked tokens = curated popular tokens + every ERC-20 token project
    // in the MINTS index, so a new token mint listed in the index is picked
    // up automatically on the next load. A token outside the index is not
    // seen — that needs an indexer API key.
    const tokenEntries = [];
    const seenTok = new Set();
    const addTok = (label, address) => {
      if (!label || !address) return;
      const lc = address.toLowerCase();
      if (seenTok.has(lc)) return;
      seenTok.add(lc);
      tokenEntries.push({ label, address });
    };
    LIVE_TOKENS.forEach((t) => addTok(t.symbol, t.address));
    const idx = await getIndexProjects();
    idx.filter((p) => p.kind === "token" && p.standard === "ERC-20")
      .forEach((p) => addTok(p.name, p.contract));
    const results = await Promise.all(tokenEntries.map(async (tok) => {
      try {
        const [bal, dec] = await Promise.all([
          rpcEthCall(tok.address, encodeBalanceOf(addr)),
          rpcEthCall(tok.address, DECIMALS_SELECTOR)
        ]);
        if (!bal.ok || !dec.ok) return null;
        const raw = BigInt(bal.result);
        if (raw === 0n) return null;
        return { label: tok.label, amount: fmtBig(raw, Number(BigInt(dec.result))) };
      } catch (e) { return null; }
    }));
    results.forEach((r) => { if (r) rows.push(r); });
    checkedContracts = seenTok;
  } catch (e) { anyError = true; }
  liveVaultState = { address: addr, rows, error: anyError && rows.length === 0, nfts: [], nftsDone: false, checkedContracts, full: null };
  renderLiveVault();
  renderVault();
  if (getAnkrKey()) refreshFullHoldings();
  // NFTs take longer (one balanceOf per collection) — fill them in when done.
  loadLiveNfts(addr).then((nfts) => {
    if (!liveVaultState || liveVaultState.address !== addr) return;
    liveVaultState.nfts = nfts;
    liveVaultState.nftsDone = true;
    renderLiveVault();
  });
}

/* Live NFT detection without an indexer key: balanceOf(address) on every
 * ERC-721 contract in the MINTS index plus a short list of known Agent ID
 * mint contracts that are not always in the index. BscScan/Moralis would
 * give token IDs, but they need an API key — this returns counts per
 * collection only ("COLO — 1 held", no token ID). One flaky contract must
 * never break the rest; calls run in chunks of 20. */
const KNOWN_NFT_CONTRACTS = [
  { name: "COLO", address: "0xf807C78Ccc3C5CB88e66F6E22EC6B5e3626E78Ad" },
  { name: "AlienID", address: "0xd12c42935f06b37337588b9169ba1593b534eb86" },
  { name: "Antopia", address: "0x7e2bD45CD95d6603f347C5310Ee1Ce9Dd145c70B" },
  { name: "TRIFORGE Forge Key", address: "0x9Ba4b1A4C0519B5dD8f773d7757fA2E3DbC666e0" },
  { name: "Paw Gang", address: "0x587C303982187Ec578dF309d27670327b13202F8" },
  { name: "Motor Agent", address: "0x86F83E98437A1DcF0e4A62828f68C1D53B3c7AB5" },
  { name: "Agent Panda", address: "0x7561c414a7a6ff44fc81e9bfc2eda8f57c3ec61e" },
  { name: "RipStack Origin", address: "0x72376F145c3e6af620b2aBEA259F9193460643Bd" },
  { name: "Moribundus", address: "0x5eB9936F910b1cFaA9994fbC7Ae98A279A3d0F89" },
  { name: "Lucky Charm Atlas", address: "0x5cfebb581e5c95303eb546f280f430573bb3c59e" },
  { name: "ACAT", address: "0x28a38A372639E8C481aD41B9B16E52c3c6366ACC" },
  { name: "dotBots", address: "0x4123F0f5ca048780C0c91aBC0c7ac12c77a0bF69" }
];

async function loadLiveNfts(addr) {
  const entries = [];
  const seen = new Set();
  const add = (name, contract) => {
    if (!name || !contract) return;
    const lc = contract.toLowerCase();
    if (seen.has(lc)) return;
    seen.add(lc);
    entries.push({ name, contract });
  };
  // 1) MINTS index ERC-721 NFT contracts (already loaded for Radar, else fetch).
  const list = await getIndexProjects();
  list.filter((p) => p.kind === "nft" && p.standard === "ERC-721")
    .forEach((p) => add(p.name, p.contract));
  // 2) Known Agent ID mint contracts not always in the index.
  KNOWN_NFT_CONTRACTS.forEach((c) => add(c.name, c.address));
  const found = [];
  const CHUNK = 20;
  for (let i = 0; i < entries.length; i += CHUNK) {
    const results = await Promise.all(entries.slice(i, i + CHUNK).map(async (e) => {
      try {
        const r = await rpcEthCall(e.contract, encodeBalanceOf(addr));
        if (!r.ok) return null;
        const n = BigInt(r.result);
        return n > 0n ? { name: e.name, count: n.toString() } : null;
      } catch (err) { return null; }
    }));
    results.forEach((x) => { if (x) found.push(x); });
  }
  return found;
}

/* ---------- Ankr Advanced API — full holdings with a visitor's own key ---------- */
/* A free Ankr Freemium key (ankr.com, $0, 200M credits/month — verified live
 * 2026-12-01: ankr_getNFTsByOwner returns token IDs, ankr_getAccountBalance
 * returns priced token balances on BSC) lets the Vault list NFT token IDs
 * and tokens outside the checked list. The key is stored only in this
 * browser's localStorage and is sent only to rpc.ankr.com — never to this
 * site's server (there is none) or to GitHub. Without a key, the keyless
 * RPC view above still works. NOTE: `var` for the storage key on purpose —
 * applyLang() runs at load before this section executes and calls
 * renderLiveVault(), which calls getAnkrKey(); a `const` here would throw
 * a TDZ error, while `var` is undefined until assigned (localStorage
 * lookup of "undefined" just returns null). */
var ANKR_API_URL = "https://rpc.ankr.com/multichain/";
var ANKR_KEY_STORAGE = "wr-ankr-key";
function getAnkrKey() { try { return (localStorage.getItem(ANKR_KEY_STORAGE) || "").trim(); } catch (e) { return ""; } }
function setAnkrKey(k) { try { if (k) localStorage.setItem(ANKR_KEY_STORAGE, k); else localStorage.removeItem(ANKR_KEY_STORAGE); } catch (e) {} }

async function ankrCall(method, params) {
  const key = getAnkrKey();
  if (!key) return { ok: false, reason: "nokey" };
  const r = await fetchPostJson(ANKR_API_URL + key, { jsonrpc: "2.0", method, params, id: 1 }, 25000);
  if (!r.ok || !r.json) return { ok: false, reason: "net" };
  if (r.json.error) return { ok: false, reason: "api", message: r.json.error.message || "Ankr error" };
  if (!r.json.result) return { ok: false, reason: "api", message: "Ankr error" };
  return { ok: true, result: r.json.result };
}

async function loadFullHoldings(addr, checkedContracts) {
  const nfts = [];
  let pageToken = "";
  for (let p = 0; p < 5; p++) {
    const params = { blockchain: "bsc", walletAddress: addr, pageSize: 50 };
    if (pageToken) params.pageToken = pageToken;
    const r = await ankrCall("ankr_getNFTsByOwner", params);
    if (!r.ok) return { error: r.reason, message: r.message };
    (r.result.assets || []).forEach((a) => nfts.push({
      contract: a.contractAddress || "",
      tokenId: String(a.tokenId == null ? "" : a.tokenId),
      name: a.name || a.collectionName || "",
      collection: a.collectionName || "",
      symbol: a.symbol || ""
    }));
    pageToken = r.result.nextPageToken || "";
    if (!pageToken) break;
  }
  const extraTokens = [];
  pageToken = "";
  for (let p = 0; p < 3; p++) {
    const params = { blockchain: "bsc", walletAddress: addr, pageSize: 50 };
    if (pageToken) params.pageToken = pageToken;
    const r = await ankrCall("ankr_getAccountBalance", params);
    if (!r.ok) return { error: r.reason, message: r.message };
    (r.result.assets || []).forEach((a) => {
      if (a.tokenType === "NATIVE") return; // BNB already shown above
      const lc = (a.contractAddress || "").toLowerCase();
      if (checkedContracts.has(lc)) return;
      extraTokens.push({ contract: a.contractAddress || "", symbol: a.tokenSymbol || a.tokenName || "", balance: a.balance || "", usd: a.balanceUsd || null });
    });
    pageToken = r.result.nextPageToken || "";
    if (!pageToken) break;
  }
  return { nfts, extraTokens };
}

async function refreshFullHoldings() {
  if (!liveVaultState || !liveVaultState.address || !getAnkrKey()) return;
  const addr = liveVaultState.address;
  liveVaultState.full = { loading: true };
  renderLiveVault();
  const checked = liveVaultState.checkedContracts || new Set();
  const res = await loadFullHoldings(addr, checked);
  if (!liveVaultState || liveVaultState.address !== addr) return;
  liveVaultState.full = res.error
    ? { error: true, message: res.message || "" }
    : { nfts: res.nfts, extraTokens: res.extraTokens };
  renderLiveVault();
}

function renderLiveVault() {
  const box = $("vault-live");
  if (!box || !liveVaultState) return;
  const s = liveVaultState;
  let html = '<h3>' + esc(tr("vaultLiveTitle")) + '</h3>' +
    '<p class="small muted">' + esc(tr("vaultLiveIntro").replace("{addr}", shortAddr(s.address))) + '</p>';
  if (s.rows.length) {
    html += '<dl class="kv">' + s.rows.map((r) =>
      '<dt>' + esc(r.label) + '</dt><dd><strong>' + esc(r.amount) + '</strong></dd>').join("") + '</dl>';
  } else if (s.error) {
    html += '<p class="small"><span class="status-unknown">' + esc(tr("vaultLiveError")) + '</span></p>';
  } else {
    html += '<p class="small muted">' + esc(tr("vaultLiveEmpty")) + '</p>';
  }
  html += '<h4>' + esc(tr("vaultLiveNfts")) + '</h4>';
  if (!s.nftsDone) {
    html += '<p class="small muted">' + esc(tr("vaultLiveNftsLoading")) + '</p>';
  } else if (s.nfts.length) {
    html += '<dl class="kv">' + s.nfts.map((n) =>
      '<dt>' + esc(n.name) + '</dt><dd><strong>× ' + esc(n.count) + '</strong></dd>').join("") + '</dl>' +
      '<p class="small muted">' + esc(tr("vaultLiveNftsNote")) + '</p>';
  } else {
    html += '<p class="small muted">' + esc(tr("vaultLiveNftsEmpty")) + '</p>';
  }
  // Full holdings via the visitor's own Ankr key (token IDs + priced tokens
  // outside the checked list). No key -> this section stays hidden.
  if (getAnkrKey()) {
    html += '<h4>' + esc(tr("vaultFullTitle")) + '</h4>';
    const f = s.full;
    if (!f || f.loading) {
      html += '<p class="small muted">' + esc(tr("vaultFullLoading")) + '</p>';
    } else if (f.error) {
      html += '<p class="small"><span class="status-unknown">' + esc(tr("vaultFullError")) + '</span></p>';
    } else {
      if (f.nfts.length) {
        html += '<dl class="kv">' + f.nfts.map((n) =>
          '<dt>' + esc(n.collection || n.name || n.symbol || n.contract) + '</dt><dd><strong>#' + esc(n.tokenId) + '</strong>' +
          ((n.name && n.name !== n.collection) ? ' <span class="muted">' + esc(n.name) + '</span>' : '') + '</dd>').join("") + '</dl>';
      }
      if (f.extraTokens.length) {
        html += '<h4>' + esc(tr("vaultFullTokens")) + '</h4><dl class="kv">' + f.extraTokens.map((t) =>
          '<dt>' + esc(t.symbol) + '</dt><dd><strong>' + esc(t.balance) + '</strong>' +
          (t.usd ? ' <span class="muted">($' + esc(Number(t.usd).toFixed(2)) + ')</span>' : '') + '</dd>').join("") + '</dl>';
      }
      if (!f.nfts.length && !f.extraTokens.length) {
        html += '<p class="small muted">' + esc(tr("vaultFullEmpty")) + '</p>';
      }
      html += '<p class="small muted">' + esc(tr("vaultFullNote")) + '</p>';
    }
  }
  box.innerHTML = html;
}

$("vault-filter").addEventListener("change", renderVault);

/* Ankr key box — init on load. Key is stored only in this browser. */
(function initAnkrKeyBox() {
  const input = $("ankr-key"), saveBtn = $("ankr-key-save"), clearBtn = $("ankr-key-clear"), status = $("ankr-key-status");
  if (!input || !saveBtn || !clearBtn) return;
  const saved = getAnkrKey();
  if (saved) {
    input.value = saved;
    if (status) status.textContent = tr("ankrKeySaved");
  }
  saveBtn.addEventListener("click", () => {
    const v = input.value.trim();
    if (!v) { if (status) status.textContent = tr("ankrKeyEmpty"); return; }
    setAnkrKey(v);
    if (status) status.textContent = tr("ankrKeySaved");
    if (liveVaultState && liveVaultState.address) refreshFullHoldings();
    renderLiveVault();
  });
  clearBtn.addEventListener("click", () => {
    setAnkrKey("");
    input.value = "";
    if (status) status.textContent = tr("ankrKeyRemoved");
    if (liveVaultState) { liveVaultState.full = null; renderLiveVault(); }
  });
})();

$("vault-refresh-prices").addEventListener("click", async () => {
  const btn = $("vault-refresh-prices");
  btn.disabled = true;
  btn.textContent = "Fetching live prices…";
  const contracts = [...new Set(VAULT_SEED.filter((i) => i.tokenContract).map((i) => i.tokenContract))];
  await Promise.all(contracts.map(async (addr) => {
    const r = await fetchJson(RADAR_CONFIG.DEXSCREENER_SEARCH_URL + encodeURIComponent(addr), 15000);
    const lc = addr.toLowerCase();
    if (r.ok && r.json && Array.isArray(r.json.pairs)) {
      const mine = r.json.pairs
        .filter((p) => p.baseToken && p.baseToken.address && p.baseToken.address.toLowerCase() === lc)
        .sort((a, b) => (b.liquidity && b.liquidity.usd || 0) - (a.liquidity && a.liquidity.usd || 0));
      vaultLive[lc] = mine.length && mine[0].priceUsd != null
        ? { priceUsd: parseFloat(mine[0].priceUsd), liquidityUsd: mine[0].liquidity ? mine[0].liquidity.usd : null, fetchedAt: new Date().toISOString().slice(0, 19) + "Z" }
        : { none: true };
    } else {
      vaultLive[lc] = { none: true };
    }
  }));
  btn.disabled = false;
  btn.textContent = "Refresh live prices";
  renderVault();
});

/* ---------- 5. WALLET — connect + save criteria on-chain ---------- */
/* The ONLY place this app talks to a wallet. Nothing is sent automatically:
 * setCriteria is sent only when the user clicks "Save criteria on-chain",
 * and the wallet itself asks them to confirm the transaction.
 * Target chain is BSC mainnet (56): the Agent ID registry has no code on
 * BSC testnet, so an on-chain save there would revert.
 */

const BSC_MAINNET_CHAIN_ID = 56;
const BSC_MAINNET_HEX = "0x38";
const BSC_PARAMS = {
  chainId: BSC_MAINNET_HEX,
  chainName: "BNB Smart Chain",
  nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
  rpcUrls: ["https://bsc-dataseed.binance.org/"],
  blockExplorerUrls: ["https://bscscan.com"]
};

const wallet = { address: null, chainId: null, isAgentIdHolder: null };

const SET_CRITERIA_SELECTOR = "0x6f54d41d"; // setCriteria(bool,uint256,uint256)
const BALANCE_OF_SELECTOR = "0x70a08231";   // balanceOf(address)
const CRITERIA_SELECTOR = "0x801f0f05";      // criteria(address)

function wordHex(n) {
  // One 32-byte ABI word, lowercase hex without 0x. n: BigInt or number.
  return BigInt(n).toString(16).padStart(64, "0");
}
function addrWord(a) {
  return a.toLowerCase().replace(/^0x/, "").padStart(64, "0");
}
function encodeSetCriteria(freeOnly, maxFeeCents, chainsMask) {
  return SET_CRITERIA_SELECTOR
    + wordHex(freeOnly ? 1n : 0n)
    + wordHex(maxFeeCents)
    + wordHex(chainsMask);
}
function encodeBalanceOf(a) { return BALANCE_OF_SELECTOR + addrWord(a); }
function encodeCriteriaCall(a) { return CRITERIA_SELECTOR + addrWord(a); }

function shortAddr(a) {
  return a ? a.slice(0, 6) + "…" + a.slice(-4) : "";
}

function setWalletStatus(msg) { $("wallet-status").textContent = msg; }
function setSaveStatus(msg) { $("save-status").textContent = msg; }
function setSaveStatusHtml(html) { $("save-status").innerHTML = html; }
function bscscanTxLink(txHash) {
  return '<a href="https://bscscan.com/tx/' + esc(txHash) + '" target="_blank" rel="noopener">' + esc(txHash) + "</a>";
}

function providerRequest(method, params) {
  return window.ethereum.request({ method, params });
}

async function connectWallet() {
  const btn = $("wallet-connect");
  if (!window.ethereum) {
    setWalletStatus("No wallet found in this browser. If your Agent ID is in MetaMask or another EVM wallet, open this page in that wallet's in-app browser. Binance Agentic Wallet holders: your agent saves criteria on-chain for you — no browser wallet needed.");
    return;
  }
  btn.disabled = true;
  try {
    const accounts = await providerRequest("eth_requestAccounts");
    if (!accounts || !accounts.length) {
      setWalletStatus("No account returned by the wallet.");
      return;
    }
    wallet.address = accounts[0];
    let chainIdHex = await providerRequest("eth_chainId");
    if (parseInt(chainIdHex, 16) !== BSC_MAINNET_CHAIN_ID) {
      try {
        await providerRequest("wallet_switchEthereumChain", [{ chainId: BSC_MAINNET_HEX }]);
        chainIdHex = await providerRequest("eth_chainId");
      } catch (e) {
        if (e && e.code === 4902) {
          await providerRequest("wallet_addEthereumChain", [BSC_PARAMS]);
          chainIdHex = await providerRequest("eth_chainId");
        } else {
          throw e;
        }
      }
    }
    if (parseInt(chainIdHex, 16) !== BSC_MAINNET_CHAIN_ID) {
      setWalletStatus("Please switch your wallet to BNB Smart Chain (mainnet, chain 56).");
      return;
    }
    wallet.chainId = BSC_MAINNET_CHAIN_ID;
    loadLiveVault(); // live BNB + token balances for this wallet, shown in Vault
    const balHex = await providerRequest("eth_call", [
      { to: RADAR_CONFIG.AGENT_ID_REGISTRY, data: encodeBalanceOf(wallet.address) }, "latest"
    ]);
    const bal = BigInt(balHex);
    wallet.isAgentIdHolder = bal > 0n;
    if (!wallet.isAgentIdHolder) {
      setWalletStatus("Connected " + shortAddr(wallet.address) + " — this address holds no Agent ID. Only Agent ID holders can save criteria on-chain.");
      return;
    }
    setWalletStatus("Connected " + shortAddr(wallet.address) + " · Agent ID ✓ · BSC mainnet");
    $("radar-save-chain").disabled = false;
    await loadCriteriaOnChain();
  } catch (e) {
    if (e && e.code === 4001) setWalletStatus("Connection rejected in the wallet — nothing changed.");
    else setWalletStatus("Could not connect: " + (e && e.message ? e.message : e));
  } finally {
    btn.disabled = false;
  }
}

async function loadCriteriaOnChain() {
  try {
    const hex = await providerRequest("eth_call", [
      { to: RADAR_CONFIG.CONTRACT_ADDRESS_MAINNET, data: encodeCriteriaCall(wallet.address) }, "latest"
    ]);
    const words = (hex || "").replace(/^0x/, "");
    if (words.length < 256) return;
    const freeOnly = BigInt("0x" + words.slice(0, 64)) !== 0n;
    const maxFeeCents = BigInt("0x" + words.slice(64, 128));
    const chainsMask = Number(BigInt("0x" + words.slice(128, 192)));
    const active = BigInt("0x" + words.slice(192, 256)) !== 0n;
    if (!active) return;
    $("crit-free-only").checked = freeOnly;
    if (maxFeeCents === 0n) $("crit-max-fee").value = "";
    else if (maxFeeCents <= 9007199254740991n) $("crit-max-fee").value = (Number(maxFeeCents) / 100).toString();
    document.querySelectorAll("#crit-chains input[type=checkbox]").forEach((box) => {
      box.checked = (chainsMask & parseInt(box.value, 10)) !== 0;
    });
    saveCriteriaLocal();
    setSaveStatus("Loaded your criteria saved on-chain.");
  } catch (e) { /* read failure: keep local criteria, save still works */ }
}

async function waitForReceipt(txHash, tries) {
  for (let i = 0; i < (tries || 40); i++) {
    await new Promise((r) => setTimeout(r, 3000));
    try {
      const rec = await providerRequest("eth_getTransactionReceipt", [txHash]);
      if (rec) return rec;
    } catch (e) { /* keep polling */ }
  }
  return null;
}

async function saveCriteriaOnChain() {
  const btn = $("radar-save-chain");
  if (!wallet.address || !wallet.isAgentIdHolder) {
    setSaveStatus("Connect a wallet holding an Agent ID first.");
    return;
  }
  const crit = readCriteria();
  if (crit.maxFeeUsd != null && (isNaN(crit.maxFeeUsd) || crit.maxFeeUsd < 0)) {
    setSaveStatus("Max fee must be 0 or more (USD), or empty for no cap.");
    return;
  }
  const cents = crit.maxFeeUsd == null ? 0n : BigInt(Math.round(crit.maxFeeUsd * 100));
  const data = encodeSetCriteria(crit.freeOnly, cents, BigInt(crit.chainsMask));
  btn.disabled = true;
  try {
    const txHash = await providerRequest("eth_sendTransaction", [{
      from: wallet.address,
      to: RADAR_CONFIG.CONTRACT_ADDRESS_MAINNET,
      data,
      value: "0x0"
    }]);
    setSaveStatusHtml("Transaction sent — waiting for confirmation: " + bscscanTxLink(txHash));
    const receipt = await waitForReceipt(txHash);
    if (receipt && receipt.status === "0x1") {
      setSaveStatusHtml("Saved on-chain ✓ — " + bscscanTxLink(txHash));
      saveCriteriaLocal();
    } else if (receipt) {
      setSaveStatus("Transaction failed on-chain (status 0). Nothing was saved.");
    } else {
      setSaveStatusHtml("No confirmation seen yet — check the transaction: " + bscscanTxLink(txHash));
    }
  } catch (e) {
    if (e && e.code === 4001) setSaveStatus("Cancelled in the wallet — nothing was sent.");
    else setSaveStatus("Could not send: " + (e && e.message ? e.message : e));
  } finally {
    btn.disabled = false;
  }
}

if (window.ethereum && window.ethereum.on) {
  window.ethereum.on("accountsChanged", (accs) => {
    wallet.address = (accs && accs[0]) || null;
    wallet.isAgentIdHolder = null;
    $("radar-save-chain").disabled = true;
    if (wallet.address) {
      setWalletStatus("Account changed — reconnecting…");
      connectWallet();
    } else {
      setWalletStatus("Wallet disconnected.");
    }
  });
  window.ethereum.on("chainChanged", () => {
    wallet.chainId = null;
    wallet.isAgentIdHolder = null;
    $("radar-save-chain").disabled = true;
    setWalletStatus("Network changed — please reconnect.");
  });
}

/* ---------- init ---------- */

$("contract-address-note").textContent =
  "testnet " + RADAR_CONFIG.CONTRACT_ADDRESS_TESTNET +
  " / mainnet " + RADAR_CONFIG.CONTRACT_ADDRESS_MAINNET +
  " · Agent ID registry " + RADAR_CONFIG.AGENT_ID_REGISTRY;
$("wallet-connect").addEventListener("click", connectWallet);
$("radar-save-chain").addEventListener("click", saveCriteriaOnChain);
loadCriteriaLocal();
renderVault();
loadRadar();
updatePreviewVerdict();
