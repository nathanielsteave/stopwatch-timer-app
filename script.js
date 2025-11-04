document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Elemen DOM Umum ---
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const modeStopwatchBtn = document.getElementById('mode-stopwatch');
    const modeTimerBtn = document.getElementById('mode-timer');
    const stopwatchPanel = document.getElementById('stopwatch-panel');
    const timerPanel = document.getElementById('timer-panel');

    // --- 2. Logika Dark Mode ---
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
        updateDarkModeIcon();
    });

    function loadDarkModePreference() {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        }
        updateDarkModeIcon();
    }

    function updateDarkModeIcon() {
        const icon = darkModeToggle.querySelector('i');
        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }
    
    loadDarkModePreference(); // Panggil saat memuat

    // --- 3. Logika Mode Switcher ---
    modeStopwatchBtn.addEventListener('click', () => {
        switchMode('stopwatch');
    });

    modeTimerBtn.addEventListener('click', () => {
        switchMode('timer');
    });

    function switchMode(mode) {
        if (mode === 'stopwatch') {
            modeStopwatchBtn.classList.add('active');
            modeTimerBtn.classList.remove('active');
            stopwatchPanel.classList.add('active');
            timerPanel.classList.remove('active');
            // Reset timer saat pindah
            resetTimer();
        } else {
            modeStopwatchBtn.classList.remove('active');
            modeTimerBtn.classList.add('active');
            stopwatchPanel.classList.remove('active');
            timerPanel.classList.add('active');
            // Reset stopwatch saat pindah
            resetStopwatch();
        }
    }

    // --- 4. Logika Stopwatch ---
    const stopwatchDisplay = document.getElementById('stopwatch-display');
    const startStopBtn = document.getElementById('stopwatch-start-stop');
    const lapBtn = document.getElementById('stopwatch-lap');
    const lapList = document.getElementById('lap-list');

    let stopwatchInterval = null;
    let stopwatchTime = 0; // dalam milidetik
    let lastLapTime = 0;
    let lapNumber = 1;
    let isStopwatchRunning = false;

    function formatStopwatchTime(timeMs) {
        let date = new Date(timeMs);
        let minutes = String(date.getUTCMinutes()).padStart(2, '0');
        let seconds = String(date.getUTCSeconds()).padStart(2, '0');
        let centiseconds = String(Math.floor(date.getUTCMilliseconds() / 10)).padStart(2, '0');
        // Tambahkan jam jika sudah > 1 jam
        let hours = Math.floor(timeMs / 3600000);
        if (hours > 0) {
            return `${String(hours).padStart(2, '0')}:${minutes}:${seconds}.${centiseconds}`;
        }
        return `${minutes}:${seconds}.${centiseconds}`;
    }

    function updateStopwatch() {
        stopwatchTime += 10;
        stopwatchDisplay.textContent = formatStopwatchTime(stopwatchTime);
    }

    function startStopStopwatch() {
        if (isStopwatchRunning) {
            // Stop
            clearInterval(stopwatchInterval);
            isStopwatchRunning = false;
            startStopBtn.innerHTML = '<i class="fas fa-play"></i>';
            startStopBtn.classList.remove('stop');
            startStopBtn.classList.add('start');
            
            // Ganti tombol Lap menjadi Reset
            lapBtn.innerHTML = '<i class="fas fa-redo"></i>';
        } else {
            // Start
            stopwatchInterval = setInterval(updateStopwatch, 10);
            isStopwatchRunning = true;
            startStopBtn.innerHTML = '<i class="fas fa-pause"></i>';
            startStopBtn.classList.remove('start');
            startStopBtn.classList.add('stop');
            
            // Aktifkan dan set tombol Lap
            lapBtn.disabled = false;
            lapBtn.innerHTML = '<i class="fas fa-flag"></i>';
        }
    }

    function resetStopwatch() {
        clearInterval(stopwatchInterval);
        isStopwatchRunning = false;
        stopwatchTime = 0;
        lastLapTime = 0;
        lapNumber = 1;
        stopwatchDisplay.textContent = "00:00:00.00";
        lapList.innerHTML = ""; // Kosongkan list
        startStopBtn.innerHTML = '<i class="fas fa-play"></i>';
        startStopBtn.classList.remove('stop');
        startStopBtn.classList.add('start');
        lapBtn.innerHTML = '<i class="fas fa-flag"></i>';
        lapBtn.disabled = true;
    }

    function recordLap() {
        if (!isStopwatchRunning) {
            // Jika stopwatch di-pause, ini adalah tombol Reset
            resetStopwatch();
            return;
        }

        const currentLapTime = stopwatchTime - lastLapTime;
        const totalTime = stopwatchTime;
        
        const li = document.createElement('li');
        li.innerHTML = `
            <span>Lap ${lapNumber}</span>
            <span class="lap-time">${formatStopwatchTime(totalTime)}</span>
        `;
        // <span class="lap-diff">+ ${formatStopwatchTime(currentLapTime)}</span>
        
        lapList.prepend(li); // Tambahkan lap baru di atas
        
        lastLapTime = stopwatchTime;
        lapNumber++;
    }

    startStopBtn.addEventListener('click', startStopStopwatch);
    lapBtn.addEventListener('click', recordLap);

    // --- 5. Logika Timer ---
    const timerInputsContainer = document.getElementById('timer-inputs');
    const timerDisplay = document.getElementById('timer-display');
    const timerStartStopBtn = document.getElementById('timer-start-stop');
    const timerResetBtn = document.getElementById('timer-reset');
    
    const hoursInput = document.getElementById('timer-hours');
    const minutesInput = document.getElementById('timer-minutes');
    const secondsInput = document.getElementById('timer-seconds');
    
    let timerInterval = null;
    let totalSeconds = 0;
    let isTimerRunning = false;
    let audioContext; // Untuk alarm

    // Fungsi untuk memformat input (05, 09, dll)
    function formatInput(e) {
        if (e.target.value.length > 2) {
            e.target.value = e.target.value.slice(0, 2);
        }
        if (e.target.id === 'timer-minutes' || e.target.id === 'timer-seconds') {
            if (parseInt(e.target.value) > 59) e.target.value = "59";
        }
    }
    function padInput(e) {
        if (e.target.value) {
            e.target.value = String(e.target.value).padStart(2, '0');
        } else {
            e.target.value = "00";
        }
    }
    
    hoursInput.addEventListener('input', formatInput);
    minutesInput.addEventListener('input', formatInput);
    secondsInput.addEventListener('input', formatInput);
    hoursInput.addEventListener('blur', padInput);
    minutesInput.addEventListener('blur', padInput);
    secondsInput.addEventListener('blur', padInput);

    function formatTimerTime(sec) {
        let hours = Math.floor(sec / 3600);
        sec %= 3600;
        let minutes = Math.floor(sec / 60);
        let seconds = sec % 60;
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function updateTimer() {
        if (totalSeconds > 0) {
            totalSeconds--;
            timerDisplay.textContent = formatTimerTime(totalSeconds);
        } else {
            // Timer selesai
            clearInterval(timerInterval);
            isTimerRunning = false;
            playTimerEndSound();
            resetTimer();
            alert("Timer Selesai!"); // Fallback jika audio gagal
        }
    }

    function startStopTimer() {
        if (isTimerRunning) {
            // Pause
            clearInterval(timerInterval);
            isTimerRunning = false;
            timerStartStopBtn.innerHTML = '<i class="fas fa-play"></i>';
            timerStartStopBtn.classList.remove('stop');
            timerStartStopBtn.classList.add('start');
        } else {
            // Start atau Resume
            if (totalSeconds === 0) {
                // Ambil nilai dari input jika baru mulai
                totalSeconds = (parseInt(hoursInput.value) * 3600) +
                               (parseInt(minutesInput.value) * 60) +
                               parseInt(secondsInput.value);
            }

            if (totalSeconds <= 0) return; // Jangan mulai jika 0

            timerInputsContainer.style.display = 'none';
            timerDisplay.style.display = 'block';
            timerDisplay.textContent = formatTimerTime(totalSeconds);
            
            timerInterval = setInterval(updateTimer, 1000);
            isTimerRunning = true;
            timerStartStopBtn.innerHTML = '<i class="fas fa-pause"></i>';
            timerStartStopBtn.classList.remove('start');
            timerStartStopBtn.classList.add('stop');
        }
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isTimerRunning = false;
        totalSeconds = 0;
        
        // Reset tampilan
        timerInputsContainer.style.display = 'flex';
        timerDisplay.style.display = 'none';
        
        // Reset tombol
        timerStartStopBtn.innerHTML = '<i class="fas fa-play"></i>';
        timerStartStopBtn.classList.remove('stop');
        timerStartStopBtn.classList.add('start');
        
        // Reset nilai input (opsional, bisa dibiarkan)
        // hoursInput.value = "00";
        // minutesInput.value = "05";
        // secondsInput.value = "00";
    }
    
    timerStartStopBtn.addEventListener('click', startStopTimer);
    timerResetBtn.addEventListener('click', resetTimer);
    
    // Fungsi Alarm (Web Audio API)
    function playTimerEndSound() {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.type = 'sine'; // Gelombang sinus
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // Frekuensi (A5)
            gainNode.gain.setValueAtTime(0.5, audioContext.currentTime); // Volume

            oscillator.start(audioContext.currentTime);
            // Mainkan selama 0.5 detik
            oscillator.stop(audioContext.currentTime + 0.5);
            
            // Cleanup
            oscillator.onended = () => {
                audioContext.close();
            };
        } catch (e) {
            console.error("Web Audio API tidak didukung atau gagal.", e);
        }
    }

});
