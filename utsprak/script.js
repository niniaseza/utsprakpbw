document.addEventListener("DOMContentLoaded", () => {

    /* ── THEME TOGGLE ── */
    const toggleBtn = document.getElementById("theme-toggle");
    const html = document.documentElement;

    // Default to dark
    let savedTheme = localStorage.getItem("theme");
    if (!savedTheme) {
        savedTheme = "dark";
        localStorage.setItem("theme", "dark");
    }

    html.setAttribute("data-theme", savedTheme);
    toggleBtn.textContent = savedTheme === "dark" ? "☀️" : "🌙";

    toggleBtn.addEventListener("click", () => {
        const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
        html.setAttribute("data-theme", next);
        toggleBtn.textContent = next === "dark" ? "☀️" : "🌙";
        localStorage.setItem("theme", next);
    });

    /* ── HAMBURGER MENU ── */
    const hamburger = document.getElementById("hamburger");
    const navLinks  = document.getElementById("nav-links");

    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("open");
        navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("open");
            navLinks.classList.remove("open");
        });
    });

    /* ── ACTIVE NAV ON SCROLL ── */
    const sections = document.querySelectorAll("section[id]");
    const links    = document.querySelectorAll(".nav-links a");

    function updateActiveLink() {
        let current = "";
        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - 160) current = section.getAttribute("id");
        });
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 10) {
            current = sections[sections.length - 1].id;
        }
        links.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + current);
        });
    }
    window.addEventListener("scroll", updateActiveLink, { passive: true });

    /* ── SCROLL REVEAL ── */
    const revealEls = document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right");
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealEls.forEach(el => revealObserver.observe(el));

    /* ── MUSIC PLAYER ── */
    function formatTime(sec) {
        if (isNaN(sec) || !isFinite(sec)) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    }

    let currentAudio = null;

    function stopAll() {
        document.querySelectorAll("audio").forEach(a => { a.pause(); a.currentTime = 0; });
        document.querySelectorAll(".music-card").forEach(c => {
            c.classList.remove("playing");
            const icon = c.querySelector(".icon-play i");
            if (icon) { icon.classList.remove("fa-pause"); icon.classList.add("fa-play"); }
            const t = c.querySelector(".music-time");
            if (t) t.textContent = "0:00 / 0:00";
        });
        currentAudio = null;
    }

    document.querySelectorAll(".music-card").forEach(card => {
        const audioId = card.dataset.audio;
        const audio   = document.getElementById(audioId);
        if (!audio) return;

        const icon   = card.querySelector(".icon-play i");
        const timeEl = card.querySelector(".music-time");

        audio.addEventListener("timeupdate", () => {
            if (currentAudio === audio) timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
        });
        audio.addEventListener("loadedmetadata", () => {
            if (currentAudio === audio) timeEl.textContent = `0:00 / ${formatTime(audio.duration)}`;
        });
        audio.addEventListener("ended", () => {
            card.classList.remove("playing");
            icon.classList.remove("fa-pause"); icon.classList.add("fa-play");
            timeEl.textContent = "0:00 / 0:00";
            currentAudio = null;
        });

        card.addEventListener("click", () => {
            if (currentAudio && currentAudio !== audio) stopAll();
            if (audio.paused) {
                audio.play().catch(err => console.warn("Autoplay blocked:", err));
                card.classList.add("playing");
                icon.classList.remove("fa-play"); icon.classList.add("fa-pause");
                currentAudio = audio;
            } else {
                audio.pause();
                card.classList.remove("playing");
                icon.classList.remove("fa-pause"); icon.classList.add("fa-play");
                currentAudio = null;
            }
        });
    });

    /* ── CURSOR ── */
    const dot  = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    const isTouch = !window.matchMedia("(pointer: fine)").matches;

    if (isTouch) {
        if (dot)  dot.style.display  = "none";
        if (ring) ring.style.display = "none";
        document.body.style.cursor = "auto";
    } else if (dot && ring) {
        let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
        document.addEventListener("mousemove", e => {
            mouseX = e.clientX; mouseY = e.clientY;
            dot.style.left = mouseX + "px"; dot.style.top = mouseY + "px";
        });
        function animateRing() {
            ringX += (mouseX - ringX) * 0.14; ringY += (mouseY - ringY) * 0.14;
            ring.style.left = ringX + "px"; ring.style.top = ringY + "px";
            requestAnimationFrame(animateRing);
        }
        animateRing();
        document.querySelectorAll("a, button, .music-card, .hobi-card, .project-card, .gallery-item, .skill-card, .proj-slide, .proj-arrow, .skills-arrow, .social-link, .proj-tab").forEach(el => {
            el.addEventListener("mouseenter", () => {
                ring.style.width = "52px"; ring.style.height = "52px";
                ring.style.borderColor = "rgba(199, 183, 163, 0.6)";
                dot.style.transform = "translate(-50%, -50%) scale(1.8)"; dot.style.opacity = "0.6";
            });
            el.addEventListener("mouseleave", () => {
                ring.style.width = "30px"; ring.style.height = "30px";
                ring.style.borderColor = "rgba(199, 183, 163, 0.4)";
                dot.style.transform = "translate(-50%, -50%) scale(1)"; dot.style.opacity = "1";
            });
        });
    }

    /* ── CHAR COUNTER & INIT COMMENTS ── */
    const msgEl  = document.getElementById('psMessage');
    const charEl = document.getElementById('psCharLeft');
    if (msgEl && charEl) {
        msgEl.addEventListener('input', () => {
            const left = 1000 - msgEl.value.length;
            charEl.textContent = left;
            charEl.style.color = left < 80 ? '#c05050' : '';
        });
    }
    psLoad(1);

    /* ── SKILLS CAROUSEL ── */
    initSkillsCarousel();

    /* ── PROJECTS SLIDER ── */
    initProjectsSlider();

    /* ── PROJECT TABS (Calculator demo) ── */
    initProjectTabs();
});


/* ══════════════════════════════════════════
   PROJECT TABS (for demo slides)
══════════════════════════════════════════ */
function initProjectTabs() {
    document.querySelectorAll('.proj-slide--demo').forEach(slide => {
        const tabs = slide.querySelectorAll('.proj-tab');
        const contents = slide.querySelectorAll('.proj-tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.stopPropagation(); // prevent triggering slider navigation

                const target = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));

                tab.classList.add('active');
                const targetContent = slide.querySelector(`[data-content="${target}"]`);
                if (targetContent) targetContent.classList.add('active');
            });
        });
    });
}


/* ══════════════════════════════════════════
   SKILLS CAROUSEL
══════════════════════════════════════════ */
function initSkillsCarousel() {
    const track    = document.getElementById('skillsTrack');
    const viewport = document.getElementById('skillsViewport');
    const prevBtn  = document.getElementById('skillsPrev');
    const nextBtn  = document.getElementById('skillsNext');
    const dotsWrap = document.getElementById('skillsDots');

    if (!track) return;

    const cards       = Array.from(track.querySelectorAll('.skill-card'));
    const CARD_W      = 186; // card width (170) + gap (16)
    let currentIndex  = 0;

    function visibleCount() {
        const w = viewport ? viewport.offsetWidth : window.innerWidth;
        if (w < 500) return 1;
        if (w < 760) return 2;
        if (w < 1000) return 3;
        return 4;
    }

    const total = cards.length;
    const maxIndex = () => Math.max(0, total - visibleCount());

    function buildDots() {
        dotsWrap.innerHTML = '';
        const pages = Math.ceil(total / visibleCount());
        for (let i = 0; i < pages; i++) {
            const btn = document.createElement('button');
            btn.className = 'skills-dot' + (i === 0 ? ' active' : '');
            btn.addEventListener('click', () => goTo(i * visibleCount()));
            dotsWrap.appendChild(btn);
        }
    }

    function updateDots() {
        const dots  = dotsWrap.querySelectorAll('.skills-dot');
        const page  = Math.floor(currentIndex / visibleCount());
        dots.forEach((d, i) => d.classList.toggle('active', i === page));
    }

    function goTo(idx) {
        currentIndex = Math.max(0, Math.min(idx, maxIndex()));
        const offset = currentIndex * CARD_W;
        track.style.transform = `translateX(-${offset}px)`;
        cards.forEach((c, i) => c.classList.toggle('active', i === currentIndex));
        updateDots();
    }

    prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

    buildDots();
    goTo(0);

    let startX = 0, isDragging = false;
    track.addEventListener('pointerdown', e => { startX = e.clientX; isDragging = true; });
    track.addEventListener('pointerup', e => {
        if (!isDragging) return;
        isDragging = false;
        const diff = startX - e.clientX;
        if (Math.abs(diff) > 40) goTo(currentIndex + (diff > 0 ? 1 : -1));
    });
    track.addEventListener('pointercancel', () => { isDragging = false; });

    window.addEventListener('resize', () => { buildDots(); goTo(Math.min(currentIndex, maxIndex())); });
}


/* ══════════════════════════════════════════
   PROJECTS 3D SLIDER
══════════════════════════════════════════ */
function initProjectsSlider() {
    const stage    = document.getElementById('projStage');
    const prevBtn  = document.getElementById('projPrev');
    const nextBtn  = document.getElementById('projNext');
    const dotsWrap = document.getElementById('projDots');

    if (!stage) return;

    const slides = Array.from(stage.querySelectorAll('.proj-slide'));
    let current  = 0;
    const total  = slides.length;

    slides.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'proj-dot' + (i === 0 ? ' active' : '');
        btn.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(btn);
    });

    function updateDots() {
        dotsWrap.querySelectorAll('.proj-dot').forEach((d, i) => {
            d.classList.toggle('active', i === current);
        });
    }

    function getState(slideIdx) {
        const diff = slideIdx - current;
        if (diff === 0) return 'center';
        if (diff === -1 || (current === 0 && slideIdx === total - 1)) return 'left';
        if (diff === 1 || (current === total - 1 && slideIdx === 0)) return 'right';
        return 'hidden';
    }

    function goTo(idx) {
        current = (idx + total) % total;
        slides.forEach((slide, i) => {
            slide.setAttribute('data-state', getState(i));
        });
        updateDots();
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    let touchStartX = 0;
    stage.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
    });

    slides.forEach((slide) => {
        slide.addEventListener('click', (e) => {
            // Don't navigate if clicking on a tab or button inside
            if (e.target.closest('.proj-tab') || e.target.closest('.proj-btn-demo') || e.target.closest('.proj-btn-code')) return;

            const state = slide.getAttribute('data-state');
            if (state === 'left') goTo(current - 1);
            else if (state === 'right') goTo(current + 1);
        });
    });

    goTo(0);

    let autoTimer = setInterval(() => goTo(current + 1), 5000);
    [prevBtn, nextBtn].forEach(btn => {
        btn.addEventListener('click', () => {
            clearInterval(autoTimer);
            autoTimer = setInterval(() => goTo(current + 1), 5000);
        });
    });
}


/* ── GALLERY LIGHTBOX ── */
const galleryImages = ["foto3.jpeg", "foto4.jpeg", "foto5.jpeg", "foto6.jpeg", "foto7.jpeg", "foto8.jpeg"];
let currentLightboxIndex = 0;

function openLightbox(index) {
    currentLightboxIndex = index;
    const overlay = document.getElementById("lightboxOverlay");
    document.getElementById("lightboxImg").src = galleryImages[index];
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
}
function closeLightbox() {
    document.getElementById("lightboxOverlay").classList.remove("open");
    document.body.style.overflow = "";
}
function closeLightboxOnBg(e) {
    if (e.target === document.getElementById("lightboxOverlay")) closeLightbox();
}
function lightboxNav(dir) {
    currentLightboxIndex = (currentLightboxIndex + dir + galleryImages.length) % galleryImages.length;
    document.getElementById("lightboxImg").src = galleryImages[currentLightboxIndex];
}
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") lightboxNav(1);
    if (e.key === "ArrowLeft")  lightboxNav(-1);
});

/* ── COMMENTS (PESAN & SARAN) ── */
const PS_API = 'comments.php';
let psCurrentPage = 1;
const psLiked = new Set(JSON.parse(localStorage.getItem('ps_liked') || '[]'));

function psAvatarColor(seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    return Math.abs(hash) % 6;
}
function psInitial(name) { return name.trim().charAt(0).toUpperCase(); }

async function psLoad(page = 1) {
    psCurrentPage = page;
    const list = document.getElementById('psList');
    list.innerHTML = '';
    list.appendChild(psLoadingEl());
    try {
        const res  = await fetch(`${PS_API}?action=get&page=${page}`);
        const data = await res.json();
        list.innerHTML = '';
        if (!data.comments || data.comments.length === 0) {
            list.innerHTML = `<div class="ps-empty"><p>No comments yet. Be the first! ✦</p></div>`;
            psRenderPagination(data); return;
        }
        data.comments.forEach((c, i) => list.appendChild(psBuildCard(c, i)));
        psRenderPagination(data);
    } catch (err) {
        list.innerHTML = `<div class="ps-empty"><p>Could not load comments. Check your server connection.</p></div>`;
    }
}

function psBuildCard(c, idx) {
    const colorCls = `ps-av-${psAvatarColor(c.avatar_seed || c.name)}`;
    const initial  = psInitial(c.name);
    const isLiked  = psLiked.has(String(c.id));
    const card = document.createElement('div');
    card.className = 'ps-comment-card';
    card.style.animationDelay = `${idx * 0.07}s`;
    card.dataset.id = c.id;
    card.innerHTML = `
        <div class="ps-avatar ${colorCls}">${initial}</div>
        <div class="ps-body">
            <div class="ps-meta">
                <span class="ps-author">${psEscape(c.name)}</span>
                <span class="ps-date">${c.date || ''}</span>
            </div>
            <p class="ps-text">${psEscape(c.message)}</p>
            <button class="ps-like-btn ${isLiked ? 'liked' : ''}" onclick="psLikeComment(${c.id}, this)" aria-label="Like">
                <span class="ps-heart">${isLiked ? '♥' : '♡'}</span>
                <span class="ps-like-count">${c.likes || 0}</span>
            </button>
        </div>`;
    return card;
}

function psLoadingEl() {
    const el = document.createElement('div');
    el.className = 'ps-loading'; el.id = 'psLoading';
    el.innerHTML = `<span class="ps-dot"></span><span class="ps-dot"></span><span class="ps-dot"></span>`;
    return el;
}

function psRenderPagination(data) {
    const pg = document.getElementById('psPagination');
    if (!pg) return;
    pg.innerHTML = '';
    if (data.total_pages <= 1) return;
    for (let i = 1; i <= data.total_pages; i++) {
        const btn = document.createElement('button');
        btn.className = `ps-page-btn ${i === data.current_page ? 'active' : ''}`;
        btn.textContent = i;
        btn.onclick = () => { psLoad(i); document.getElementById('comments').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        pg.appendChild(btn);
    }
}

async function submitPesan() {
    const nameEl   = document.getElementById('psName');
    const emailEl  = document.getElementById('psEmail');
    const msgEl    = document.getElementById('psMessage');
    const feedback = document.getElementById('ps-feedback');
    const sendBtn  = document.getElementById('psSendBtn');
    const name = nameEl.value.trim(), email = emailEl.value.trim(), message = msgEl.value.trim();

    if (!name) { psShowFeedback(feedback, '⚠ Name cannot be empty.', 'error'); nameEl.focus(); return; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { psShowFeedback(feedback, '⚠ Email is not valid.', 'error'); emailEl.focus(); return; }
    if (!message) { psShowFeedback(feedback, '⚠ Message cannot be empty.', 'error'); msgEl.focus(); return; }

    sendBtn.disabled = true; sendBtn.textContent = 'Sending…'; feedback.textContent = '';
    try {
        const res  = await fetch(`${PS_API}?action=post`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, message }) });
        const data = await res.json();
        if (data.success) {
            psShowFeedback(feedback, `✦ Thank you, ${name}! Your message has been sent.`, 'success');
            nameEl.value = ''; emailEl.value = ''; msgEl.value = '';
            document.getElementById('psCharLeft').textContent = '1000';
            psLoad(1);
        } else { psShowFeedback(feedback, `⚠ ${data.message}`, 'error'); }
    } catch (err) { psShowFeedback(feedback, '⚠ Could not send. Check your server connection.', 'error'); }
    finally { sendBtn.disabled = false; sendBtn.textContent = 'Send your message ✦'; }
}

async function psLikeComment(id, btn) {
    const idStr = String(id);
    if (psLiked.has(idStr)) return;
    btn.disabled = true;
    try {
        const res  = await fetch(`${PS_API}?action=like`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        const data = await res.json();
        if (data.success) {
            psLiked.add(idStr); localStorage.setItem('ps_liked', JSON.stringify([...psLiked]));
            btn.classList.add('liked');
            btn.querySelector('.ps-heart').textContent = '♥';
            btn.querySelector('.ps-like-count').textContent = data.likes;
        }
    } catch (err) { console.error('[PesanSaran] LIKE:', err); }
    finally { btn.disabled = false; }
}

function psShowFeedback(el, msg, type) {
    el.textContent = msg; el.style.color = type === 'error' ? '#c05050' : 'var(--taupe)';
    setTimeout(() => { el.textContent = ''; }, 5000);
}
function psEscape(str) {
    const m = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;' };
    return String(str).replace(/[&<>"']/g, c => m[c]);
}