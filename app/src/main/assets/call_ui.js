(function () {
    if (window.__hasanOldMessengerLoaded) return;
    window.__hasanOldMessengerLoaded = true;

    // Ensure proper mobile viewport scaling even with desktop User-Agent
    function ensureViewport() {
        let vp = document.querySelector('meta[name="viewport"]');
        if (!vp) {
            vp = document.createElement('meta');
            vp.name = 'viewport';
            document.head.appendChild(vp);
        }
        vp.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    }
    ensureViewport();

    // Inject styles for the 3-dot toggle and custom Old Messenger Call UI
    const style = document.createElement('style');
    style.id = 'hasan-old-messenger-style';
    style.textContent = `
        #hasan-top-dots-btn {
            position: fixed;
            top: 14px;
            right: 14px;
            width: 42px;
            height: 42px;
            border-radius: 50%;
            background: rgba(30, 30, 30, 0.78);
            border: 1px solid rgba(255, 255, 255, 0.22);
            color: #ffffff;
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 2147483647;
            cursor: pointer;
            backdrop-filter: blur(6px);
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
        }

        #hasan-custom-call-overlay {
            position: fixed;
            inset: 0;
            background: #000000;
            z-index: 2147483640;
            display: none;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
            padding: 64px 16px 34px 16px;
            box-sizing: border-box;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            overflow: hidden;
        }

        /* Crisp high-res blurred-free background profile layer */
        #hasan-bg-layer {
            position: absolute;
            inset: 0;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            opacity: 0.26;
            filter: contrast(1.08) saturate(1.1);
            image-rendering: -webkit-optimize-contrast;
            pointer-events: none;
        }

        .hasan-tiles-row {
            position: relative;
            z-index: 2;
            width: 100%;
            max-width: 440px;
            display: flex;
            gap: 10px;
            justify-content: center;
            align-items: center;
            margin-top: auto;
            margin-bottom: 26px;
        }

        .hasan-tile {
            position: relative;
            flex: 1;
            aspect-ratio: 1 / 1.08;
            border-radius: 36px;
            overflow: hidden;
            background: #141414;
            box-shadow: 0 8px 28px rgba(0, 0, 0, 0.85);
        }

        .hasan-tile.ring-red {
            border: 3px solid #e11d48;
            box-shadow: 0 0 18px rgba(225, 29, 72, 0.55);
        }

        .hasan-tile.ring-white {
            border: 2px solid rgba(255, 255, 255, 0.72);
        }

        .hasan-tile img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            filter: contrast(1.06) brightness(1.03);
            image-rendering: -webkit-optimize-contrast;
            display: block;
        }

        .hasan-tile-dots {
            position: absolute;
            bottom: 12px;
            right: 16px;
            display: flex;
            gap: 4px;
            z-index: 3;
        }

        .hasan-tile-dots span {
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #ffffff;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
        }

        .hasan-controls-wrapper {
            position: relative;
            z-index: 5;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 18px;
            margin-bottom: 10px;
        }

        .hasan-top-controls {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 24px;
        }

        .hasan-circle-btn {
            width: 58px;
            height: 58px;
            border-radius: 50%;
            border: none;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.12s ease;
        }

        .hasan-circle-btn:active {
            transform: scale(0.92);
        }

        .hasan-btn-more {
            background: rgba(88, 88, 92, 0.82);
            color: #ffffff;
        }

        .hasan-btn-white {
            background: #ffffff;
            color: #111111;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
        }

        .hasan-btn-end {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            border: none;
            background: #ff1717;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 6px 18px rgba(255, 23, 23, 0.5);
        }

        .hasan-btn-end:active {
            transform: scale(0.92);
        }

        /* Edit on/off button explicitly hidden */
        [data-rocky-edit], .rocky-edit-btn {
            display: none !important;
        }
    `;
    document.head.appendChild(style);

    // Top-right 3-dot toggle button
    const topDotsBtn = document.createElement('button');
    topDotsBtn.id = 'hasan-top-dots-btn';
    topDotsBtn.title = 'Switch Call View';
    topDotsBtn.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2.2"/>
            <circle cx="12" cy="12" r="2.2"/>
            <circle cx="12" cy="19" r="2.2"/>
        </svg>
    `;
    document.body.appendChild(topDotsBtn);

    // Custom Call Overlay (matching provided screenshot)
    const overlay = document.createElement('div');
    overlay.id = 'hasan-custom-call-overlay';
    overlay.innerHTML = `
        <div id="hasan-bg-layer"></div>
        <div class="hasan-tiles-row">
            <div class="hasan-tile ring-red">
                <img id="hasan-avatar-1" src="" alt="Caller"/>
                <div class="hasan-tile-dots"><span></span><span></span><span></span></div>
            </div>
            <div class="hasan-tile ring-white">
                <img id="hasan-avatar-2" src="" alt="Participant"/>
                <div class="hasan-tile-dots"><span></span><span></span><span></span></div>
            </div>
        </div>
        <div class="hasan-controls-wrapper">
            <div class="hasan-top-controls">
                <button class="hasan-circle-btn hasan-btn-more" id="hasan-ctrl-more" title="More">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="6" cy="12" r="2"/>
                        <circle cx="12" cy="12" r="2"/>
                        <circle cx="18" cy="12" r="2"/>
                    </svg>
                </button>
                <button class="hasan-circle-btn hasan-btn-white" id="hasan-ctrl-cam" title="Camera">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                </button>
                <button class="hasan-circle-btn hasan-btn-white" id="hasan-ctrl-mic" title="Mute">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="1" y1="1" x2="23" y2="23"/>
                        <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
                        <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
                        <line x1="12" y1="19" x2="12" y2="23"/>
                        <line x1="8" y1="23" x2="16" y2="23"/>
                    </svg>
                </button>
            </div>
            <button class="hasan-btn-end" id="hasan-ctrl-end" title="End Call">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.956.956 0 0 1-.29-.7c0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/>
                </svg>
            </button>
        </div>
    `;
    document.body.appendChild(overlay);

    let customModeActive = false;

    function findMessengerButton(keywords) {
        const candidates = document.querySelectorAll('[role="button"], button');
        for (const el of candidates) {
            if (el.closest('#hasan-custom-call-overlay') || el.id === 'hasan-top-dots-btn') continue;
            const label = ((el.getAttribute('aria-label') || '') + ' ' + (el.innerText || '')).toLowerCase();
            for (const kw of keywords) {
                if (label.includes(kw)) return el;
            }
        }
        return null;
    }

    function isCallActive() {
        const url = window.location.href;
        if (url.includes('/groupcall/') || url.includes('/call/')) return true;
        const endBtn = findMessengerButton(['leave call', 'end call', 'hang up', 'decline']);
        return !!endBtn;
    }

    function upgradeAvatarUrl(src) {
        if (!src) return '';
        try {
            // Request higher resolution if Messenger CDN uses p50x50 / s100x100 / width/height params
            let upgraded = src
                .replace(/p\d+x\d+/g, 'p1080x1080')
                .replace(/s\d+x\d+/g, 's1080x1080')
                .replace(/([?&])width=\d+/g, '$1width=1080')
                .replace(/([?&])height=\d+/g, '$1height=1080');
            return upgraded;
        } catch (e) {
            return src;
        }
    }

    function syncAvatars() {
        const imgs = Array.from(document.querySelectorAll('img')).filter(img => {
            if (img.closest('#hasan-custom-call-overlay')) return false;
            const rect = img.getBoundingClientRect();
            return img.src && rect.width >= 36 && rect.height >= 36 &&
                (img.src.includes('fbcdn') || img.src.includes('scontent') || img.src.includes('graph.facebook'));
        });

        // Sort largest images first (most likely active call avatars)
        imgs.sort((a, b) => (b.getBoundingClientRect().width) - (a.getBoundingClientRect().width));

        const fallback = 'data:image/svg+xml;utf8,' + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#1e1e22"/><circle cx="100" cy="76" r="36" fill="#52525b"/><path d="M36 184c6-38 30-58 64-58s58 20 64 58" fill="#52525b"/></svg>'
        );

        const src1 = imgs[0] ? upgradeAvatarUrl(imgs[0].src) : fallback;
        const src2 = imgs[1] ? upgradeAvatarUrl(imgs[1].src) : src1;

        const av1 = document.getElementById('hasan-avatar-1');
        const av2 = document.getElementById('hasan-avatar-2');
        const bg = document.getElementById('hasan-bg-layer');

        if (av1 && av1.src !== src1) av1.src = src1;
        if (av2 && av2.src !== src2) av2.src = src2;
        if (bg) bg.style.backgroundImage = `url("${src1}")`;
    }

    function updateUiState() {
        ensureViewport();
        const active = isCallActive();
        topDotsBtn.style.display = active ? 'flex' : 'none';

        if (!active) {
            customModeActive = false;
            overlay.style.display = 'none';
            return;
        }

        if (customModeActive) {
            syncAvatars();
            overlay.style.display = 'flex';
        } else {
            overlay.style.display = 'none';
        }
    }

    // 3-dot toggle: 1st tap switches to custom screenshot call view, 2nd tap returns to WebView call view
    topDotsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        customModeActive = !customModeActive;
        updateUiState();
    });

    // Wire custom buttons to real Messenger call controls
    document.getElementById('hasan-ctrl-more').addEventListener('click', function () {
        customModeActive = false;
        updateUiState();
    });

    document.getElementById('hasan-ctrl-cam').addEventListener('click', function () {
        const btn = findMessengerButton(['turn on camera', 'turn off camera', 'camera', 'video']);
        if (btn) btn.click();
    });

    document.getElementById('hasan-ctrl-mic').addEventListener('click', function () {
        const btn = findMessengerButton(['mute', 'unmute', 'microphone']);
        if (btn) btn.click();
    });

    document.getElementById('hasan-ctrl-end').addEventListener('click', function () {
        const btn = findMessengerButton(['leave call', 'end call', 'hang up', 'decline']);
        if (btn) btn.click();
        customModeActive = false;
        updateUiState();
    });

    const observer = new MutationObserver(() => updateUiState());
    observer.observe(document.body, { childList: true, subtree: true });
    setInterval(updateUiState, 1000);
})();
