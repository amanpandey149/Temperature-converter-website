document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Loader Animation ---
    setTimeout(() => {
        const loader = document.getElementById('loader');
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
    }, 1800);

    // --- 2. DOM Elements ---
    const tempInput = document.getElementById('temp-input');
    const fromUnit = document.getElementById('from-unit');
    const toUnit = document.getElementById('to-unit');
    const convertBtn = document.getElementById('convert-btn');
    const swapBtn = document.getElementById('swap-btn');
    const resultArea = document.getElementById('result-area');
    const resultValue = document.getElementById('result-value');
    const resultUnit = document.getElementById('result-unit');
    const formulaDisplay = document.getElementById('formula-display');
    const errorMsg = document.getElementById('error-msg');
    
    // Premium UI Elements
    const mercury = document.getElementById('mercury');
    const statusIndicator = document.getElementById('status-indicator');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    const themeToggle = document.getElementById('theme-toggle');
    const particlesContainer = document.querySelector('.particles');
    const cursorGlow = document.querySelector('.cursor-glow');

    // --- 3. Dynamic Background Particles ---
    for (let i = 0; i < 35; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = `${Math.random() * 100}vw`;
        const size = Math.random() * 5 + 2; // 2px to 7px
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.animationDuration = `${Math.random() * 6 + 6}s`; // 6s to 12s
        particle.style.animationDelay = `${Math.random() * 5}s`;
        particlesContainer.appendChild(particle);
    }

    // --- 4. Interactive Cursor Glow ---
    document.addEventListener('mousemove', (e) => {
        requestAnimationFrame(() => {
            cursorGlow.style.left = `${e.clientX}px`;
            cursorGlow.style.top = `${e.clientY}px`;
        });
    });

    // --- 5. 3D Tilt Effect on Cards ---
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element.
            const y = e.clientY - rect.top;  // y position within the element.
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate rotation (max 8 degrees for subtlety)
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0)`;
        });
    });

    // --- 6. Button Ripple Effect ---
    const rippleBtns = document.querySelectorAll('.ripple-btn');
    rippleBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            const size = Math.max(rect.width, rect.height) * 2;
            ripple.style.width = `${size}px`;
            ripple.style.height = `${size}px`;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // --- 7. Theme Toggle (Dark/Light) ---
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const icon = themeToggle.querySelector('i');
        if (document.body.classList.contains('light-mode')) {
            icon.classList.replace('fa-sun', 'fa-moon');
        } else {
            icon.classList.replace('fa-moon', 'fa-sun');
        }
    });

    // --- 8. Web Audio API for Sci-Fi Sound Effect ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();

    function playTechSound() {
        if(audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    }

    // --- 9. Core Conversion Logic ---
    
    // Auto convert on typing
    tempInput.addEventListener('input', () => {
        errorMsg.style.display = 'none';
        tempInput.classList.remove('shake');
        if (tempInput.value !== '') {
            convertLogic(false); // false = silent update (no sound/history)
        } else {
            resetDisplay();
        }
    });

    fromUnit.addEventListener('change', () => { if (tempInput.value) convertLogic(false); });
    toUnit.addEventListener('change', () => { if (tempInput.value) convertLogic(false); });

    // Swap button
    swapBtn.addEventListener('click', () => {
        const temp = fromUnit.value;
        fromUnit.value = toUnit.value;
        toUnit.value = temp;
        if (tempInput.value !== '') convertLogic(false);
    });

    // Convert button (Manual trigger adds to history & plays sound)
    convertBtn.addEventListener('click', () => {
        if (tempInput.value === '') {
            showError();
        } else {
            convertLogic(true);
        }
    });

    // Enter key support
    tempInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            if (tempInput.value === '') showError();
            else convertLogic(true);
        }
    });

    function showError() {
        errorMsg.style.display = 'block';
        tempInput.classList.remove('shake');
        void tempInput.offsetWidth; // trigger reflow
        tempInput.classList.add('shake');
    }

    function resetDisplay() {
        resultValue.textContent = '--';
        resultUnit.textContent = '';
        formulaDisplay.textContent = 'Awaiting Input Data...';
        mercury.style.width = '50%';
        statusIndicator.innerHTML = `<i class="fa-solid fa-temperature-half"></i> <span>Ready</span>`;
        statusIndicator.style.color = '#fff';
        statusIndicator.style.borderColor = 'transparent';
        statusIndicator.style.boxShadow = 'none';
        document.documentElement.style.setProperty('--primary-color', '#8b5cf6');
    }

    function convertLogic(manualAction = false) {
        const val = parseFloat(tempInput.value);
        if (isNaN(val)) {
            if(manualAction) showError();
            return;
        }

        const from = fromUnit.value;
        const to = toUnit.value;
        
        let result = 0;
        let formula = '';
        let celsiusEq = 0;

        // Math Logic
        if (from === to) {
            result = val;
            formula = 'No conversion needed';
            celsiusEq = toCelsius(val, from);
        } else if (from === 'celsius') {
            celsiusEq = val;
            if (to === 'fahrenheit') {
                result = (val * 9/5) + 32;
                formula = `${val}°C × (9/5) + 32 = ${result.toFixed(2)}°F`;
            } else if (to === 'kelvin') {
                result = val + 273.15;
                formula = `${val}°C + 273.15 = ${result.toFixed(2)}K`;
            }
        } else if (from === 'fahrenheit') {
            celsiusEq = (val - 32) * 5/9;
            if (to === 'celsius') {
                result = celsiusEq;
                formula = `(${val}°F - 32) × 5/9 = ${result.toFixed(2)}°C`;
            } else if (to === 'kelvin') {
                result = celsiusEq + 273.15;
                formula = `(${val}°F - 32) × 5/9 + 273.15 = ${result.toFixed(2)}K`;
            }
        } else if (from === 'kelvin') {
            celsiusEq = val - 273.15;
            if (to === 'celsius') {
                result = celsiusEq;
                formula = `${val}K - 273.15 = ${result.toFixed(2)}°C`;
            } else if (to === 'fahrenheit') {
                result = celsiusEq * 9/5 + 32;
                formula = `(${val}K - 273.15) × (9/5) + 32 = ${result.toFixed(2)}°F`;
            }
        }

        updateUI(result, getSymbol(to), formula, celsiusEq);

        if (manualAction) {
            playTechSound();
            animateResultBox();
            
            const fromSym = getSymbol(from);
            const toSym = getSymbol(to);
            const formatRes = Number.isInteger(result) ? result : parseFloat(result.toFixed(2));
            addToHistory(`${val}${fromSym} ➔ ${formatRes}${toSym}`);
        }
    }

    function toCelsius(v, unit) {
        if(unit === 'celsius') return v;
        if(unit === 'fahrenheit') return (v - 32) * 5/9;
        if(unit === 'kelvin') return v - 273.15;
        return 0;
    }

    function getSymbol(unit) {
        if (unit === 'celsius') return '°C';
        if (unit === 'fahrenheit') return '°F';
        if (unit === 'kelvin') return 'K';
        return '';
    }

    function updateUI(res, sym, form, cEq) {
        resultValue.textContent = Number.isInteger(res) ? res : parseFloat(res.toFixed(2));
        resultUnit.textContent = sym;
        formulaDisplay.textContent = form;

        // Update Thermometer & Status
        // Range mapping: -30C to 50C -> 0% to 100%
        let percent = ((cEq + 30) / 80) * 100;
        percent = Math.max(0, Math.min(100, percent));
        mercury.style.width = `${percent}%`;

        let icon, text, color;
        if (cEq <= 10) {
            icon = 'fa-snowflake'; text = 'Cold'; color = 'var(--cold-color)';
        } else if (cEq > 10 && cEq < 30) {
            icon = 'fa-sun'; text = 'Warm'; color = 'var(--warm-color)';
        } else {
            icon = 'fa-fire'; text = 'Hot'; color = 'var(--hot-color)';
        }

        statusIndicator.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${text}</span>`;
        statusIndicator.style.color = color;
        statusIndicator.style.borderColor = color;
        statusIndicator.style.boxShadow = `0 0 10px ${color}`;
        
        // Dynamically change root primary color to match temperature vibe!
        document.documentElement.style.setProperty('--primary-color', color);
    }

    function animateResultBox() {
        resultArea.style.transform = 'scale(1.05)';
        resultArea.style.boxShadow = `inset 0 0 20px var(--primary-color), 0 0 30px var(--primary-color)`;
        setTimeout(() => {
            resultArea.style.transform = 'scale(1)';
            resultArea.style.boxShadow = 'none';
        }, 300);
    }

    // --- 10. History Panel Operations ---
    function addToHistory(logText) {
        const li = document.createElement('li');
        li.classList.add('history-item');
        li.innerHTML = `
            <span>${logText}</span>
            <i class="fa-solid fa-check" style="color:var(--primary-color); text-shadow: 0 0 10px var(--primary-color);"></i>
        `;
        historyList.prepend(li);
        
        // Keep history neat (max 8 items)
        if(historyList.children.length > 8) {
            historyList.removeChild(historyList.lastChild);
        }
    }

    clearHistoryBtn.addEventListener('click', () => {
        // Add disappear animation to all items
        const items = historyList.querySelectorAll('.history-item');
        items.forEach(item => {
            item.style.transform = 'translateX(50px)';
            item.style.opacity = '0';
        });
        
        setTimeout(() => {
            historyList.innerHTML = '';
        }, 300);
    });

});
