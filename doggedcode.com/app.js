(async function () {
    const $$ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    const brandEl = $$('#brand-name');
    const tokenNameTitle = $$('#token-name-title');
    const heroNoteEl = $$('#hero-note');
    const chainNameEl = $$('#chain-name');
    const totalPrettyEl = $$('#total-pretty');
    const tickerEls = [$$('#ticker'), $$('#progress-ticker'), $$('#faq-ticker-1')].filter(Boolean);
    const faqTokenNameEls = [$$('#faq-token-name-1')].filter(Boolean);
    const footerBrand = $$('#footer-brand');
    const logoImg = $$('#token-logo');

    const distributedEl = $$('#distributed-amount');
    const totalEl = $$('#total-amount');
    const percentEl = $$('#percent');
    const progressBar = $$('.progress-bar');
    const progressFill = $$('#progress-fill');

    const menuToggle = $$('#menu-toggle');
    const mobileMenu = $$('#mobile-menu');

    const fmt = (n) => n.toLocaleString('en-US');
    const clamp = (min, v, max) => Math.max(min, Math.min(v, max));
    const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
    const randFloat = (a, b) => Math.random() * (b - a) + a;

    let config = {
        tokenName: '$DOGGED',
        ticker: 'DOGGED',
        totalDistribution: 5_000_000_000,
        heroNote: 'We just started distribution of our token in honor of $100,000 market cap',
        logoPath: 'assets/logo.png',
        chain: 'Solana'
    };

    try {
        const res = await fetch('config.json?ts=' + Date.now());
        if (res.ok) config = Object.assign(config, await res.json());
    } catch (e) {
        console.warn('Failed to load config.json, using defaults.', e);
    }

    const title = `${config.tokenName} (${config.ticker}) — Token Distribution | Claim $${config.ticker} on ${config.chain}`;
    const descr = `Join the live distribution of ${config.tokenName} ($${config.ticker}) on ${config.chain}. Total allocation: ${fmt(config.totalDistribution)} tokens. Claim now.`;

    document.title = title;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', descr);

    brandEl.textContent = config.tokenName;
    tokenNameTitle.textContent = config.tokenName;
    heroNoteEl.textContent = config.heroNote;
    chainNameEl.textContent = config.chain;
    totalPrettyEl.textContent = fmt(config.totalDistribution);
    tickerEls.forEach(el => el.textContent = `$${config.ticker}`);
    faqTokenNameEls.forEach(el => el.textContent = config.tokenName);
    footerBrand.textContent = config.tokenName;
    if (config.logoPath) logoImg.src = config.logoPath;

    menuToggle?.addEventListener('click', () => {
        const visible = !mobileMenu.hasAttribute('hidden');
        mobileMenu.toggleAttribute('hidden', visible);
        menuToggle.setAttribute('aria-expanded', String(!visible));
    });
    $$$('.mobile-link').forEach(a => a.addEventListener('click', () => {
        mobileMenu.setAttribute('hidden', '');
        menuToggle.setAttribute('aria-expanded', 'false');
    }));

    const STORAGE_KEY = `dist-progress-${config.ticker}`;
    const stored = (k, v) => (v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v)));

    let state = stored(STORAGE_KEY) || {
        distributed: Math.floor(config.totalDistribution * 0.2763), // 27% от тотала
        last: Date.now()
    };

    function render() {
        const pct = clamp(0, Math.round((state.distributed / config.totalDistribution) * 100), 100);
        distributedEl.textContent = fmt(state.distributed);
        totalEl.textContent = fmt(config.totalDistribution);
        percentEl.textContent = pct + '%';
        progressFill.style.width = pct + '%';
        progressBar.setAttribute('aria-valuenow', String(pct));
    }

    render();

    let stopped = false;
    async function tick() {
        if (stopped) return;

        const interval = rand(700, 5400);
        await new Promise(r => setTimeout(r, interval));

        if (stopped) return;

        const minStep = Math.max(1, Math.floor(config.totalDistribution * 0.00005));
        const maxStep = Math.max(minStep + 1, Math.floor(config.totalDistribution * 0.0005));
        const step = rand(minStep, maxStep);

        state.distributed = clamp(0, state.distributed + step, config.totalDistribution);
        state.last = Date.now();
        stored(STORAGE_KEY, state);
        render();

        if (state.distributed >= config.totalDistribution) return;
        tick();
    }
    tick();
})();
