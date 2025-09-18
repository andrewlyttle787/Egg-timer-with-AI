// --- Egg Progress Drawing ---
function drawEggProgress(percent, finished) {
	const eggSVG = document.getElementById('eggProgressSVG');
	if (!eggSVG) return;
	let cracks = '';
	let highlight = '<ellipse cx="60" cy="90" rx="18" ry="10" fill="#fff" opacity="0.5"/>';
	if (!finished) {
		// Jagged cracks, more intervals
		const crackDefs = [
			// Each array is a jagged polyline for a crack
			["120,140 110,150 100,160 90,170 80,180 70,170 60,160 50,150 40,140"],
			["80,60 82,80 78,100 80,120 82,140 80,180"],
			["56,104 60,110 70,112 80,114 90,112 100,110 104,104"],
			["100,80 110,100 120,120 110,140 100,160"],
			["60,80 50,100 40,120 50,140 60,160"],
			["80,120 85,130 90,140 95,150 100,160"],
			["80,120 75,130 70,140 65,150 60,160"]
		];
		// Add cracks at more frequent intervals
		let crackCount = Math.floor(percent * crackDefs.length);
		for (let i = 0; i < crackCount; i++) {
			cracks += `<polyline points="${crackDefs[i]}" stroke="#bfc9d1" stroke-width="3" fill="none" />`;
		}
	}
	let yolk = finished ? '<ellipse cx="80" cy="180" rx="28" ry="16" fill="#f7e7b7"/>' : '';
	eggSVG.innerHTML = `<svg viewBox="0 0 160 240"><ellipse cx="80" cy="120" rx="64" ry="96" fill="url(#eggShade)" stroke="#e3e7ed" stroke-width="4"/>${highlight}${cracks}${yolk}<defs><radialGradient id="eggShade" cx="60%" cy="40%" r="70%"><stop offset="0%" stop-color="#fffbe6"/><stop offset="80%" stop-color="#f4f6fb"/><stop offset="100%" stop-color="#e3e7ed"/></radialGradient></defs></svg>`;
}
// Auto-populate timer history on page load
window.addEventListener('DOMContentLoaded', () => {
	if (historyList && historyList.children.length === 0) {
		const now = new Date();
		for (let i = 0; i < 3; i++) {
			const fakeDate = new Date(now.getTime() - (i * 3600 * 1000));
			const dateStr = fakeDate.toLocaleDateString();
			const timeStr = fakeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
			const durationStr = formatTime(120 + i * 60);
			const entry = document.createElement('li');
			entry.style.display = 'flex';
			entry.style.gap = '18px';
			entry.style.alignItems = 'center';
			entry.innerHTML = `<span style="min-width:90px;color:#2193b0;">${dateStr}</span><span style="min-width:80px;color:#2d3a4a;">${timeStr}</span><span style="min-width:70px;color:#2193b0;">${durationStr}</span>`;
			historyList.appendChild(entry);
		}
	}
});
// --- Step 9: Multiple Timers & History ---
const multiTimersSection = document.getElementById('multiTimers');
const timerHistorySection = document.getElementById('timerHistory');
const historyList = document.getElementById('historyList');

let multiTimers = [];
let timerHistory = [];

function addNewTimer(durationSeconds) {
	let isRunning = false;
	let isBeeping = false;

	// Pause/Stop button
	const pauseStopBtn = document.createElement('button');
	pauseStopBtn.textContent = 'Pause';
	pauseStopBtn.className = 'preset-btn';
	pauseStopBtn.onclick = () => {
		if (isBeeping) {
			isBeeping = false;
			pauseStopBtn.textContent = 'Pause';
			clearInterval(beepInterval);
			beepInterval = null;
			return;
		}
		if (!isRunning) return;
		clearInterval(interval);
		interval = null;
		isRunning = false;
		pauseStopBtn.textContent = 'Pause';
	};
	// Remove button
	const removeBtn = document.createElement('button');
	removeBtn.textContent = '✕';
	removeBtn.className = 'remove-timer-btn';
	removeBtn.setAttribute('aria-label', 'Remove timer');
	removeBtn.style.position = 'absolute';
	removeBtn.style.top = '6px';
	removeBtn.style.left = '6px';
	removeBtn.style.background = 'transparent';
	removeBtn.style.border = 'none';
	removeBtn.style.color = '#2193b0';
	removeBtn.style.fontSize = '1.1em';
	removeBtn.style.cursor = 'pointer';
	removeBtn.style.zIndex = '2';
	removeBtn.onclick = () => {
		multiTimersSection.removeChild(timerBox);
		multiTimers = multiTimers.filter(t => t.id !== timerId);
	};

	const timerId = Date.now() + Math.random();
	const timerBox = document.createElement('div');
	timerBox.className = 'multi-timer-box';
	let remaining = durationSeconds;
	let interval = null;

	// Custom duration input
	const durationInput = document.createElement('input');
	durationInput.type = 'number';
	durationInput.min = '1';
	durationInput.value = durationSeconds;
	durationInput.style.width = '70px';
	durationInput.style.marginBottom = '8px';
	durationInput.setAttribute('aria-label', 'Set timer duration (seconds)');

	durationInput.addEventListener('input', () => {
		remaining = Math.max(1, parseInt(durationInput.value, 10) || 1);
		display.textContent = formatTime(remaining);
	});

	// Sound toggle
	const soundToggle = document.createElement('input');
	soundToggle.type = 'checkbox';
	soundToggle.checked = true;
	soundToggle.id = `soundToggle-${timerId}`;
	const soundLabel = document.createElement('label');
	soundLabel.htmlFor = soundToggle.id;
	soundLabel.textContent = 'Sound On';
	soundLabel.style.marginLeft = '6px';
	soundLabel.style.fontSize = '0.95em';
	soundLabel.style.color = '#2193b0';

	const display = document.createElement('div');
	display.textContent = formatTime(remaining);
	display.style.fontWeight = 'bold';
	display.style.fontSize = '1.3rem';
	display.style.marginBottom = '8px';

	const startBtn = document.createElement('button');
	startBtn.textContent = 'Start';
	startBtn.className = 'preset-btn';
	startBtn.onclick = () => {
		if (interval) return;
		const timerDuration = Math.max(1, parseInt(durationInput.value, 10) || 1);
		let startedAt = timerDuration;
		isRunning = true;
		pauseStopBtn.textContent = 'Pause';
		interval = setInterval(() => {
			if (remaining > 0) {
				remaining--;
				display.textContent = formatTime(remaining);
			} else {
				clearInterval(interval);
				interval = null;
				isRunning = false;
				display.textContent = 'Done!';
				logTimerHistory(startedAt);
				if (soundToggle.checked) {
					isBeeping = true;
					beepInterval = setInterval(() => {
						playFancyBeep();
					}, 700);
					pauseStopBtn.textContent = 'Stop';
				}
			}
		}, 1000);
	};

	const resetBtn = document.createElement('button');
	resetBtn.textContent = 'Reset';
	resetBtn.className = 'preset-btn';
	resetBtn.onclick = () => {
		clearInterval(interval);
		interval = null;
		isRunning = false;
		isBeeping = false;
		if (beepInterval) {
			clearInterval(beepInterval);
			beepInterval = null;
		}
		pauseStopBtn.textContent = 'Pause';
		remaining = Math.max(1, parseInt(durationInput.value, 10) || 1);
		display.textContent = formatTime(remaining);
	};

	timerBox.style.position = 'relative';
	// Match main timer border style
	timerBox.style.borderRadius = '18px';
	timerBox.style.borderWidth = '2px';
	timerBox.style.borderStyle = 'solid';
	timerBox.style.borderColor = getComputedStyle(document.getElementById('app')).borderColor;
	// Set initial theme
	const theme = themeSelect.value;
	if (theme === 'dark') {
		timerBox.classList.add('dark');
	} else {
		timerBox.classList.remove('dark');
	}
	timerBox.appendChild(removeBtn);
	timerBox.appendChild(durationInput);
	timerBox.appendChild(soundToggle);
	timerBox.appendChild(soundLabel);
	timerBox.appendChild(display);
	timerBox.appendChild(startBtn);
	timerBox.appendChild(pauseStopBtn);
	timerBox.appendChild(resetBtn);
	multiTimersSection.appendChild(timerBox);
	multiTimers.push({ id: timerId, duration: durationSeconds });
}

function logTimerHistory(durationSeconds) {
	const entry = document.createElement('li');
	const finishedDate = new Date();
	const dateStr = finishedDate.toLocaleDateString();
	const timeStr = finishedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
	const durationStr = formatTime(durationSeconds);
	entry.style.display = 'flex';
	entry.style.gap = '18px';
	entry.style.alignItems = 'center';
	entry.innerHTML = `<span style="min-width:90px;color:#2193b0;">${dateStr}</span><span style="min-width:80px;color:#2d3a4a;">${timeStr}</span><span style="min-width:70px;color:#2193b0;">${durationStr}</span>`;
	historyList.appendChild(entry);
	timerHistory.push({ finished: finishedDate, duration: durationSeconds });
}

// Add timer using the dedicated button in the side panel
const addTimerBtn = document.getElementById('addTimerBtn');
if (addTimerBtn) {
	addTimerBtn.onclick = () => {
		const duration = parseInt(durationInput.value, 10) || 60;
		addNewTimer(duration);
	};
}
// Settings panel logic
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const volumeRange = document.getElementById('volumeRange');
const themeSelect = document.getElementById('themeSelect');

settingsBtn.addEventListener('click', () => {
	settingsModal.style.display = 'flex';
	// Focus trap: focus first input in modal
	setTimeout(() => {
		document.getElementById('volumeRange').focus();
	}, 100);
	document.body.classList.add('modal-open');
});
closeSettingsBtn.addEventListener('click', () => {
	settingsModal.style.display = 'none';
	document.body.classList.remove('modal-open');
	settingsBtn.focus();
});
// Accessibility: close modal with Escape key
document.addEventListener('keydown', (e) => {
	if (settingsModal.style.display === 'flex' && e.key === 'Escape') {
		settingsModal.style.display = 'none';
		document.body.classList.remove('modal-open');
		settingsBtn.focus();
	}
});
// Accessibility: tab order for main controls
['startBtn', 'pauseStopBtn', 'resetBtn', 'settingsBtn', 'closeSettingsBtn'].forEach(id => {
	const el = document.getElementById(id);
	if (el) el.setAttribute('tabindex', '0');
});

// Sound volume control
let beepVolume = 1;
volumeRange.addEventListener('input', () => {
	beepVolume = parseFloat(volumeRange.value);
});

// Theme control
themeSelect.addEventListener('change', () => {
	const appEl = document.getElementById('app');
	const sidePanel = document.getElementById('sidePanel');
	const multiTimerBoxes = document.querySelectorAll('.multi-timer-box');
	const timerHistorySection = document.getElementById('timerHistory');
	if (themeSelect.value === 'dark') {
		document.body.style.background = '#222';
		appEl.style.background = '#333';
		appEl.style.color = '#fff';
		settingsModal.classList.add('dark');
		if (sidePanel) sidePanel.classList.add('dark');
		if (timerHistorySection) timerHistorySection.classList.add('dark');
		multiTimerBoxes.forEach(box => box.classList.add('dark'));
	} else {
		document.body.style.background = 'linear-gradient(135deg, #f7b733 0%, #fc4a1a 100%)';
		appEl.style.background = 'rgba(255,255,255,0.95)';
		appEl.style.color = '#222';
		settingsModal.classList.remove('dark');
		if (sidePanel) sidePanel.classList.remove('dark');
		if (timerHistorySection) timerHistorySection.classList.remove('dark');
		multiTimerBoxes.forEach(box => box.classList.remove('dark'));
	}
});

// Update playFancyBeep to use beepVolume
function playFancyBeep() {
	if (isBeeping) return;
	isBeeping = true;
	let pulse = true;
	beepInterval = setInterval(() => {
		const ctx = new (window.AudioContext || window.webkitAudioContext)();
		const oscillator = ctx.createOscillator();
		const gain = ctx.createGain();
		oscillator.type = 'square';
		// Rapid pulsing beep, higher pitch
		oscillator.frequency.setValueAtTime(pulse ? 1800 : 1200, ctx.currentTime);
		pulse = !pulse;
		gain.gain.value = beepVolume * 0.9;
		oscillator.connect(gain);
		gain.connect(ctx.destination);
		oscillator.start();
		setTimeout(() => {
			oscillator.stop();
			ctx.close();
		}, 180);
	}, 220);
}
// Preset buttons logic
document.querySelectorAll('.preset-btn').forEach(btn => {
	btn.addEventListener('click', () => {
		const seconds = parseInt(btn.getAttribute('data-seconds'), 10);
		durationInput.value = seconds;
		remaining = seconds;
		updateDisplay();
		resetTimer();
	});
});
const soundToggle = document.getElementById('soundToggle');

function playFancyBeep() {
	// Play a short beep every 500ms until stopped
	if (isBeeping) return;
	isBeeping = true;
	beepInterval = setInterval(() => {
		const ctx = new (window.AudioContext || window.webkitAudioContext)();
		const oscillator = ctx.createOscillator();
		oscillator.type = 'triangle';
		oscillator.frequency.setValueAtTime(1200, ctx.currentTime);
		oscillator.connect(ctx.destination);
		oscillator.start();
		setTimeout(() => {
			oscillator.stop();
			ctx.close();
		}, 250);
	}, 500);
}

function stopBeep() {
	if (beepInterval) clearInterval(beepInterval);
	beepInterval = null;
	isBeeping = false;
}

// Step 1 & 2: Setup and UI logic
const durationInput = document.getElementById('duration');
const countdownDisplay = document.getElementById('countdown');
const progressBar = document.getElementById('progressBar');
const appContainer = document.getElementById('app');
const startBtn = document.getElementById('startBtn');
const pauseStopBtn = document.getElementById('pauseStopBtn');
const resetBtn = document.getElementById('resetBtn');

// Custom Preset Logic
const customPresetNameInput = document.getElementById('customPresetName');
const savePresetBtn = document.getElementById('savePresetBtn');
const customPresetsContainer = document.getElementById('customPresets');

function getCurrentTimerSeconds() {
	// Try to get the current timer value from input or display
	// Always use the value in the input field
	const durationInput = document.getElementById('duration');
	if (durationInput && durationInput.value && durationInput.value.trim() !== '') {
		let val = Number(durationInput.value.trim());
		if (!isNaN(val) && val > 0) {
			return Math.floor(val);
		}
	}
	return null;
}

function loadCustomPresets() {
	const presets = JSON.parse(localStorage.getItem('customPresets') || '[]');
	customPresetsContainer.innerHTML = '';
	presets.forEach((preset, idx) => {
		const btn = document.createElement('button');
		btn.className = 'preset-btn';
		btn.textContent = `${preset.name} (${Math.floor(preset.seconds/60)}:${String(preset.seconds%60).padStart(2,'0')})`;
		btn.dataset.seconds = preset.seconds;
		btn.title = 'Click to set timer';
		btn.onclick = () => {
			setTimer(preset.seconds);
		};
		// Add delete button
		const delBtn = document.createElement('span');
		delBtn.textContent = '✕';
		delBtn.className = 'delete-preset-btn';
		delBtn.title = 'Delete preset';
		delBtn.style.marginLeft = '6px';
		delBtn.style.cursor = 'pointer';
		delBtn.style.color = '#fc4a1a';
		delBtn.onclick = (e) => {
			e.stopPropagation();
			deleteCustomPreset(idx);
		};
		btn.appendChild(delBtn);
		customPresetsContainer.appendChild(btn);
	});
}

function saveCustomPreset() {
	const name = customPresetNameInput.value.trim();
	if (!name) {
		alert('Please enter a name for your preset.');
		return;
	}
	const seconds = getCurrentTimerSeconds();
	if (seconds === null || isNaN(seconds) || seconds <= 0) {
		alert('Please enter a valid number of seconds (greater than 0) in the timer input field before saving.');
		return;
	}
	let presets = JSON.parse(localStorage.getItem('customPresets') || '[]');
	if (presets.some(p => p.name.toLowerCase() === name.toLowerCase())) {
		alert('A preset with this name already exists.');
		return;
	}
	presets.push({ name, seconds });
	localStorage.setItem('customPresets', JSON.stringify(presets));
	customPresetNameInput.value = '';
	// Do NOT clear durationInput.value
	loadCustomPresets();
}

function deleteCustomPreset(idx) {
	let presets = JSON.parse(localStorage.getItem('customPresets') || '[]');
	presets.splice(idx, 1);
	localStorage.setItem('customPresets', JSON.stringify(presets));
	loadCustomPresets();
}

savePresetBtn.addEventListener('click', saveCustomPreset);
window.addEventListener('DOMContentLoaded', loadCustomPresets);

function formatTime(seconds) {
	const min = Math.floor(seconds / 60).toString().padStart(2, '0');
	const sec = (seconds % 60).toString().padStart(2, '0');
	return `${min}:${sec}`;
}

let timer = null;
let beepInterval = null;
let remaining = parseInt(durationInput.value, 10) || 1;
let isRunning = false;
let isBeeping = false;

function updateDisplay() {
	countdownDisplay.textContent = formatTime(remaining);
	// Progress bar logic
	if (progressBar) {
		let total = parseInt(durationInput.value, 10) || 1;
		let percent = Math.max(0, Math.min(100, ((total - remaining) / total) * 100));
		progressBar.style.width = `${percent}%`;
		// Egg progress drawing
		drawEggProgress(percent / 100, false);
	}
	// Remove visual alert if not finished
	if (appContainer) {
		appContainer.classList.remove('timer-finished');
	}
}

function startTimer() {
	if (isRunning) return;
	isRunning = true;
	pauseStopBtn.textContent = 'Pause';
	timer = setInterval(() => {
		if (remaining > 0) {
			remaining--;
			updateDisplay();
		} else {
			clearInterval(timer);
			isRunning = false;
			if (soundToggle.checked) {
				playFancyBeep();
			}
			pauseStopBtn.textContent = 'Stop';
			// Visual alert: flashing effect
			if (appContainer) {
				appContainer.classList.add('timer-finished');
			}
			// Draw raw egg when finished
			drawEggProgress(1, true);
		}
	}, 1000);
}

function pauseOrStop() {
	if (isBeeping) {
		stopBeep();
		pauseStopBtn.textContent = 'Pause';
		return;
	}
	if (!isRunning) return;
	clearInterval(timer);
	isRunning = false;
}

function resetTimer() {
	clearInterval(timer);
	stopBeep();
	isRunning = false;
	remaining = parseInt(durationInput.value, 10) || 1;
	updateDisplay();
	pauseStopBtn.textContent = 'Pause';
}

startBtn.addEventListener('click', startTimer);
pauseStopBtn.addEventListener('click', pauseOrStop);
resetBtn.addEventListener('click', resetTimer);

durationInput.addEventListener('input', () => {
	// Only update remaining if not saving preset
	if (document.activeElement === durationInput) {
		remaining = Math.max(1, parseInt(durationInput.value, 10) || 1);
		updateDisplay();
	}
});

// Initialize display
updateDisplay();
