/**
 * Cosmos Portfolio - Core JS Engine
 * Step 1: Cosmic Starfield Canvas & Splash Transition
 */

document.addEventListener('DOMContentLoaded', () => {
    // Subsystem Configurations & Controls
    const splashAudio = document.getElementById('splash-audio');
    const splashSfx = document.getElementById('splash-sfx');
    const splashFullscreen = document.getElementById('splash-fullscreen');
    
    const globalAudio = document.getElementById('global-audio');
    const globalSfx = document.getElementById('global-sfx');
    const globalFullscreen = document.getElementById('global-fullscreen');
    
    const settingsToggleBtn = document.getElementById('settings-toggle-btn');
    const settingsDropdown = document.getElementById('settings-dropdown');

    let aboutIntroTimeoutId;

    let settings = {
        audio: true,
        sfx: true,
        fullscreen: false
    };

    // Keep checkboxes in sync
    function syncSettingsUI() {
        if (splashAudio) splashAudio.checked = settings.audio;
        if (globalAudio) globalAudio.checked = settings.audio;
        
        if (splashSfx) splashSfx.checked = settings.sfx;
        if (globalSfx) globalSfx.checked = settings.sfx;
        
        if (splashFullscreen) splashFullscreen.checked = settings.fullscreen;
        if (globalFullscreen) globalFullscreen.checked = settings.fullscreen;
    }

    // Initialize UI
    syncSettingsUI();

    // Watch for changes in splash panel
    if (splashAudio) {
        splashAudio.addEventListener('change', (e) => {
            settings.audio = e.target.checked;
            syncSettingsUI();
        });
    }
    if (splashSfx) {
        splashSfx.addEventListener('change', (e) => {
            settings.sfx = e.target.checked;
            syncSettingsUI();
        });
    }
    if (splashFullscreen) {
        splashFullscreen.addEventListener('change', (e) => {
            settings.fullscreen = e.target.checked;
            syncSettingsUI();
        });
    }

    // Watch for changes in global panel
    if (globalAudio) {
        globalAudio.addEventListener('change', (e) => {
            settings.audio = e.target.checked;
            syncSettingsUI();
            if (settings.audio) {
                startAmbientHum();
            } else {
                stopAmbientHum();
            }
        });
    }
    if (globalSfx) {
        globalSfx.addEventListener('change', (e) => {
            settings.sfx = e.target.checked;
            syncSettingsUI();
        });
    }
    if (globalFullscreen) {
        globalFullscreen.addEventListener('change', (e) => {
            settings.fullscreen = e.target.checked;
            syncSettingsUI();
            toggleFullscreen(settings.fullscreen);
        });
    }

    // Fullscreen execution helper
    function toggleFullscreen(enter) {
        if (enter) {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.warn(`Error attempting to enable fullscreen: ${err.message}`);
                    settings.fullscreen = false;
                    syncSettingsUI();
                });
            }
        } else {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(err => {
                    console.warn(`Error exiting fullscreen: ${err.message}`);
                });
            }
        }
    }

    // Monitor fullscreen changes from escape key
    document.addEventListener('fullscreenchange', () => {
        settings.fullscreen = !!document.fullscreenElement;
        syncSettingsUI();
    });

    // Toggle global settings dropdown panel visibility
    if (settingsToggleBtn) {
        settingsToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsToggleBtn.classList.toggle('active');
            if (settingsDropdown) settingsDropdown.classList.toggle('hidden');
        });
    }

    // Close settings panel when clicking outside
    document.addEventListener('click', (e) => {
        if (settingsDropdown && !settingsDropdown.classList.contains('hidden') && 
            !settingsDropdown.contains(e.target) && 
            e.target !== settingsToggleBtn) {
            settingsDropdown.classList.add('hidden');
            if (settingsToggleBtn) settingsToggleBtn.classList.remove('active');
        }
    });

    // ==========================================================================
    // Telemetry Sound Assets (Audio Elements)
    // ==========================================================================
    const themeSong = new Audio('sounds/theme3.mp3');
    themeSong.loop = true;
    themeSong.volume = 0.45;

    const homeRevealSound = new Audio('sounds/home_reveal1.mp3');
    homeRevealSound.volume = 0.6;

    const gameHoverSound = new Audio('sounds/hover6.mp3');
    gameHoverSound.volume = 0.5;

    // hover2.mp3 acts as hover1 when clicked or hovered
    const generalHoverSound = new Audio('sounds/hover2.mp3');
    generalHoverSound.volume = 0.45;

    let audioCtx = null;
    function initAudio() {
        if (audioCtx) return;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
    }

    function startAmbientHum() {
        if (!settings.audio) return;
        themeSong.play().catch(err => {
            console.warn("Theme song autoplay blocked:", err);
        });
    }

    function stopAmbientHum() {
        themeSong.pause();
    }

    function playHomeRevealSound() {
        if (!settings.sfx) return;
        homeRevealSound.currentTime = 0;
        homeRevealSound.play().catch(err => console.warn("Reveal sound failed:", err));
    }

    function playGameHoverSound() {
        if (!settings.sfx) return;
        const sfx = gameHoverSound.cloneNode();
        sfx.volume = gameHoverSound.volume;
        sfx.play().catch(err => console.warn(err));
    }

    // Play hover1 / general hover click
    function playGeneralHoverSound() {
        if (!settings.sfx) return;
        const sfx = generalHoverSound.cloneNode();
        sfx.volume = generalHoverSound.volume;
        sfx.play().catch(err => console.warn(err));
    }

    // Dynamic synthesizers for gameplay interactions
    function playWarpSweep() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 1.2);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
    }

    function playLaserSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.16);
    }

    function playExplosionSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 0.4;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, audioCtx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.4);
        filter.Q.setValueAtTime(2.0, audioCtx.currentTime);
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        noiseNode.start();
        noiseNode.stop(audioCtx.currentTime + 0.4);
    }

    function playFocusSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(900, audioCtx.currentTime + 0.12);
        gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.13);
    }

    function playAlarmSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(660, audioCtx.currentTime + 0.1);
        osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.23);
    }

    function playGameOverSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(330, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(55, audioCtx.currentTime + 0.8);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
    }

    function playRocketThrustSound() {
        if (!settings.sfx) return;
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        const duration = 2.5;
        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;
        
        const lowpassFilter = audioCtx.createBiquadFilter();
        lowpassFilter.type = 'lowpass';
        lowpassFilter.frequency.setValueAtTime(600, audioCtx.currentTime);
        lowpassFilter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + duration);
        
        const bandpassFilter = audioCtx.createBiquadFilter();
        bandpassFilter.type = 'bandpass';
        bandpassFilter.frequency.setValueAtTime(250, audioCtx.currentTime);
        bandpassFilter.Q.setValueAtTime(1.5, audioCtx.currentTime);
        
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.28, audioCtx.currentTime + 1.2);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        noiseNode.connect(lowpassFilter);
        lowpassFilter.connect(bandpassFilter);
        bandpassFilter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        noiseNode.start();
        noiseNode.stop(audioCtx.currentTime + duration);
    }

    // Select elements
    const canvas = document.getElementById('milkyway-canvas');
    const ctx = canvas.getContext('2d');
    const splashScreen = document.getElementById('splash-screen');
    const enterBtn = document.getElementById('enter-btn');
    const portfolioContent = document.getElementById('portfolio-content');

    // Canvas Size Setup
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initStars(); // Re-initialize stars to fit new screen bounds
    });

    // Particle Configuration
    let stars = [];
    const numStars = Math.min(Math.round((width * height) / 3000), 500); // Scaled based on resolution
    let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: width / 2 };
    let isWarping = false;
    let warpFactor = 1.0;

    // Track mouse position for parallax
    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
    });

    // Star Class
    class Star {
        constructor(isMilkyWay = false) {
            this.reset(isMilkyWay);
            // Stagger initial progress to prevent synced twinkling
            this.twinklePhase = Math.random() * Math.PI * 2;
        }

        reset(isMilkyWay = false) {
            // General background star or Milky Way band star
            this.isMilkyWay = isMilkyWay;

            if (this.isMilkyWay) {
                // Milky Way band runs diagonally from top-left to bottom-right
                // Choose a random position along the diagonal line
                const progress = Math.random();
                const startX = width * 0.2;
                const endX = width * 0.8;
                const startY = -50;
                const endY = height + 50;

                const lineX = startX + progress * (endX - startX);
                const lineY = startY + progress * (endY - startY);

                // Add random offset from the diagonal line (normal-like distribution)
                const offset = (Math.random() - 0.5) * (Math.random() - 0.5) * (width * 0.35);
                this.x = lineX + offset;
                this.y = lineY + (Math.random() - 0.5) * 50;

                // Milky Way stars are slightly denser and smaller
                this.size = Math.random() * 1.2 + 0.2;
                this.speedX = (Math.random() - 0.5) * 0.05;
                this.speedY = Math.random() * 0.04 + 0.02; // slow downward drift
            } else {
                // Scattered background stars
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.8 + 0.2;
                this.speedX = (Math.random() - 0.5) * 0.04;
                this.speedY = Math.random() * 0.03 + 0.01;
            }

            // Depth index for parallax (0.1 = background, 1 = foreground)
            this.depth = Math.random() * 0.9 + 0.1;

            // Randomize star color palette (white, icy blue, warm yellow, soft purple)
            const colorRoll = Math.random();
            if (colorRoll > 0.85) {
                this.color = `rgba(173, 216, 230, ${Math.random() * 0.6 + 0.4})`; // Icy blue
            } else if (colorRoll > 0.75) {
                this.color = `rgba(255, 235, 180, ${Math.random() * 0.6 + 0.4})`; // Warm yellow
            } else if (colorRoll > 0.65) {
                this.color = `rgba(220, 180, 255, ${Math.random() * 0.6 + 0.4})`; // Purple/nebula
            } else {
                this.color = `rgba(255, 255, 255, ${Math.random() * 0.6 + 0.4})`; // Clean white
            }

            this.twinkleSpeed = Math.random() * 0.015 + 0.005;
            this.maxAlpha = Math.random() * 0.7 + 0.3;
            this.alpha = this.maxAlpha;
        }

        update() {
            // Apply mouse parallax interpolation
            mouse.x += (mouse.targetX - mouse.x) * 0.06;
            mouse.y += (mouse.targetY - mouse.y) * 0.06;

            const parallaxOffsetX = (mouse.x - width / 2) * this.depth * 0.012;
            const parallaxOffsetY = (mouse.y - height / 2) * this.depth * 0.012;

            if (isWarping) {
                // Accelerate stars outwards from center
                const dx = this.x - width / 2;
                const dy = this.y - height / 2;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Store previous position for drawing streaks
                this.prevX = this.x + parallaxOffsetX;
                this.prevY = this.y + parallaxOffsetY;

                // Move outward along vector from center
                const force = (dist * 0.035) * warpFactor;
                this.x += (dx / dist) * Math.max(force, 2);
                this.y += (dy / dist) * Math.max(force, 2);

                // Recycle stars that move off-screen during warp
                if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
                    this.reset(Math.random() > 0.4);
                    // Place new star closer to center to keep warp stream alive
                    const angle = Math.random() * Math.PI * 2;
                    const r = Math.random() * 100;
                    this.x = width / 2 + Math.cos(angle) * r;
                    this.y = height / 2 + Math.sin(angle) * r;
                    this.prevX = this.x;
                    this.prevY = this.y;
                }
            } else {
                // Normal cosmic drift
                this.x += this.speedX;
                this.y += this.speedY;

                // Loop stars back to opposite side if they drift off screen
                if (this.y > height) {
                    this.y = 0;
                    this.x = Math.random() * width;
                }
                if (this.x < 0) this.x = width;
                if (this.x > width) this.x = 0;

                // Twinkle oscillation
                this.twinklePhase += this.twinkleSpeed;
                this.alpha = this.maxAlpha * (0.35 + Math.sin(this.twinklePhase) * 0.65);
            }
        }

        draw() {
            const parallaxOffsetX = (mouse.x - width / 2) * this.depth * 0.012;
            const parallaxOffsetY = (mouse.y - height / 2) * this.depth * 0.012;

            const drawX = this.x + parallaxOffsetX;
            const drawY = this.y + parallaxOffsetY;

            if (isWarping && this.prevX) {
                // Draw star speed streaks during warp
                ctx.beginPath();
                ctx.strokeStyle = this.color.replace(/[\d\.]+\)$/g, `${this.alpha * 1.5})`);
                ctx.lineWidth = this.size * 1.2;
                ctx.moveTo(this.prevX, this.prevY);
                ctx.lineTo(drawX, drawY);
                ctx.stroke();
            } else {
                // Draw normal star circular glow
                ctx.beginPath();
                ctx.arc(drawX, drawY, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color.replace(/[\d\.]+\)$/g, `${this.alpha})`);
                ctx.shadowBlur = this.size > 1.2 ? 6 : 0;
                ctx.shadowColor = varColor('--accent');
                ctx.fill();
                ctx.shadowBlur = 0; // reset shadow
            }
        }
    }

    // Helper to get raw colors of CSS variables
    function varColor(varName) {
        return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    }

    // Initialize Star Population
    function initStars() {
        stars = [];
        // Fill canvas: 50% Milky Way band density, 50% scattered space
        for (let i = 0; i < numStars; i++) {
            stars.push(new Star(i < numStars * 0.55));
        }
    }

    // Soft nebula background glow renders behind stars
    function drawNebulae() {
        // Tilted linear gradient to represent the glowing dust gas core of Milky Way
        const nebGrad = ctx.createLinearGradient(width * 0.1, 0, width * 0.9, height);
        nebGrad.addColorStop(0, 'rgba(3, 2, 10, 0)');
        nebGrad.addColorStop(0.35, 'rgba(10, 18, 55, 0.2)');
        nebGrad.addColorStop(0.5, 'rgba(25, 10, 50, 0.28)'); // deep purple core
        nebGrad.addColorStop(0.65, 'rgba(12, 28, 60, 0.18)');
        nebGrad.addColorStop(1, 'rgba(3, 2, 10, 0)');

        ctx.fillStyle = nebGrad;
        ctx.fillRect(0, 0, width, height);

        // Add 2 glowing radial blobs for dynamic lighting spots
        const blob1 = ctx.createRadialGradient(width * 0.4, height * 0.35, 10, width * 0.4, height * 0.35, Math.max(width, height) * 0.45);
        blob1.addColorStop(0, 'rgba(0, 240, 255, 0.035)');
        blob1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = blob1;
        ctx.fillRect(0, 0, width, height);
    }

    // Starfield Animation Loop
    function animate() {
        ctx.fillStyle = 'rgba(2, 2, 8, 0.25)'; // slight trail effect
        ctx.fillRect(0, 0, width, height);

        drawNebulae();

        if (isWarping) {
            warpFactor += 0.08; // progressively accelerate warp lines
        } else {
            warpFactor = 1.0;
        }

        stars.forEach(star => {
            star.update();
            star.draw();
        });

        requestAnimationFrame(animate);
    }

    // Initialize
    initStars();
    animate();

    // ==========================================================================
    // Interactive Transitions (Enter / Exit)
    // ==========================================================================
    let entering = false;
    enterBtn.addEventListener('click', () => {
        if (entering) return;
        entering = true;

        // Apply initial configurations selected by user
        toggleFullscreen(settings.fullscreen);
        startAmbientHum();
        playWarpSweep();

        // Step A: Engage Warp Speed Canvas
        isWarping = true;
        splashScreen.classList.add('fade-out');

        // Immediately fade out the splash text and configurations to leave a clean starfield warp view
        const splashContainer = document.querySelector('.splash-container');
        if (splashContainer) {
            splashContainer.classList.add('fade-out-fast');
        }

        // Step B: Insert into Earth Orbit (start fading in Earth at 300ms)
        setTimeout(() => {
            const earthScreen = document.getElementById('earth-screen');
            if (earthScreen) {
                earthScreen.classList.remove('hidden');
                earthScreen.classList.add('active');
            }
        }, 300);

        // Turn off warp speed lines at 800ms
        setTimeout(() => {
            isWarping = false; // Return stars to steady drift behind Earth
        }, 800);

        // Step C: Trigger slide transition to portfolio after 2.0s total
        setTimeout(() => {
            const earthScreen = document.getElementById('earth-screen');

            // Push Earth screen downwards (100%)
            earthScreen.classList.add('push-up');

            // Slide main portfolio downwards into place (0%)
            portfolioContent.classList.remove('hidden');
            portfolioContent.classList.add('slide-up');
            playHomeRevealSound();

            // Reveal the global settings floating panel gear button
            const settingsPanel = document.getElementById('global-settings-panel');
            if (settingsPanel) {
                settingsPanel.classList.add('visible');
            }

            document.body.style.overflow = 'hidden'; // Keep scroll disabled
        }, 2000);
    });

    // ==========================================================================
    // Multi-Step Content Transitions (Hub -> Earth -> Page & Reverse)
    // ==========================================================================
    const navAbout = document.getElementById('nav-about');
    const navSkills = document.getElementById('nav-skills');
    const navProjects = document.getElementById('nav-projects');
    const navContact = document.getElementById('nav-contact');
    const earthScreen = document.getElementById('earth-screen');
    
    let isTransitioning = false; // Guard to prevent spamming clicks

    // Define unique directional transitions for each planet screen (Restricted to horizontal slide left/right)
    const pageTransitions = {
        'about-screen': {
            earthOut: 'slide-left-out',
            pageIn: 'slide-from-right'
        },
        'skills-screen': {
            earthOut: 'slide-right-out',
            pageIn: 'slide-from-left'
        },
        'projects-screen': {
            earthOut: 'slide-left-out',
            pageIn: 'slide-from-right'
        },
        'contact-screen': {
            earthOut: 'slide-right-out',
            pageIn: 'slide-from-left'
        }
    };

    function transitionToPage(pageId) {
        if (isTransitioning) return;
        isTransitioning = true;

        const targetPage = document.getElementById(pageId);
        if (!targetPage) {
            isTransitioning = false;
            return;
        }

        // Apply theme color of target page dynamically
        const pageThemeColors = {
            'about-screen': { color: '#ffb800', rgb: '255, 184, 0' },
            'skills-screen': { color: '#bd00ff', rgb: '189, 0, 255' },
            'projects-screen': { color: '#00f0ff', rgb: '0, 240, 255' },
            'contact-screen': { color: '#ffb800', rgb: '255, 184, 0' }
        };
        const theme = pageThemeColors[pageId];
        if (theme) {
            targetPage.style.setProperty('--accent', theme.color);
            targetPage.style.setProperty('--accent-rgb', theme.rgb);
            targetPage.style.setProperty('--accent-glow', `rgba(${theme.rgb}, 0.45)`);
            targetPage.style.setProperty('--accent-dim', `rgba(${theme.rgb}, 0.15)`);
        }

        const transition = pageTransitions[pageId] || pageTransitions['about-screen'];

        // --- Step 1: Slide Solar System Hub DOWN & Slide Earth Screen DOWN from top ---
        // Prepare earth-screen to come from the top
        earthScreen.classList.remove(
            'push-up', 'slide-up-to-top', 
            'slide-left-out', 'slide-right-out', 'slide-up-out', 'slide-down-out'
        );
        earthScreen.classList.add('prepare-from-top');
        
        // Force reflow
        void earthScreen.offsetWidth;

        // Start vertical slide transition
        earthScreen.classList.remove('prepare-from-top');
        earthScreen.classList.add('slide-down-from-top');
        portfolioContent.classList.add('exit-down');

        // --- Step 2: Slide Earth Screen & Slide Content Page in unique directions ---
        setTimeout(() => {
            earthScreen.classList.add(transition.earthOut);
            
            // Prepare and reveal target content page
            targetPage.classList.remove('hidden');
            targetPage.classList.add(transition.pageIn);
            // Reset scroll position and add intro class to prevent scrolling during animation
            targetPage.scrollTop = 0;
            if (pageId === 'projects-screen') {
                if (typeof startProjectsCanvas === 'function') {
                    startProjectsCanvas();
                }
            }
            if (pageId === 'about-screen') {
                if (typeof runAboutIntro === 'function') {
                    runAboutIntro(targetPage);
                } else {
                    targetPage.classList.add('intro-running');
                    aboutIntroTimeoutId = setTimeout(() => {
                        targetPage.classList.remove('intro-running');
                    }, 5000);
                }
            }
            // Force reflow
            void targetPage.offsetWidth;
            targetPage.classList.add('active');

            // Transition complete guard release
            setTimeout(() => {
                isTransitioning = false;
            }, 1200); // Wait for horizontal/vertical transition (1.2s) to finish
        }, 1200); // Wait for vertical transition (1.2s) to finish
    }

    function transitionBackFromPage(pageId) {
        if (isTransitioning) return;
        isTransitioning = true;

        const activePage = document.getElementById(pageId);
        if (!activePage) {
            isTransitioning = false;
            return;
        }

        const transition = pageTransitions[pageId] || pageTransitions['about-screen'];

        // --- Step 1: Slide Content Page & Slide Earth Screen back to center ---
        activePage.classList.remove('active');
        earthScreen.classList.remove(transition.earthOut);

        // Reset hobbies deck state and intro state if leaving the about-screen
        if (pageId === 'about-screen') {
            activePage.classList.remove('intro-running');
            if (aboutIntroTimeoutId) {
                clearTimeout(aboutIntroTimeoutId);
                aboutIntroTimeoutId = null;
            }
            if (typeof resetHobbiesDeck === 'function') {
                resetHobbiesDeck();
            }
        }

        // Reset skills orbit state if leaving the skills-screen
        if (pageId === 'skills-screen') {
            const orbitContainer = document.querySelector('.skills-orbit-container');
            if (orbitContainer) {
                orbitContainer.classList.remove('category-selected');
                const planets = orbitContainer.querySelectorAll('.skill-planet');
                planets.forEach(p => p.classList.remove('focused'));
            }
        }

        // Reset projects state if leaving the projects-screen
        if (pageId === 'projects-screen') {
            if (typeof resetProjectsCarousel === 'function') {
                resetProjectsCarousel();
            }
            if (typeof stopProjectsCanvas === 'function') {
                stopProjectsCanvas();
            }
        }

        // Reset rocket state if leaving the contact-screen
        if (pageId === 'contact-screen') {
            const rocketContainer = document.getElementById('contact-rocket-container');
            if (rocketContainer) {
                rocketContainer.classList.remove('launch-active');
            }
            const feedbackText = document.querySelector('.telemetry-feedback span:last-child');
            const feedbackPulse = document.querySelector('.pulse-telemetry');
            if (feedbackText) {
                feedbackText.textContent = "FUEL TANKS FULL, READY TO BLAST OFF!";
                if (feedbackPulse) {
                    feedbackPulse.style.backgroundColor = "";
                    feedbackPulse.style.boxShadow = "";
                }
            }
            const contactForm = document.getElementById('cosmic-contact-form');
            if (contactForm) {
                contactForm.reset();
            }
        }

        // Wait for horizontal/vertical transition to complete
        setTimeout(() => {
            activePage.classList.add('hidden'); // Hide the page after transition
            activePage.classList.remove(transition.pageIn); // Reset pageIn class

            // --- Step 2: Slide Earth Screen UP & Slide Solar System Hub UP (back into view) ---
            earthScreen.classList.remove('slide-down-from-top');
            earthScreen.classList.add('slide-up-to-top');
            portfolioContent.classList.remove('exit-down');

            // Wait for vertical transition to complete
            setTimeout(() => {
                // Reset earth screen to default hidden/inactive state
                earthScreen.classList.remove('slide-up-to-top');
                earthScreen.classList.add('push-up'); // Restore pushed-up state
                isTransitioning = false;
            }, 1200); // Wait for vertical transition (1.2s) to finish
        }, 1200); // Wait for horizontal/vertical transition (1.2s) to finish
    }

    // Attach Planet Click Event Handlers
    navAbout.addEventListener('click', (e) => {
        e.preventDefault();
        transitionToPage('about-screen');
    });

    navSkills.addEventListener('click', (e) => {
        e.preventDefault();
        transitionToPage('skills-screen');
    });

    navProjects.addEventListener('click', (e) => {
        e.preventDefault();
        transitionToPage('projects-screen');
    });

    navContact.addEventListener('click', (e) => {
        e.preventDefault();
        transitionToPage('contact-screen');
    });

    // Attach Return Buttons Event Handlers
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            transitionBackFromPage(targetId);
        });
    });

    // transitionPageDirect handles navigating directly between subpages
    function transitionPageDirect(fromPageId, toPageId) {
        if (isTransitioning) return;
        isTransitioning = true;

        const fromPage = document.getElementById(fromPageId);
        const toPage = document.getElementById(toPageId);

        if (!fromPage || !toPage) {
            isTransitioning = false;
            return;
        }

        // Apply theme color of target page
        const pageThemeColors = {
            'about-screen': { color: '#ffb800', rgb: '255, 184, 0' },
            'skills-screen': { color: '#bd00ff', rgb: '189, 0, 255' },
            'projects-screen': { color: '#00f0ff', rgb: '0, 240, 255' },
            'contact-screen': { color: '#ffb800', rgb: '255, 184, 0' }
        };
        const theme = pageThemeColors[toPageId];
        if (theme) {
            toPage.style.setProperty('--accent', theme.color);
            toPage.style.setProperty('--accent-rgb', theme.rgb);
            toPage.style.setProperty('--accent-glow', `rgba(${theme.rgb}, 0.45)`);
            toPage.style.setProperty('--accent-dim', `rgba(${theme.rgb}, 0.15)`);
        }

        // Close all dropdowns
        document.querySelectorAll('.direct-nav-dropdown').forEach(dd => dd.classList.add('hidden'));

        // Determine slide index order
        const pageOrder = ['about-screen', 'skills-screen', 'projects-screen', 'contact-screen'];
        const fromIdx = pageOrder.indexOf(fromPageId);
        const toIdx = pageOrder.indexOf(toPageId);

        // Slide forward: fromPage exits left, toPage enters from right
        // Slide backward: fromPage exits right, toPage enters from left
        const exitClass = toIdx > fromIdx ? 'slide-from-left' : 'slide-from-right';
        const enterClass = toIdx > fromIdx ? 'slide-from-right' : 'slide-from-left';

        // Prepare target page
        toPage.classList.remove('hidden', 'active', 'slide-from-left', 'slide-from-right');
        toPage.classList.add(enterClass);
        toPage.scrollTop = 0;

        // Force reflow
        void toPage.offsetWidth;

        // Reset state for specific page exits
        if (fromPageId === 'about-screen') {
            fromPage.classList.remove('intro-running');
            if (aboutIntroTimeoutId) {
                clearTimeout(aboutIntroTimeoutId);
                aboutIntroTimeoutId = null;
            }
            if (typeof resetHobbiesDeck === 'function') {
                resetHobbiesDeck();
            }
        }
        if (fromPageId === 'skills-screen') {
            const orbitContainer = document.querySelector('.skills-orbit-container');
            if (orbitContainer) {
                orbitContainer.classList.remove('category-selected');
                const planets = orbitContainer.querySelectorAll('.skill-planet');
                planets.forEach(p => p.classList.remove('focused'));
            }
        }
        if (fromPageId === 'projects-screen') {
            if (typeof resetProjectsCarousel === 'function') resetProjectsCarousel();
            if (typeof stopProjectsCanvas === 'function') stopProjectsCanvas();
        }
        if (fromPageId === 'contact-screen') {
            const rocketContainer = document.getElementById('contact-rocket-container');
            if (rocketContainer) rocketContainer.classList.remove('launch-active');
            const feedbackText = document.querySelector('.telemetry-feedback span:last-child');
            const feedbackPulse = document.querySelector('.pulse-telemetry');
            if (feedbackText) {
                feedbackText.textContent = "FUEL TANKS FULL, READY TO BLAST OFF!";
                if (feedbackPulse) {
                    feedbackPulse.style.backgroundColor = "";
                    feedbackPulse.style.boxShadow = "";
                }
            }
            const contactForm = document.getElementById('cosmic-contact-form');
            if (contactForm) contactForm.reset();
        }

        // Initialize specific page entries
        if (toPageId === 'projects-screen') {
            if (typeof startProjectsCanvas === 'function') startProjectsCanvas();
        }
        if (toPageId === 'about-screen') {
            if (typeof runAboutIntro === 'function') {
                runAboutIntro(toPage);
            } else {
                toPage.classList.add('intro-running');
                aboutIntroTimeoutId = setTimeout(() => {
                    toPage.classList.remove('intro-running');
                }, 5000);
            }
        }

        // Transition execute
        fromPage.classList.remove('active');
        fromPage.classList.add(exitClass); // exits in the opposite direction
        toPage.classList.add('active');

        // Finish transition after 1200ms animation finishes
        setTimeout(() => {
            fromPage.classList.add('hidden');
            fromPage.classList.remove('slide-from-left', 'slide-from-right');
            toPage.classList.remove(enterClass);
            isTransitioning = false;
        }, 1200);
    }

    // Direct Navigation Dropdowns toggle logic
    document.querySelectorAll('.menu-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const wrapper = btn.closest('.direct-nav-wrapper');
            const dropdown = wrapper ? wrapper.querySelector('.direct-nav-dropdown') : null;
            
            // Close other dropdowns
            document.querySelectorAll('.direct-nav-dropdown').forEach(dd => {
                if (dd !== dropdown) dd.classList.add('hidden');
            });
            
            // Toggle current dropdown
            if (dropdown) {
                dropdown.classList.toggle('hidden');
            }
        });
    });

    // Close dropdowns on clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.direct-nav-wrapper')) {
            document.querySelectorAll('.direct-nav-dropdown').forEach(dd => {
                dd.classList.add('hidden');
            });
        }
    });

    // Bind event listeners for direct page links
    document.querySelectorAll('.direct-nav-link:not(.return-orbit-link)').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPageId = link.getAttribute('data-target');
            const currentScreen = link.closest('.content-screen');
            const fromPageId = currentScreen ? currentScreen.id : null;
            
            if (fromPageId && targetPageId && fromPageId !== targetPageId) {
                transitionPageDirect(fromPageId, targetPageId);
            }
        });
    });

    // Bind event listeners for return orbit link in dropdown
    document.querySelectorAll('.return-orbit-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPageId = link.getAttribute('data-target');
            if (targetPageId) {
                const dropdown = link.closest('.direct-nav-dropdown');
                if (dropdown) dropdown.classList.add('hidden');
                
                transitionBackFromPage(targetPageId);
            }
        });
    });

    // Contact Form Submission & Rocket Blastoff Interactivity
    const contactForm = document.getElementById('cosmic-contact-form');
    const rocketContainer = document.getElementById('contact-rocket-container');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (rocketContainer) {
                if (rocketContainer.classList.contains('launch-active')) return;
                
                rocketContainer.classList.add('launch-active');
                
                // Play custom synthesized rocket thrust audio
                playRocketThrustSound();
                
                // Update feedback telemetry display to loading state
                const feedbackText = document.querySelector('.telemetry-feedback span:last-child');
                const feedbackPulse = document.querySelector('.pulse-telemetry');
                if (feedbackText) {
                    feedbackText.textContent = "IGNITING THRUSTERS... SENDING MESSAGE...";
                    if (feedbackPulse) {
                        feedbackPulse.style.backgroundColor = "var(--solar-flare)";
                        feedbackPulse.style.boxShadow = "0 0 12px var(--solar-flare)";
                    }
                }

                // Perform background AJAX submission to FormSubmit.co
                fetch("https://formsubmit.co/ajax/33d90211cb2615eec5f0e12122244a96", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        name: document.getElementById('form-name').value,
                        email: document.getElementById('form-email').value,
                        message: document.getElementById('form-message').value,
                        _subject: "New Cosmic Portfolio Transmission!"
                    })
                })
                .then(response => response.json())
                .then(data => {
                    if (feedbackText) {
                        feedbackText.textContent = "TRANSMISSION DISPATCHED! ROCKET SHIPPED!";
                    }
                })
                .catch(err => {
                    console.error("AJAX transmission error:", err);
                    if (feedbackText) {
                        feedbackText.textContent = "SIGNAL BLOCKED! RETRY TRANSMISSION.";
                        if (feedbackPulse) {
                            feedbackPulse.style.backgroundColor = "var(--supernova-rose)";
                            feedbackPulse.style.boxShadow = "0 0 12px var(--supernova-rose)";
                        }
                    }
                });
            }
        });
    }

    // (Consolidated into global MutationObserver binders to avoid duplicates)

    // ==========================================================================
    // Spaceship Mini-Game Logic (Cosmic Raider)
    // ==========================================================================
    const launchGameBtn = document.getElementById('launch-game-btn');
    const closeGameBtn = document.getElementById('close-game-btn');
    const gameModal = document.getElementById('game-modal');
    const gameCanvas = document.getElementById('game-canvas');
    const gameCtx = gameCanvas.getContext('2d');

    const gameScoreEl = document.getElementById('game-score');
    const gameShieldsEl = document.getElementById('game-shields');
    const finalScoreEl = document.getElementById('final-score');
    const highScoreEl = document.getElementById('high-score');
    const startHighScoreEl = document.getElementById('start-high-score');

    const gameStartOverlay = document.getElementById('game-start-overlay');
    const gameOverOverlay = document.getElementById('game-over-overlay');
    const startGameBtn = document.getElementById('start-game-btn');
    const restartGameBtn = document.getElementById('restart-game-btn');

    let gameActive = false;
    let gameLoopId = null;
    let score = 0;
    let shields = 100;
    let highScore = parseInt(sessionStorage.getItem('cosmic_raider_highscore') || '0', 10);

    // Keyboard state
    const keys = {
        ArrowLeft: false,
        ArrowRight: false,
        KeyA: false,
        KeyD: false,
        Space: false
    };

    // Game Entities
    let player = null;
    let lasers = [];
    let enemies = [];
    let particles = [];
    let gameStars = [];
    let lastEnemySpawn = 0;
    let enemySpawnRate = 1200; // ms
    let lastShotTime = 0;
    const shotCooldown = 220; // ms
    let shakeIntensity = 0;

    // Game classes
    class PlayerShip {
        constructor() {
            this.width = 40;
            this.height = 35;
            this.x = gameCanvas.width / 2 - this.width / 2;
            this.y = gameCanvas.height - 50;
            this.speed = 5.5;
            this.thrusterCycle = 0;
        }

        draw() {
            this.thrusterCycle += 0.2;
            const sizeMod = Math.abs(Math.sin(this.thrusterCycle)) * 6 + 4;

            // Draw Thruster Plume (Fire effect)
            gameCtx.beginPath();
            gameCtx.fillStyle = 'rgba(255, 120, 0, 0.85)';
            gameCtx.moveTo(this.x + this.width / 2 - 5, this.y + this.height);
            gameCtx.lineTo(this.x + this.width / 2, this.y + this.height + sizeMod + 5);
            gameCtx.lineTo(this.x + this.width / 2 + 5, this.y + this.height);
            gameCtx.fill();

            // Inner Core Plume
            gameCtx.beginPath();
            gameCtx.fillStyle = 'rgba(255, 230, 0, 0.9)';
            gameCtx.moveTo(this.x + this.width / 2 - 2, this.y + this.height);
            gameCtx.lineTo(this.x + this.width / 2, this.y + this.height + sizeMod / 2 + 2);
            gameCtx.lineTo(this.x + this.width / 2 + 2, this.y + this.height);
            gameCtx.fill();

            // Draw Spaceship Body (Triangular/interceptor design)
            gameCtx.beginPath();
            gameCtx.fillStyle = '#00f0ff'; // Neon Cyan
            gameCtx.strokeStyle = '#ffffff';
            gameCtx.lineWidth = 1.5;
            
            // Nose Cone
            gameCtx.moveTo(this.x + this.width / 2, this.y);
            // Left Wingtip
            gameCtx.lineTo(this.x, this.y + this.height);
            // Engine Bay center indent
            gameCtx.lineTo(this.x + this.width / 2, this.y + this.height - 8);
            // Right Wingtip
            gameCtx.lineTo(this.x + this.width, this.y + this.height);
            // Close shape
            gameCtx.closePath();
            gameCtx.fill();
            gameCtx.stroke();

            // Cockpit Canopy (Glass effect)
            gameCtx.beginPath();
            gameCtx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            gameCtx.moveTo(this.x + this.width / 2, this.y + 8);
            gameCtx.lineTo(this.x + this.width / 2 - 4, this.y + 20);
            gameCtx.lineTo(this.x + this.width / 2 + 4, this.y + 20);
            gameCtx.closePath();
            gameCtx.fill();
        }

        update() {
            if (keys.ArrowLeft || keys.KeyA) {
                this.x -= this.speed;
            }
            if (keys.ArrowRight || keys.KeyD) {
                this.x += this.speed;
            }
            // Keep within bounds
            if (this.x < 0) this.x = 0;
            if (this.x > gameCanvas.width - this.width) this.x = gameCanvas.width - this.width;
        }
    }

    class LaserBolt {
        constructor(x, y) {
            this.width = 4;
            this.height = 14;
            this.x = x - this.width / 2;
            this.y = y;
            this.speed = 8.5;
        }

        draw() {
            gameCtx.fillStyle = '#bd00ff'; // Pulsar violet/magenta beam
            gameCtx.shadowBlur = 8;
            gameCtx.shadowColor = '#bd00ff';
            gameCtx.fillRect(this.x, this.y, this.width, this.height);
            
            // Inner Core
            gameCtx.fillStyle = '#ffffff';
            gameCtx.fillRect(this.x + 1, this.y + 2, this.width - 2, this.height - 4);
            
            gameCtx.shadowBlur = 0; // reset
        }

        update() {
            this.y -= this.speed;
        }
    }

    class EnemyThreat {
        constructor() {
            this.size = Math.random() * 22 + 10; // Radius
            this.x = Math.random() * (gameCanvas.width - this.size * 2) + this.size;
            this.y = -this.size;
            this.speedY = Math.random() * 2.2 + 1.2;
            this.speedX = (Math.random() - 0.5) * 0.8;
            this.rotation = 0;
            this.rotSpeed = (Math.random() - 0.5) * 0.04;
            
            // Randomize asteroid color tones (gold or bronze)
            const roll = Math.random();
            this.color = roll > 0.5 ? '#ffb800' : '#885533';

            // Create craggy vertices for asteroid design
            this.points = [];
            const vertCount = Math.floor(Math.random() * 4) + 6;
            for (let i = 0; i < vertCount; i++) {
                const angle = (i / vertCount) * Math.PI * 2;
                const offset = (Math.random() - 0.5) * (this.size * 0.35);
                this.points.push({
                    x: Math.cos(angle) * (this.size + offset),
                    y: Math.sin(angle) * (this.size + offset)
                });
            }
        }

        draw() {
            gameCtx.save();
            gameCtx.translate(this.x, this.y);
            gameCtx.rotate(this.rotation);

            // Draw Rock Asteroid shape
            gameCtx.fillStyle = 'rgba(20, 15, 12, 0.9)';
            gameCtx.strokeStyle = this.color;
            gameCtx.lineWidth = 1.8;

            gameCtx.beginPath();
            gameCtx.moveTo(this.points[0].x, this.points[0].y);
            for (let i = 1; i < this.points.length; i++) {
                gameCtx.lineTo(this.points[i].x, this.points[i].y);
            }
            gameCtx.closePath();
            gameCtx.fill();
            gameCtx.stroke();

            gameCtx.restore();
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotSpeed;

            // Bounce off left/right edges
            if (this.x - this.size < 0 || this.x + this.size > gameCanvas.width) {
                this.speedX *= -1;
            }
        }
    }

    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3.5 + 1;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 3.5 + 1;
            this.color = color;
            this.alpha = 1.0;
            this.decay = Math.random() * 0.03 + 0.015;
        }

        draw() {
            gameCtx.save();
            gameCtx.globalAlpha = this.alpha;
            gameCtx.fillStyle = this.color;
            gameCtx.beginPath();
            gameCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            gameCtx.fill();
            gameCtx.restore();
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.decay;
        }
    }

    // Generate Space Star Background
    function initGameStars() {
        gameStars = [];
        for (let i = 0; i < 45; i++) {
            gameStars.push({
                x: Math.random() * gameCanvas.width,
                y: Math.random() * gameCanvas.height,
                size: Math.random() * 1.5 + 0.5,
                speedY: Math.random() * 1.2 + 0.4
            });
        }
    }

    function drawGameStars() {
        gameCtx.fillStyle = '#ffffff';
        gameStars.forEach(star => {
            gameCtx.fillRect(star.x, star.y, star.size, star.size);
            star.y += star.speedY;
            if (star.y > gameCanvas.height) {
                star.y = 0;
                star.x = Math.random() * gameCanvas.width;
            }
        });
    }

    // Keyboard handlers (scoped only when modal is open)
    function handleKeyDown(e) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.ArrowLeft = keys.KeyA = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.ArrowRight = keys.KeyD = true;
        if (e.code === 'Space') {
            keys.Space = true;
            e.preventDefault(); // prevent scroll
        }
    }

    function handleKeyUp(e) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.ArrowLeft = keys.KeyA = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.ArrowRight = keys.KeyD = false;
        if (e.code === 'Space') keys.Space = false;
    }

    // Spawn Trigger
    function spawnEnemy() {
        const now = Date.now();
        // Dynamically scale spawn rates based on score
        const currentRate = Math.max(enemySpawnRate - Math.floor(score * 2.5), 450);
        
        if (now - lastEnemySpawn > currentRate) {
            enemies.push(new EnemyThreat());
            lastEnemySpawn = now;
        }
    }

    // Fire Laser
    function fireLaser() {
        const now = Date.now();
        if (keys.Space && now - lastShotTime > shotCooldown) {
            lasers.push(new LaserBolt(player.x + player.width / 2, player.y));
            lastShotTime = now;
            playLaserSound();
        }
    }

    // Particle Burst
    function createExplosion(x, y, color) {
        const pCount = Math.floor(Math.random() * 10) + 12;
        for (let i = 0; i < pCount; i++) {
            particles.push(new Particle(x, y, color));
        }
    }

    // Screen Shake Damage Feedback
    function applyScreenShake() {
        if (shakeIntensity > 0) {
            const dx = (Math.random() - 0.5) * shakeIntensity;
            const dy = (Math.random() - 0.5) * shakeIntensity;
            gameCanvas.style.transform = `translate(${dx}px, ${dy}px)`;
            shakeIntensity *= 0.85; // damp shake
            if (shakeIntensity < 0.5) {
                shakeIntensity = 0;
                gameCanvas.style.transform = 'translate(0px, 0px)';
            }
        }
    }

    // Collision Detection helpers
    function checkCollision(rect, circle) {
        // Find the closest point on the rect coordinates to the circle's center
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

        // Calculate distance between closest point and circle center
        const distanceX = circle.x - closestX;
        const distanceY = circle.y - closestY;
        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        return distanceSquared < (circle.size * circle.size);
    }

    // Main Engine Game Loop
    function gameUpdate() {
        if (!gameActive) return;

        // Clear canvas
        gameCtx.fillStyle = '#02020a';
        gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

        // Draw Starfield background
        drawGameStars();

        // Update player
        player.update();
        player.draw();

        // Fire Weapons
        fireLaser();

        // Update lasers
        for (let i = lasers.length - 1; i >= 0; i--) {
            lasers[i].update();
            lasers[i].draw();
            
            // Remove off-screen lasers
            if (lasers[i].y < -20) {
                lasers.splice(i, 1);
            }
        }

        // Spawn Threats
        spawnEnemy();

        // Update threats
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            enemy.update();
            enemy.draw();

            // Collision with Lasers
            for (let j = lasers.length - 1; j >= 0; j--) {
                const laser = lasers[j];
                const laserRect = { x: laser.x, y: laser.y, width: laser.width, height: laser.height };
                
                if (checkCollision(laserRect, enemy)) {
                    // Explode!
                    createExplosion(enemy.x, enemy.y, enemy.color);
                    createExplosion(enemy.x, enemy.y, '#ffffff'); // bright core sparks
                    playExplosionSound();
                    
                    enemies.splice(i, 1);
                    lasers.splice(j, 1);
                    score += 10;
                    gameScoreEl.innerText = score;
                    break; // Out of inner loop, enemy is dead
                }
            }

            // Check if enemy is still active
            if (!enemies[i]) continue;

            // Collision with Player Ship
            const playerRect = { x: player.x, y: player.y, width: player.width, height: player.height };
            if (checkCollision(playerRect, enemy)) {
                // Explode asteroid
                createExplosion(enemy.x, enemy.y, enemy.color);
                enemies.splice(i, 1);
                playAlarmSound();

                // Deduct Shields & Shake Screen
                shields = Math.max(shields - 20, 0);
                gameShieldsEl.innerText = shields + '%';
                shakeIntensity = 12; // Start screen shake
                
                if (shields <= 0) {
                    triggerGameOver();
                }
                continue;
            }

            // Asteroid slips past boundaries (orbital slip)
            if (enemy.y > gameCanvas.height + enemy.size) {
                enemies.splice(i, 1);
                playAlarmSound();
                // Deduct small shield integrity for letting items pass
                shields = Math.max(shields - 5, 0);
                gameShieldsEl.innerText = shields + '%';
                shakeIntensity = 3;
                if (shields <= 0) {
                    triggerGameOver();
                }
            }
        }

        // Update explosions/particles
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].alpha <= 0.05) {
                particles.splice(i, 1);
            }
        }

        // Apply screen shake
        applyScreenShake();

        // Loop
        gameLoopId = requestAnimationFrame(gameUpdate);
    }

    // Start Game active state
    function startGame() {
        gameActive = true;
        score = 0;
        shields = 100;
        lasers = [];
        enemies = [];
        particles = [];
        
        gameScoreEl.innerText = '0';
        gameShieldsEl.innerText = '100%';
        
        gameStartOverlay.classList.add('hidden');
        gameOverOverlay.classList.add('hidden');
        
        player = new PlayerShip();
        initGameStars();
        
        lastEnemySpawn = Date.now();
        
        // Attach Keyboard handlers
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        
        // Cancel existing loops
        if (gameLoopId) cancelAnimationFrame(gameLoopId);
        
        // Run main loop
        gameUpdate();
    }

    // Trigger Game Over Screen
    function triggerGameOver() {
        gameActive = false;
        cancelAnimationFrame(gameLoopId);
        playGameOverSound();
        
        // Detach Keyboard handlers
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        
        // Reset keys
        Object.keys(keys).forEach(k => keys[k] = false);

        // Update High Score
        if (score > highScore) {
            highScore = score;
            sessionStorage.setItem('cosmic_raider_highscore', highScore.toString());
        }

        finalScoreEl.innerText = score;
        highScoreEl.innerText = highScore;
        
        gameOverOverlay.classList.remove('hidden');
    }

    // Stop and Reset Game Modal
    function stopAndResetGame() {
        gameActive = false;
        if (gameLoopId) cancelAnimationFrame(gameLoopId);
        
        // Detach Keyboard handlers
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        
        // Reset keys
        Object.keys(keys).forEach(k => keys[k] = false);

        startHighScoreEl.innerText = highScore;
        gameStartOverlay.classList.remove('hidden');
        gameOverOverlay.classList.add('hidden');

        // Clear canvas
        gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    }

    // UI Click Event Listeners
    launchGameBtn.addEventListener('click', () => {
        gameModal.classList.remove('hidden');
        stopAndResetGame();
    });

    closeGameBtn.addEventListener('click', () => {
        gameModal.classList.add('hidden');
        stopAndResetGame();
    });

    startGameBtn.addEventListener('click', () => {
        startGame();
    });

    restartGameBtn.addEventListener('click', () => {
        startGame();
    });

    // Touch controls for mobile gameplay
    gameCanvas.addEventListener('touchstart', handleTouch, { passive: false });
    gameCanvas.addEventListener('touchmove', handleTouch, { passive: false });
    gameCanvas.addEventListener('touchend', () => {
        keys.Space = false;
    }, { passive: true });

    function handleTouch(e) {
        if (!gameActive || !player) return;
        e.preventDefault();
        
        const rect = gameCanvas.getBoundingClientRect();
        const touch = e.touches[0];
        const relativeX = touch.clientX - rect.left;
        const canvasX = (relativeX / rect.width) * gameCanvas.width;
        
        player.x = canvasX - player.width / 2;
        
        if (player.x < 0) player.x = 0;
        if (player.x > gameCanvas.width - player.width) player.x = gameCanvas.width - player.width;
        
        keys.Space = true;
    }

    // ==========================================================================
    // Global telemetry space sound mapping for ALL interactive elements
    // ==========================================================================
    function attachGlobalSoundEffects() {
        const interactiveQuery = 'a, button, input, textarea, select, .planet-link, .sun-body, .back-btn, .settings-item, label';
        document.querySelectorAll(interactiveQuery).forEach(el => {
            if (el.dataset.sfxBound) return;
            el.dataset.sfxBound = "true";

            // Determine if element is part of the mini-game interface
            const isGameElement = el.id === 'launch-game-btn' || 
                                  el.id === 'close-game-btn' || 
                                  el.id === 'start-game-btn' || 
                                  el.id === 'restart-game-btn' ||
                                  el.closest('#game-modal');

            el.addEventListener('mouseenter', () => {
                if (isGameElement) {
                    playGameHoverSound();
                } else {
                    playGeneralHoverSound();
                }
            });

            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.addEventListener('focus', () => {
                    playFocusSound();
                });
            }
        });
    }

    // Telemetry Scanner Data
    const telemetryData = {
        'default': {
            status: 'SYSTEM READY',
            iconClass: 'fa-solid fa-satellite-dish',
            title: 'INFO PANEL',
            classification: 'Select a planet',
            desc: 'Hover over any planet to see what is inside that page before you click it.',
            coord: 'Solar System',
            range: 'Various',
            signal: 'Ready',
            accent: 'var(--accent)',
            accentRGB: '0, 240, 255'
        },
        'nav-about': {
            status: 'SCANNING: ABOUT',
            iconClass: 'fa-solid fa-sun',
            title: 'ABOUT ME',
            classification: 'Personal Profile',
            desc: 'Learn about my background, coding philosophy, and my journey as a developer.',
            coord: 'System Center',
            range: '0.00 AU',
            signal: 'Excellent',
            accent: 'var(--solar-flare)',
            accentRGB: '255, 184, 0'
        },
        'nav-skills': {
            status: 'SCANNING: SKILLS',
            iconClass: 'fa-solid fa-atom',
            title: 'SKILLS',
            classification: 'Technical Tools',
            desc: 'Explore the programming languages, front-end frameworks, and styling engines I use to build interactive websites.',
            coord: 'Inner Orbit',
            range: '0.38 AU',
            signal: 'Strong',
            accent: 'var(--pulsar-violet)',
            accentRGB: '189, 0, 255'
        },
        'nav-projects': {
            status: 'SCANNING: PROJECTS',
            iconClass: 'fa-solid fa-ring',
            title: 'PROJECTS',
            classification: 'Works & Creations',
            desc: 'Take a look at the web applications, 3D simulations, and graphical charts I have built.',
            coord: 'Middle Orbit',
            range: '1.00 AU',
            signal: 'Optimal',
            accent: 'var(--accent)',
            accentRGB: '0, 240, 255'
        },
        'nav-contact': {
            status: 'SCANNING: CONTACT',
            iconClass: 'fa-solid fa-radio',
            title: 'CONTACT ME',
            classification: 'Get In Touch',
            desc: 'Send a message directly to my inbox to discuss a collaboration, job opportunity, or just to say hello.',
            coord: 'Outer Orbit',
            range: '1.52 AU',
            signal: 'Connected',
            accent: 'var(--solar-flare)',
            accentRGB: '255, 184, 0'
        }
    };

    const scannerStatus = document.getElementById('scanner-status');
    const scannerIcon = document.getElementById('scanner-icon');
    const scannerTitle = document.getElementById('scanner-title');
    const scannerClass = document.getElementById('scanner-class');
    const scannerDesc = document.getElementById('scanner-desc');
    const statCoord = document.getElementById('stat-coord');
    const statRange = document.getElementById('stat-range');
    const statSignal = document.getElementById('stat-signal');
    const scannerPanel = document.getElementById('telemetry-scanner-panel');

    function updateScanner(key) {
        const data = telemetryData[key] || telemetryData['default'];
        if (!scannerPanel) return;

        // Apply theme color transitions
        scannerPanel.style.borderColor = `rgba(${data.accentRGB}, 0.4)`;
        scannerPanel.style.boxShadow = `0 10px 40px rgba(0, 0, 0, 0.6), inset 0 0 20px rgba(${data.accentRGB}, 0.08)`;
        
        if (scannerIcon) {
            scannerIcon.innerHTML = `<i class="${data.iconClass}"></i>`;
            scannerIcon.style.color = data.accent;
            scannerIcon.style.textShadow = `0 0 15px ${data.accent}`;
            // Add a little pulse animation class
            scannerIcon.style.transform = 'scale(1.1)';
            setTimeout(() => { scannerIcon.style.transform = 'scale(1)'; }, 200);
        }

        if (scannerStatus) scannerStatus.innerText = data.status;
        if (scannerTitle) {
            scannerTitle.innerText = data.title;
            scannerTitle.style.textShadow = `0 0 10px rgba(${data.accentRGB}, 0.5)`;
        }
        if (scannerClass) {
            scannerClass.innerText = data.classification;
            scannerClass.style.color = data.accent;
        }
        if (scannerDesc) scannerDesc.innerText = data.desc;
        if (statCoord) statCoord.innerText = data.coord;
        if (statRange) statRange.innerText = data.range;
        if (statSignal) {
            statSignal.innerText = data.signal;
            statSignal.style.color = data.accent;
        }
    }

    const bodies = [
        { el: document.getElementById('nav-about'), key: 'nav-about' },
        { el: document.getElementById('nav-skills'), key: 'nav-skills' },
        { el: document.getElementById('nav-projects'), key: 'nav-projects' },
        { el: document.getElementById('nav-contact'), key: 'nav-contact' }
    ];

    bodies.forEach(body => {
        if (body.el) {
            body.el.addEventListener('mouseenter', () => {
                updateScanner(body.key);
            });
            body.el.addEventListener('mouseleave', () => {
                updateScanner('default');
            });
        }
    });

    // ==========================================================================
    // About Me Dashboard Subsystem, Interactive Bio and 3D Hobbies Deck
    // ==========================================================================
    
    // --- 1. Intro Logic ---
    function runAboutIntro(page) {
        if (!page) return;
        page.classList.add('intro-running');
        
        if (aboutIntroTimeoutId) clearTimeout(aboutIntroTimeoutId);
        
        aboutIntroTimeoutId = setTimeout(() => {
            page.classList.remove('intro-running');
        }, 5000);
    }
    window.runAboutIntro = runAboutIntro;

    // --- 2. Dashboard Subsystem Tabs ---
    const tabBtns = document.querySelectorAll('.dashboard-tab-btn');
    const tabContents = document.querySelectorAll('.dashboard-tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const contentEl = document.getElementById(`tab-${targetTab}`);
            if (contentEl) {
                contentEl.classList.add('active');
            }
            
            playGeneralHoverSound();
            
            if (targetTab === 'cognitive-matrix') {
                animateSkillGauges();
            }
            if (targetTab === 'crew-passions') {
                resetHobbiesDeck();
            }
        });
    });

    function animateSkillGauges() {
        const circles = document.querySelectorAll('.circle-progress');
        circles.forEach(circle => {
            const finalOffset = circle.style.strokeDashoffset;
            circle.style.transition = 'none';
            circle.style.strokeDashoffset = '251.2';
            void circle.offsetWidth;
            circle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.25, 1, 0.5, 1)';
            circle.style.strokeDashoffset = finalOffset;
        });
    }

    // --- 3. Biography Interactive Word Telemetry ---
    const bioTelemetryData = {
        'cs-student': `
            <div class="telemetry-header-line">Academic Details</div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Course</span>
                <span class="telemetry-data-val">Computer Science</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Core Subjects</span>
                <span class="telemetry-data-val">Algorithms & OOP</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">CGPA</span>
                <span class="telemetry-data-val">9.33 / 10.0</span>
            </div>
            <p style="margin-top: 8px;">Studying computer science fundamentals, networks, systems architecture, and core mathematics.</p>
        `,
        'full-stack': `
            <div class="telemetry-header-line">Development Stack</div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Frontend</span>
                <span class="telemetry-data-val">React, CSS, Tailwind CSS</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Backend</span>
                <span class="telemetry-data-val">Node.js, Express.js</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Databases</span>
                <span class="telemetry-data-val">MongoDB, SQL</span>
            </div>
            <p style="margin-top: 8px;">Experienced in building responsive frontends and connecting them to robust backend APIs and database schemas.</p>
        `,
        'dsa': `
            <div class="telemetry-header-line">Data Structures & Algorithms</div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Difficulty Focus</span>
                <span class="telemetry-data-val">Optimal Solutions</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Problems Solved</span>
                <span class="telemetry-data-val">600+ Problems</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Topics</span>
                <span class="telemetry-data-val">Graphs, DP, Trees</span>
            </div>
            <p style="margin-top: 8px;">Passionate about coding efficiency, logic design, and implementing optimized algorithmic solutions.</p>
        `,
        'hackathons': `
            <div class="telemetry-header-line">Hackathon Projects</div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Built Products</span>
                <span class="telemetry-data-val">4 Complete Apps</span>
            </div>
            <div class="telemetry-data-row">
                <span class="telemetry-data-label">Time Constraints</span>
                <span class="telemetry-data-val">24 to 48 Hours</span>
            </div>
            <p style="margin-top: 8px;">Proven capability to brainstorm, design, build, and deploy complete applications under tight deadlines.</p>
        `
    };

    const interactiveWords = document.querySelectorAll('.interactive-word');
    const telemetryContent = document.getElementById('bio-telemetry-content');
    const telemetryPanel = document.querySelector('.bio-telemetry-panel');
    const closeTelemetryBtn = document.getElementById('close-telemetry-btn');
    
    if (closeTelemetryBtn && telemetryPanel) {
        closeTelemetryBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            telemetryPanel.classList.remove('mobile-active');
            interactiveWords.forEach(w => w.classList.remove('word-active'));
            playFocusSound();
        });
    }

    interactiveWords.forEach(word => {
        const infoKey = word.dataset.info;
        
        function updateTelemetry() {
            if (telemetryContent && bioTelemetryData[infoKey]) {
                telemetryContent.style.opacity = 0;
                setTimeout(() => {
                    telemetryContent.innerHTML = bioTelemetryData[infoKey];
                    telemetryContent.style.opacity = 1;
                }, 100);
                
                interactiveWords.forEach(w => w.classList.remove('word-active'));
                word.classList.add('word-active');
                
                // Show overlay on mobile
                if (telemetryPanel && window.innerWidth <= 900) {
                    telemetryPanel.classList.add('mobile-active');
                }
                
                playFocusSound();
            }
        }
        
        word.addEventListener('mouseenter', updateTelemetry);
        word.addEventListener('click', (e) => {
            e.stopPropagation();
            updateTelemetry();
        });
    });

    // --- 4. Cosmic Hobbies 3D Stack (Mobile) & Scatter Hobbies (Desktop) ---
    const toggleHobbiesBtn = document.getElementById('toggle-hobbies-btn');
    if (toggleHobbiesBtn) {
        toggleHobbiesBtn.addEventListener('click', () => {
            const hobbiesSection = document.querySelector('.about-hobbies-section.desktop-only');
            if (hobbiesSection) {
                const isScattered = hobbiesSection.classList.toggle('scattered');
                if (isScattered) {
                    playWarpSweep();
                } else {
                    playGeneralHoverSound();
                }
            }
        });
    }

    let currentHobbyIndex = 0;
    const hobbyCards = document.querySelectorAll('#hobbies-deck-mobile .hobby-card-v2');
    const hobbyDots = document.querySelectorAll('.hobbies-deck-dot-mobile');
    
    function updateHobbiesDeck() {
        if (hobbyCards.length === 0) return;
        const total = hobbyCards.length;
        
        hobbyCards.forEach((card, index) => {
            card.classList.remove(
                'active-card', 'next-card', 'next-card-2', 'next-card-3', 'hidden-card',
                'swipe-left-anim', 'swipe-right-anim'
            );
            
            const diff = (index - currentHobbyIndex + total) % total;
            
            if (diff === 0) {
                card.classList.add('active-card');
            } else if (diff === 1) {
                card.classList.add('next-card');
            } else if (diff === 2) {
                card.classList.add('next-card-2');
            } else if (diff === 3) {
                card.classList.add('next-card-3');
            } else {
                card.classList.add('hidden-card');
            }
        });
        
        hobbyDots.forEach((dot, index) => {
            if (index === currentHobbyIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    window.updateHobbiesDeck = updateHobbiesDeck;

    function nextHobby() {
        if (hobbyCards.length === 0) return;
        const activeCard = document.querySelector('#hobbies-deck-mobile .hobby-card-v2.active-card');
        if (activeCard) {
            activeCard.classList.add('swipe-left-anim');
            setTimeout(() => {
                currentHobbyIndex = (currentHobbyIndex + 1) % hobbyCards.length;
                updateHobbiesDeck();
                playGeneralHoverSound();
            }, 300);
        } else {
            currentHobbyIndex = (currentHobbyIndex + 1) % hobbyCards.length;
            updateHobbiesDeck();
            playGeneralHoverSound();
        }
    }
    
    function prevHobby() {
        if (hobbyCards.length === 0) return;
        const activeCard = document.querySelector('#hobbies-deck-mobile .hobby-card-v2.active-card');
        if (activeCard) {
            activeCard.classList.add('swipe-right-anim');
            setTimeout(() => {
                currentHobbyIndex = (currentHobbyIndex - 1 + hobbyCards.length) % hobbyCards.length;
                updateHobbiesDeck();
                playGeneralHoverSound();
            }, 300);
        } else {
            currentHobbyIndex = (currentHobbyIndex - 1 + hobbyCards.length) % hobbyCards.length;
            updateHobbiesDeck();
            playGeneralHoverSound();
        }
    }
    
    function resetHobbiesDeck() {
        currentHobbyIndex = 0;
        updateHobbiesDeck();
    }
    window.resetHobbiesDeck = resetHobbiesDeck;

    const hobbyNextBtn = document.getElementById('hobby-next-btn-mobile');
    const hobbyPrevBtn = document.getElementById('hobby-prev-btn-mobile');
    
    if (hobbyNextBtn) {
        hobbyNextBtn.addEventListener('click', () => {
            nextHobby();
        });
    }
    
    if (hobbyPrevBtn) {
        hobbyPrevBtn.addEventListener('click', () => {
            prevHobby();
        });
    }
    
    hobbyDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            if (index !== currentHobbyIndex) {
                const activeCard = document.querySelector('#hobbies-deck-mobile .hobby-card-v2.active-card');
                if (activeCard) {
                    const animClass = index > currentHobbyIndex ? 'swipe-left-anim' : 'swipe-right-anim';
                    activeCard.classList.add(animClass);
                    setTimeout(() => {
                        currentHobbyIndex = index;
                        updateHobbiesDeck();
                        playGeneralHoverSound();
                    }, 300);
                } else {
                    currentHobbyIndex = index;
                    updateHobbiesDeck();
                    playGeneralHoverSound();
                }
            }
        });
    });
    
    hobbyCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (card.classList.contains('active-card')) {
                nextHobby();
            }
        });
    });

    // Touch swipe gestures for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;
    
    const deckElement = document.getElementById('hobbies-deck-mobile');
    if (deckElement) {
        deckElement.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        deckElement.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            handleHobbiesSwipe();
        }, { passive: true });
    }
    
    function handleHobbiesSwipe() {
        const threshold = 55;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                prevHobby();
            } else {
                nextHobby();
            }
        }
    }

    // Initialize deck on load
    resetHobbiesDeck();

    // ==========================================================================
    // Celestial Skill Orbit System
    // ==========================================================================
    const orbitContainer = document.querySelector('.skills-orbit-container');
    const skillPlanets = document.querySelectorAll('.skill-planet');
    
    function layoutSkillsPlanets() {
        if (!orbitContainer || skillPlanets.length === 0) return;
        
        const totalPlanets = skillPlanets.length;
        const isMobile = window.innerWidth <= 900;
        // Radius matches styles.css: 220px on desktop (440px ring), 130px on mobile (260px ring)
        const radius = isMobile ? 130 : 220; 
        
        skillPlanets.forEach((planet, index) => {
            // Distribute planets evenly in a circle (360 degrees / totalPlanets)
            // Offset by -90 degrees (Math.PI / -2) so the first planet starts at the top
            const angle = (index * (360 / totalPlanets) * Math.PI) / 180 - (Math.PI / 2);
            const tx = Math.round(radius * Math.cos(angle));
            const ty = Math.round(radius * Math.sin(angle));
            
            planet.style.setProperty('--tx', `${tx}px`);
            planet.style.setProperty('--ty', `${ty}px`);
        });
    }

    // Run layout on start and resize
    layoutSkillsPlanets();
    window.addEventListener('resize', layoutSkillsPlanets);

    // Planet click to center focus
    skillPlanets.forEach(planet => {
        planet.addEventListener('click', (e) => {
            // If already focused, ignore clicks on the card itself (badgelist, etc.)
            if (planet.classList.contains('focused')) return;
            
            // If another planet is already focused, do nothing
            if (orbitContainer.classList.contains('category-selected')) return;

            // Center this planet
            orbitContainer.classList.add('category-selected');
            planet.classList.add('focused');
            
            // Play a neat focus sweep sound
            playWarpSweep();
        });
        
        // Close button inside the planet card
        const closeBtn = planet.querySelector('.close-skills-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent triggering the planet click handler again
                
                planet.classList.remove('focused');
                orbitContainer.classList.remove('category-selected');
                
                // Play a neat exit hum/sweep
                playFocusSound();
            });
        }
    });

    // Click outside focused planet to close it
    if (orbitContainer) {
        orbitContainer.addEventListener('click', (e) => {
            if (orbitContainer.classList.contains('category-selected') && e.target === orbitContainer) {
                const activePlanet = orbitContainer.querySelector('.skill-planet.focused');
                if (activePlanet) {
                    activePlanet.classList.remove('focused');
                    orbitContainer.classList.remove('category-selected');
                    playFocusSound();
                }
            }
        });
    }

    // ==========================================================================
    // Cosmic coverflow carousel for projects
    // ==========================================================================
    let currentProjectIndex = 0;
    const projectCardsList = document.querySelectorAll('.project-card');
    const projectDots = document.querySelectorAll('.carousel-dots .dot');
    const projectPrevBtn = document.getElementById('project-prev-btn');
    const projectNextBtn = document.getElementById('project-next-btn');

    // Dynamic accent colors for shifting theme
    const projectColors = [
        '0, 240, 255',   // GitHub: Cyan
        '255, 51, 102',  // Safety: Crimson Red
        '0, 255, 170',   // Expense: Emerald Green
        '171, 71, 188'   // Rental: Indigo Purple
    ];

    function updateCarousel() {
        if (projectCardsList.length === 0) return;

        projectCardsList.forEach((card, index) => {
            // Remove previous positioning classes
            card.classList.remove('card-active', 'card-prev', 'card-next', 'card-far');

            // Determine position relative to currentProjectIndex
            const total = projectCardsList.length;
            const diff = (index - currentProjectIndex + total) % total;

            if (diff === 0) {
                card.classList.add('card-active');
            } else if (diff === 1) {
                card.classList.add('card-next');
            } else if (diff === total - 1) {
                card.classList.add('card-prev');
            } else {
                card.classList.add('card-far');
            }
        });

        // Update dots
        projectDots.forEach((dot, index) => {
            if (index === currentProjectIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        // Set dynamic --proj-color-rgb variable on projects-panel
        const projectsPanel = document.querySelector('.projects-panel');
        if (projectsPanel) {
            projectsPanel.style.setProperty('--proj-color-rgb', projectColors[currentProjectIndex]);
        }
    }

    function resetProjectsCarousel() {
        currentProjectIndex = 0;
        updateCarousel();
        const scrollContents = document.querySelectorAll('.project-card-content');
        scrollContents.forEach(content => {
            content.scrollTop = 0;
        });
    }

    // Initialize layout
    updateCarousel();

    // Event listeners for dots
    projectDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentProjectIndex = index;
            updateCarousel();
            playGeneralHoverSound();
        });
    });

    // Event listeners for arrows
    if (projectPrevBtn) {
        projectPrevBtn.addEventListener('click', () => {
            currentProjectIndex = (currentProjectIndex - 1 + projectCardsList.length) % projectCardsList.length;
            updateCarousel();
            playGeneralHoverSound();
        });
    }

    if (projectNextBtn) {
        projectNextBtn.addEventListener('click', () => {
            currentProjectIndex = (currentProjectIndex + 1) % projectCardsList.length;
            updateCarousel();
            playGeneralHoverSound();
        });
    }

    // Event listeners for tapping adjacent cards directly
    projectCardsList.forEach((card, index) => {
        card.addEventListener('click', () => {
            if (card.classList.contains('card-next')) {
                currentProjectIndex = (currentProjectIndex + 1) % projectCardsList.length;
                updateCarousel();
                playGeneralHoverSound();
            } else if (card.classList.contains('card-prev')) {
                currentProjectIndex = (currentProjectIndex - 1 + projectCardsList.length) % projectCardsList.length;
                updateCarousel();
                playGeneralHoverSound();
            }
        });
    });

    // 3D Parallax Tilt Effect on Hover
    projectCardsList.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            if (!card.classList.contains('card-active')) return;
            
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Percentage from card center (-0.5 to 0.5)
            const px = (x / rect.width) - 0.5;
            const py = (y / rect.height) - 0.5;
            
            const rotX = py * -15; // pitch rotation
            const rotY = px * 15;  // yaw rotation
            
            card.style.transition = 'none'; // disable transitions during manual tilt tracking
            card.style.transform = `translate3d(0, 0, 15px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
            card.style.setProperty('--mx', (px * -2.5).toFixed(2));
            card.style.setProperty('--my', (py * -2.5).toFixed(2));
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s ease-out';
            card.style.transform = '';
            card.style.setProperty('--mx', '0');
            card.style.setProperty('--my', '0');
        });
    });

    // Background Canvas Particles Mesh
    const projCanvas = document.getElementById('projects-particle-canvas');
    let canvasCtx = null;
    let particleAnimId = null;
    let particlesList = [];
    let canvasW = 0;
    let canvasH = 0;

    function resizeProjectsCanvas() {
        if (!projCanvas) return;
        canvasW = projCanvas.offsetWidth;
        canvasH = projCanvas.offsetHeight;
        projCanvas.width = canvasW;
        projCanvas.height = canvasH;
    }

    class ProjectsParticle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvasW;
            this.y = Math.random() * canvasH;
            this.vx = (Math.random() - 0.5) * 0.35;
            this.vy = (Math.random() - 0.5) * 0.35;
            this.radius = Math.random() * 2 + 1;
            this.alpha = Math.random() * 0.4 + 0.15;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvasW || this.y < 0 || this.y > canvasH) {
                this.reset();
            }
        }
        draw() {
            if (!canvasCtx) return;
            const rgb = projectColors[currentProjectIndex] || '0, 240, 255';
            canvasCtx.beginPath();
            canvasCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            canvasCtx.fillStyle = `rgba(${rgb}, ${this.alpha})`;
            canvasCtx.fill();
        }
    }

    function initProjectsCanvas() {
        if (!projCanvas) return;
        canvasCtx = projCanvas.getContext('2d');
        resizeProjectsCanvas();
        window.addEventListener('resize', resizeProjectsCanvas);
        
        particlesList = [];
        for (let i = 0; i < 40; i++) {
            particlesList.push(new ProjectsParticle());
        }
    }

    function drawProjectsConnections() {
        if (!canvasCtx) return;
        const rgb = projectColors[currentProjectIndex] || '0, 240, 255';
        
        // Connections between particles
        canvasCtx.strokeStyle = `rgba(${rgb}, 0.05)`;
        canvasCtx.lineWidth = 0.8;
        for (let i = 0; i < particlesList.length; i++) {
            for (let j = i + 1; j < particlesList.length; j++) {
                const dx = particlesList[i].x - particlesList[j].x;
                const dy = particlesList[i].y - particlesList[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    canvasCtx.beginPath();
                    canvasCtx.moveTo(particlesList[i].x, particlesList[i].y);
                    canvasCtx.lineTo(particlesList[j].x, particlesList[j].y);
                    canvasCtx.stroke();
                }
            }
        }

        // Projects particles to the active card's center for holographic connection
        const activeCard = document.querySelector('.project-card.card-active');
        if (activeCard) {
            const rect = activeCard.getBoundingClientRect();
            const wrapperRect = projCanvas.getBoundingClientRect();
            const cardCenterX = rect.left + rect.width / 2 - wrapperRect.left;
            const cardCenterY = rect.top + rect.height / 2 - wrapperRect.top;
            
            canvasCtx.strokeStyle = `rgba(${rgb}, 0.07)`;
            particlesList.forEach(p => {
                const dx = p.x - cardCenterX;
                const dy = p.y - cardCenterY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 180) {
                    canvasCtx.beginPath();
                    canvasCtx.moveTo(p.x, p.y);
                    canvasCtx.lineTo(cardCenterX, cardCenterY);
                    canvasCtx.stroke();
                }
            });
        }
    }

    function animateProjectsCanvas() {
        const screen = document.getElementById('projects-screen');
        if (!screen || screen.classList.contains('hidden')) {
            particleAnimId = null;
            return;
        }
        if (canvasCtx) {
            canvasCtx.clearRect(0, 0, canvasW, canvasH);
            particlesList.forEach(p => {
                p.update();
                p.draw();
            });
            drawProjectsConnections();
        }
        particleAnimId = requestAnimationFrame(animateProjectsCanvas);
    }

    function startProjectsCanvas() {
        if (!projCanvas) return;
        if (!canvasCtx) {
            initProjectsCanvas();
        }
        if (!particleAnimId) {
            animateProjectsCanvas();
        }
    }

    function stopProjectsCanvas() {
        if (particleAnimId) {
            cancelAnimationFrame(particleAnimId);
            particleAnimId = null;
        }
    }

    // Expose functions globally for transitions scope
    window.startProjectsCanvas = startProjectsCanvas;
    window.stopProjectsCanvas = stopProjectsCanvas;

    // Run once on load
    attachGlobalSoundEffects();

    // Re-bind dynamically when DOM changes
    const sfxObserver = new MutationObserver(() => {
        attachGlobalSoundEffects();
    });
    sfxObserver.observe(document.body, { childList: true, subtree: true });

    // Interactive Avatar Flip with Telemetry Sound Effects
    let touchFlipTimeout = null;
    let isFlippedByTouch = false;

    document.querySelectorAll('.card-flip-container').forEach(container => {
        container.addEventListener('click', () => {
            const isMobile = window.innerWidth <= 1100 || ('ontouchstart' in window);
            if (!isMobile) {
                if (typeof playFocusSound === 'function') {
                    playFocusSound();
                }
            }
        });

        // Touch Start handler for mobile screens
        container.addEventListener('touchstart', () => {
            if (touchFlipTimeout) {
                clearTimeout(touchFlipTimeout);
                touchFlipTimeout = null;
            }

            container.classList.add('hover-flipped');
            isFlippedByTouch = true;
            
            if (typeof playFocusSound === 'function') {
                playFocusSound();
            }

            // Automatically flip back after 1 second if not untapped (released)
            touchFlipTimeout = setTimeout(() => {
                if (container.classList.contains('hover-flipped')) {
                    container.classList.remove('hover-flipped');
                    if (typeof playFocusSound === 'function') {
                        playFocusSound();
                    }
                }
                isFlippedByTouch = false;
                touchFlipTimeout = null;
            }, 1000); // 1 second
        }, { passive: true });

        // Touch End / Release handler for mobile screens
        const handleTouchEnd = () => {
            if (touchFlipTimeout) {
                clearTimeout(touchFlipTimeout);
                touchFlipTimeout = null;
            }

            if (isFlippedByTouch) {
                container.classList.remove('hover-flipped');
                if (typeof playFocusSound === 'function') {
                    playFocusSound();
                }
                isFlippedByTouch = false;
            }
        };

        container.addEventListener('touchend', handleTouchEnd, { passive: true });
        container.addEventListener('touchcancel', handleTouchEnd, { passive: true });
        
        container.addEventListener('mouseenter', () => {
            const isMobile = window.innerWidth <= 1100 || ('ontouchstart' in window);
            if (!isMobile) {
                if (typeof playGeneralHoverSound === 'function') {
                    playGeneralHoverSound();
                }
            }
        });
    });
});

