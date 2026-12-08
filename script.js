/**
 * Royal Muslim Wedding Invitation — Interactive Script
 * Features: 3D Video Envelope Reveal, Vocal Nasheed Audio,
 * Scratch-to-reveal Date, Countdown Timer, Gold Dust Particles & Smooth Scroll.
 */

document.addEventListener('DOMContentLoaded', () => {

    // Ensure page strictly loads and remains at top (0,0) during opening animation
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    document.body.classList.add('opening-active');

    // =========================================================================
    // 1. Ultra-Smooth Lenis Scroll Configuration (Initialized stopped during opening)
    // =========================================================================
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 0.9,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            smoothTouch: false, // native momentum on mobile for 120Hz buttery smoothness
            wheelMultiplier: 0.95,
            touchMultiplier: 1.5,
        });

        // Stop Lenis while envelope animation plays so user cannot scroll away
        lenis.stop();

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    // =========================================================================
    // 2. Audio / Nasheed Player Logic
    // =========================================================================
    const bgMusic = document.getElementById('bg-music');
    const musicBtn = document.getElementById('floating-music-btn');
    const musicContainer = document.getElementById('floating-music-container') || document.querySelector('.floating-music-btn-container');
    const tapPrompt = document.getElementById('tap-to-open-prompt');
    const tapBtn = document.getElementById('tap-to-open-btn');
    let isMusicPlaying = false;
    let userManuallyMuted = false;

    function updateMusicUI(playing) {
        if (!musicBtn) return;
        const tooltip = musicBtn.querySelector('.music-tooltip');
        if (playing) {
            musicBtn.classList.add('playing');
            musicBtn.classList.remove('muted');
            musicBtn.setAttribute('title', 'Click to Mute Sound');
            musicBtn.setAttribute('aria-label', 'Mute Sound');
            if (tooltip) tooltip.textContent = 'Mute';
            if (tapPrompt) {
                tapPrompt.classList.add('hidden');
            }
            if (musicContainer) {
                musicContainer.classList.add('visible');
            }
        } else {
            musicBtn.classList.remove('playing');
            musicBtn.classList.add('muted');
            musicBtn.setAttribute('title', 'Click to Play Sound');
            musicBtn.setAttribute('aria-label', 'Play Sound');
            if (tooltip) tooltip.textContent = 'Unmute';
        }
    }

    function playNasheed(fromBeginning = false) {
        if (!bgMusic || userManuallyMuted) return Promise.reject(new Error("Muted or no audio"));
        if (fromBeginning) {
            try {
                bgMusic.currentTime = 0;
            } catch (e) {}
        }
        bgMusic.volume = 0.55;
        const promise = bgMusic.play();
        if (promise !== undefined) {
            return promise.then(() => {
                isMusicPlaying = true;
                updateMusicUI(true);
                return true;
            }).catch((err) => {
                isMusicPlaying = false;
                updateMusicUI(false);
                throw err;
            });
        }
        return Promise.resolve(true);
    }

    function pauseNasheed() {
        if (!bgMusic) return;
        bgMusic.pause();
        isMusicPlaying = false;
        updateMusicUI(false);
    }

    if (musicBtn && bgMusic) {
        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isMusicPlaying) {
                userManuallyMuted = true;
                pauseNasheed();
            } else {
                userManuallyMuted = false;
                playNasheed(false);
            }
        });
    }

    // =========================================================================
    // 3. Cinematic 6-Scene Physical Envelope Opening Choreography (0s -> 7.8s)
    // =========================================================================
    const envelopeScreen = document.getElementById('envelope-screen');
    const invitationContent = document.getElementById('invitation-content');
    const replayEnvelopeBtn = document.getElementById('replay-envelope-btn');
    let isEnvelopeOpening = false;
    let openingFinished = false;
    let openingTimers = [];

    function clearOpeningTimers() {
        openingTimers.forEach(id => clearTimeout(id));
        openingTimers = [];
    }

    function finishOpening() {
        if (openingFinished) return;
        openingFinished = true;
        clearOpeningTimers();
        if (!envelopeScreen) return;
        envelopeScreen.classList.add('opened');

        if (musicContainer) {
            musicContainer.classList.add('visible');
        }

        // Guarantee view is strictly at the top of the card
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;

        if (invitationContent) {
            invitationContent.classList.add('visible');
        }

        setTimeout(() => {
            envelopeScreen.style.display = 'none';
            document.body.classList.remove('opening-active');
            window.scrollTo(0, 0);
            if (!isMusicPlaying && !userManuallyMuted) {
                playNasheed(false).catch(() => {});
            }
            if (lenis) {
                lenis.resize();
                lenis.start();
                lenis.scrollTo(0, { immediate: true });
            }
        }, 850);
    }

    function resetEnvelopeScenes() {
        if (!envelopeScreen) return;
        envelopeScreen.classList.remove(
            'opened',
            'scene-1',
            'scene-2',
            'scene-2-split',
            'scene-3',
            'scene-4',
            'scene-4-settled',
            'scene-5',
            'scene-6'
        );
        void envelopeScreen.offsetWidth;
        envelopeScreen.classList.add('scene-1');
    }

    function runSixSceneTimeline() {
        if (isEnvelopeOpening || openingFinished || !envelopeScreen) return;
        isEnvelopeOpening = true;
        clearOpeningTimers();

        // SCENE 1 (0.0s - 1.0s): Closed envelope scales 96% -> 100% & sheen sweeps
        resetEnvelopeScenes();

        // SCENE 2 (1.0s - 1.8s): Tiny crack develops -> seal splits in two & falls away
        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-2');
        }, 1000));

        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-2-split');
        }, 1280));

        // SCENE 3 (1.8s - 2.8s): Top flap hinges open upward; card remains hidden inside
        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-3');
        }, 1850));

        // SCENE 4 (2.8s - 4.5s): Card emerges from pocket & rises smoothly; lower edge clipped until clear
        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-4');
        }, 2850));

        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-4-settled');
        }, 4150));

        // SCENE 5 (4.5s - 6.0s): Staggered reveal of card ornaments, Bismillah, names, date & venue
        openingTimers.push(setTimeout(() => {
            if (!openingFinished) {
                if (tapPrompt) tapPrompt.classList.add('hidden');
                envelopeScreen.classList.add('scene-5');
            }
        }, 4550));

        // SCENE 6 (6.0s+): Edge sheen, floating dust motes & gentle cinematic push-in -> full site
        openingTimers.push(setTimeout(() => {
            if (!openingFinished) envelopeScreen.classList.add('scene-6');
        }, 6050));

        openingTimers.push(setTimeout(() => {
            if (!openingFinished) finishOpening();
        }, 7850));
    }

    function unlockAudioOnGesture() {
        if (userManuallyMuted || isMusicPlaying || !bgMusic) return;
        bgMusic.volume = 0.55;
        const aPromise = bgMusic.play();
        if (aPromise !== undefined) {
            aPromise.then(() => {
                isMusicPlaying = true;
                updateMusicUI(true);
                if (tapPrompt) tapPrompt.classList.add('hidden');
            }).catch(() => {});
        }
    }

    // Start the 6-scene physical envelope sequence immediately on load
    runSixSceneTimeline();

    // Try autoplaying music seamlessly; if blocked on mobile, show subtle sound cue
    if (bgMusic && !userManuallyMuted) {
        bgMusic.volume = 0.55;
        const testAudio = bgMusic.play();
        if (testAudio !== undefined) {
            testAudio.then(() => {
                isMusicPlaying = true;
                updateMusicUI(true);
                if (tapPrompt) tapPrompt.classList.add('hidden');
            }).catch(() => {
                isMusicPlaying = false;
                updateMusicUI(false);
                if (tapPrompt) tapPrompt.classList.remove('hidden');
            });
        }
    }

    // Tap / Click anywhere unlocks audio without skipping any scene
    if (tapBtn) {
        tapBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userManuallyMuted = false;
            unlockAudioOnGesture();
        });
        tapBtn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            userManuallyMuted = false;
            unlockAudioOnGesture();
        }, { passive: true });
    }

    if (envelopeScreen) {
        envelopeScreen.addEventListener('click', () => {
            userManuallyMuted = false;
            unlockAudioOnGesture();
        });
        envelopeScreen.addEventListener('touchend', () => {
            userManuallyMuted = false;
            unlockAudioOnGesture();
        }, { passive: true });
        envelopeScreen.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                userManuallyMuted = false;
                unlockAudioOnGesture();
            }
        });
    }

    // Global first interaction unlocks sound if still paused
    const onFirstUserInteraction = (e) => {
        if (userManuallyMuted) return;
        if (e && e.target && e.target.closest('#floating-music-btn')) return;
        unlockAudioOnGesture();
        ['click', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
            window.removeEventListener(evt, onFirstUserInteraction, { capture: true });
        });
    };
    ['click', 'touchstart', 'pointerdown', 'keydown'].forEach(evt => {
        window.addEventListener(evt, onFirstUserInteraction, { capture: true, passive: true });
    });

    // Replay Envelope — Replays full 6-scene opening from Scene 1 and restarts Nasheed
    if (replayEnvelopeBtn) {
        replayEnvelopeBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'instant' });
            document.body.classList.add('opening-active');
            clearOpeningTimers();
            isEnvelopeOpening = false;
            openingFinished = false;
            userManuallyMuted = false;
            if (bgMusic) {
                try {
                    bgMusic.currentTime = 0;
                } catch (e) {}
                isMusicPlaying = false;
                unlockAudioOnGesture();
            }
            if (envelopeScreen) {
                envelopeScreen.style.display = 'flex';
            }
            if (tapPrompt && !isMusicPlaying) {
                tapPrompt.classList.remove('hidden');
            }
            runSixSceneTimeline();
        });
    }

    // =========================================================================
    // 4. Countdown Timer Logic (December 20, 2026 at 5:00 PM)
    // =========================================================================
    const targetDate = new Date("December 20, 2026 17:00:00").getTime();
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference < 0) {
            if (daysEl) daysEl.innerText = "00";
            if (hoursEl) hoursEl.innerText = "00";
            if (minutesEl) minutesEl.innerText = "00";
            if (secondsEl) secondsEl.innerText = "00";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
        if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.innerText = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.innerText = String(seconds).padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

    // =========================================================================
    // 5. Intersection Observer for Scroll Animations
    // =========================================================================
    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.fade-in-on-scroll').forEach(el => scrollObserver.observe(el));

    // =========================================================================
    // 6. Interactive Scratch-to-Reveal Card
    // =========================================================================
    const scratchCanvas = document.getElementById('scratch-canvas');
    const autoRevealBtn = document.getElementById('auto-reveal-btn');

    if (scratchCanvas) {
        const ctx = scratchCanvas.getContext('2d');
        const wrapper = scratchCanvas.parentElement;
        let isDrawing = false;
        let isRevealed = false;

        function resizeCanvas() {
            scratchCanvas.width = wrapper.offsetWidth;
            scratchCanvas.height = wrapper.offsetHeight;
            drawScratchCover();
        }

        function drawScratchCover() {
            const w = scratchCanvas.width;
            const h = scratchCanvas.height;

            // Deep Burgundy & Champagne Gold Foil Gradient
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#641E32');
            grad.addColorStop(0.45, '#7B263D');
            grad.addColorStop(1, '#3D1423');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Soft champagne gold shimmer pattern overlay
            ctx.fillStyle = 'rgba(234, 216, 213, 0.25)';
            for (let i = 0; i < 40; i++) {
                ctx.beginPath();
                ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2, 0, Math.PI * 2);
                ctx.fill();
            }

            // Elegant instruction text on scratch surface
            ctx.fillStyle = '#FBF6EF';
            ctx.font = '600 13px "Montserrat", sans-serif';
            ctx.textAlign = 'center';
            ctx.letterSpacing = '2px';
            ctx.fillText('✦ SCRATCH TO REVEAL DATE ✦', w / 2, h / 2 - 8);

            ctx.fillStyle = '#EAD8D5';
            ctx.font = '500 11px "Montserrat", sans-serif';
            ctx.fillText('Touch & drag across the burgundy foil', w / 2, h / 2 + 16);
        }

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        function scratch(x, y) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 28, 0, Math.PI * 2);
            ctx.fill();
            checkScratchPercent();
        }

        function checkScratchPercent() {
            if (isRevealed) return;
            const pixels = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
            let clearCount = 0;
            const total = pixels.length / 4;
            for (let i = 3; i < pixels.length; i += 16) {
                if (pixels[i] === 0) clearCount += 4;
            }
            if (clearCount / total > 0.4) {
                revealCompletely();
            }
        }

        function revealCompletely() {
            isRevealed = true;
            scratchCanvas.style.opacity = '0';
            setTimeout(() => {
                scratchCanvas.style.display = 'none';
            }, 600);
        }

        function getPos(e) {
            const rect = scratchCanvas.getBoundingClientRect();
            if (e.touches && e.touches[0]) {
                return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
            }
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }

        scratchCanvas.addEventListener('mousedown', (e) => { isDrawing = true; const p = getPos(e); scratch(p.x, p.y); });
        scratchCanvas.addEventListener('mousemove', (e) => { if (isDrawing) { const p = getPos(e); scratch(p.x, p.y); } });
        window.addEventListener('mouseup', () => { isDrawing = false; });

        scratchCanvas.addEventListener('touchstart', (e) => { isDrawing = true; const p = getPos(e); scratch(p.x, p.y); }, { passive: true });
        scratchCanvas.addEventListener('touchmove', (e) => { if (isDrawing) { const p = getPos(e); scratch(p.x, p.y); } }, { passive: true });
        window.addEventListener('touchend', () => { isDrawing = false; });

        if (autoRevealBtn) {
            autoRevealBtn.addEventListener('click', revealCompletely);
        }
    }

    // =========================================================================
    // 7. Golden Sparkle & Ambient Dust Particles
    // =========================================================================
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        const particles = [];
        const count = Math.min(22, Math.floor(window.innerWidth / 45));

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 2 + 0.8,
                dy: -(Math.random() * 0.45 + 0.15),
                dx: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.5 + 0.2,
                color: Math.random() > 0.35 ? '#C6A15B' : '#EAD8D5'
            });
        }

        function renderParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.y += p.dy;
                p.x += p.dx;
                if (p.y < -10) p.y = canvas.height + 10;
                if (p.x < -10) p.x = canvas.width + 10;
                if (p.x > canvas.width + 10) p.x = -10;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.opacity;
                ctx.fill();
            });
            requestAnimationFrame(renderParticles);
        }
        renderParticles();
    }

    // =========================================================================
    // 8. Share Invitation
    // =========================================================================
    const shareBtn = document.getElementById('share-invite-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const shareData = {
                title: 'Save the Date | Arshad & Fiza K',
                text: 'With the blessings of Almighty Allah & our families, Nashhal K & Rajeena K.K (Hassan’s Tharivilapadam, Naduvattam, Beypore, Kozhikode, Kerala 673015) cordially invite you to celebrate the Nikah ceremony of Arshad & Fiza K on Sunday, December 20, 2026 from 5:00 PM to 9:00 PM at M R Greens Convention. Kindly grace this occasion with your presence and duas.',
                url: window.location.href
            };

            if (navigator.share) {
                try {
                    await navigator.share(shareData);
                } catch (err) {}
            } else {
                navigator.clipboard.writeText(window.location.href);
                const originalText = shareBtn.querySelector('span').textContent;
                shareBtn.querySelector('span').textContent = 'Link Copied!';
                setTimeout(() => {
                    shareBtn.querySelector('span').textContent = originalText;
                }, 2500);
            }
        });
    }

});
