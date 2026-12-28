// Portfolio Core Logic & Micro-Interactions

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // 2. Theme Switcher with View Transitions API (Arjun Ingole style)
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;

  // Always open in light mode; the toggle still switches themes for this visit.
  htmlRoot.classList.remove('dark');

  themeToggleBtn.addEventListener('click', (e) => {
    const isDark = htmlRoot.classList.contains('dark');
    
    // Check if View Transitions API is supported
    if (document.startViewTransition) {
      const x = e.clientX ?? window.innerWidth / 2;
      const y = e.clientY ?? 0;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        if (isDark) {
          htmlRoot.classList.remove('dark');
        } else {
          htmlRoot.classList.add('dark');
        }
      });

      transition.ready.then(() => {
        const clipPath = [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ];
        document.documentElement.animate(
          {
            clipPath: clipPath
          },
          {
            duration: 450,
            easing: 'ease-out',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      });
    } else {
      // Fallback
      if (isDark) {
        htmlRoot.classList.remove('dark');
      } else {
        htmlRoot.classList.add('dark');
      }
    }
  });

  // 3. Toast Notification Utility
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  let toastTimeout;

  function showToast(message = 'Copied to clipboard!') {
    if (!toast) return;
    toastMessage.textContent = message;
    toast.classList.remove('translate-y-[-100px]', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('translate-y-[-100px]', 'opacity-0');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2400);
  }

  // 5. 1-Click Copy Email Button (Arjun & Nikhil style)
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'shrvn46@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard! ✓`);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied ${email} to clipboard! ✓`);
      }
    });
  }

  // 9. Live Dynamic City Clock (Nikhil & Arjun style)
  const liveClock = document.getElementById('live-clock');
  function updateLiveClock() {
    if (!liveClock) return;
    const now = new Date();
    // Indian Standard Time (IST)
    const timeString = now.toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    liveClock.textContent = timeString;
  }
  updateLiveClock();
  setInterval(updateLiveClock, 1000);

  // 10. Shared visitor counter (one count per browser session)
  const visitorCountEl = document.getElementById('visitor-count');
  if (visitorCountEl) {
    const counterKey = 'shravan-choudhary-portfolio-visitors-2026';
    const counterMode = sessionStorage.getItem('portfolio_counter_counted') === 'true' ? 'get' : 'hit';
    const counterUrl = `https://countapi.mileshilliard.com/api/v1/${counterMode}/${counterKey}`;

    fetch(counterUrl, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(async (response) => {
        const data = await response.json();
        const count = Number(data.value);
        if (!response.ok || !Number.isFinite(count)) throw new Error('Visitor counter unavailable');
        visitorCountEl.textContent = `#${count.toLocaleString()}`;
        if (counterMode === 'hit') sessionStorage.setItem('portfolio_counter_counted', 'true');
      })
      .catch(() => {
        visitorCountEl.textContent = '#—';
        visitorCountEl.title = 'Visitor count is temporarily unavailable';
      });
  }

  // 11. Command Palette (Cmd + K / Ctrl + K)
  const cmdPaletteBackdrop = document.getElementById('command-palette-backdrop');
  const cmdPaletteModal = document.getElementById('command-palette-modal');
  const cmdInput = document.getElementById('command-input');
  const cmdList = document.getElementById('command-list');
  const openCmdBtn = document.getElementById('open-command-palette-btn');

  const commands = [
    { id: 'nav-experience', title: 'Go to Production Experience', category: 'Navigation', icon: 'briefcase', action: () => scrollToSection('experience') },
    { id: 'nav-projects', title: 'Go to Featured Projects', category: 'Navigation', icon: 'folder-git-2', action: () => scrollToSection('projects') },
    { id: 'nav-skills', title: 'Go to Technical Skills', category: 'Navigation', icon: 'cpu', action: () => scrollToSection('skills') },
    { id: 'nav-game', title: 'Play "wrackshrvn" Game', category: 'Navigation', icon: 'gamepad-2', action: () => scrollToSection('game') },
    { id: 'act-resume', title: 'View / Download Resume (PDF)', category: 'Actions', icon: 'file-text', action: () => window.open('assets/resume.pdf', '_blank') },
    { id: 'act-email', title: 'Copy Email (shrvn46@gmail.com)', category: 'Actions', icon: 'copy', action: () => copyEmail() },
    { id: 'act-theme', title: 'Toggle Theme (Dark / Light)', category: 'Actions', icon: 'sun-moon', action: () => toggleTheme() },
    { id: 'soc-github', title: 'Open GitHub Profile (@shrvn46)', category: 'Socials', icon: 'github', action: () => window.open('https://github.com/shrvn46', '_blank') },
    { id: 'soc-linkedin', title: 'Open LinkedIn Profile (@shrvn46)', category: 'Socials', icon: 'linkedin', action: () => window.open('https://linkedin.com/in/shrvn46', '_blank') }
  ];

  let selectedIndex = 0;
  let filteredCommands = [...commands];

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function copyEmail() {
    navigator.clipboard.writeText('shrvn46@gmail.com').then(() => {
      showToast('Copied shrvn46@gmail.com to clipboard! ✓');
    });
  }

  function toggleTheme() {
    if (themeToggleBtn) themeToggleBtn.click();
  }

  function openCommandPalette() {
    if (!cmdPaletteBackdrop) return;
    cmdPaletteBackdrop.classList.remove('hidden');
    requestAnimationFrame(() => {
      cmdPaletteBackdrop.classList.remove('opacity-0');
      cmdPaletteModal.classList.remove('scale-95');
      cmdPaletteModal.classList.add('scale-100');
    });
    cmdInput.value = '';
    filteredCommands = [...commands];
    selectedIndex = 0;
    renderCommands();
    setTimeout(() => cmdInput.focus(), 50);
  }

  function closeCommandPalette() {
    if (!cmdPaletteBackdrop) return;
    cmdPaletteBackdrop.classList.add('opacity-0');
    cmdPaletteModal.classList.remove('scale-100');
    cmdPaletteModal.classList.add('scale-95');
    setTimeout(() => {
      cmdPaletteBackdrop.classList.add('hidden');
    }, 200);
  }

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (filteredCommands.length === 0) {
      cmdList.innerHTML = `<div class="p-4 text-center text-paper-dim dark:text-obsidian-dim text-xs">No matching commands found.</div>`;
      return;
    }

    filteredCommands.forEach((cmd, idx) => {
      const item = document.createElement('div');
      const isSelected = idx === selectedIndex;
      item.className = `flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ${
        isSelected 
          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-300 font-semibold' 
          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
      }`;
      item.innerHTML = `
        <div class="flex items-center gap-2.5">
          <i data-lucide="${cmd.icon}" class="w-4 h-4 opacity-75"></i>
          <span>${cmd.title}</span>
        </div>
        <span class="text-[10px] uppercase font-mono tracking-wider opacity-50">${cmd.category}</span>
      `;
      item.addEventListener('mouseenter', () => {
        selectedIndex = idx;
        renderCommands();
      });
      item.addEventListener('click', () => {
        closeCommandPalette();
        cmd.action();
      });
      cmdList.appendChild(item);
    });

    if (window.lucide) {
      lucide.createIcons();
    }
  }

  if (openCmdBtn) {
    openCmdBtn.addEventListener('click', openCommandPalette);
  }

  if (cmdPaletteBackdrop) {
    cmdPaletteBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdPaletteBackdrop) closeCommandPalette();
    });
  }

  document.addEventListener('keydown', (e) => {
    // Open / Close with Cmd+K or Ctrl+K
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPaletteBackdrop.classList.contains('hidden')) {
        openCommandPalette();
      } else {
        closeCommandPalette();
      }
      return;
    }

    // When palette is open
    if (cmdPaletteBackdrop && !cmdPaletteBackdrop.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCommandPalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % filteredCommands.length;
        renderCommands();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
        renderCommands();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          const action = filteredCommands[selectedIndex].action;
          closeCommandPalette();
          action();
        }
      }
    }
  });

  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      filteredCommands = commands.filter(c => 
        c.title.toLowerCase().includes(q) || 
        c.category.toLowerCase().includes(q)
      );
      selectedIndex = 0;
      renderCommands();
    });
  }

  const bugHoles = document.querySelectorAll('.bug-hole');
  const bugScoreEl = document.getElementById('bug-score');
  const bugBestEl = document.getElementById('bug-best');
  const bugTimerEl = document.getElementById('bug-timer');
  const bugProgressBar = document.getElementById('bug-progress-bar');
  const bugStartBtn = document.getElementById('bug-start-btn');
  const bugShareBtn = document.getElementById('bug-share-btn');
  const bugStatusEl = document.getElementById('bug-status');

  let bugScore = 0;
  let bugBest = parseInt(localStorage.getItem('wrackshrvn_best') || localStorage.getItem('squash_bug_best') || '0', 10);
  let bugActiveIndex = -1;
  let isGameRunning = false;
  let bugGameInterval = null;
  let bugHopInterval = null;

  if (bugBestEl) bugBestEl.textContent = bugBest;

  const DEFAULT_HOLE_CLASS = 'bug-hole rounded-full bg-[#E5E9F0] dark:bg-zinc-800 border border-slate-300/60 dark:border-zinc-700 flex items-center justify-center transition-all duration-100 select-none cursor-pointer hover:scale-105 active:scale-95 focus:outline-none';
  const ACTIVE_BUG_CLASS = 'bug-hole rounded-full overflow-hidden border border-slate-300/60 dark:border-zinc-700 flex items-center justify-center transition-all duration-100 select-none cursor-pointer scale-105 shadow-md focus:outline-none';

  function resetHoleStyles() {
    bugHoles.forEach((h) => {
      h.className = DEFAULT_HOLE_CLASS;
      h.innerHTML = '';
    });
  }

  function spawnBug() {
    if (!isGameRunning || bugHoles.length === 0) return;
    resetHoleStyles();

    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * bugHoles.length);
    } while (nextIndex === bugActiveIndex && bugHoles.length > 1);

    bugActiveIndex = nextIndex;
    const targetHole = bugHoles[bugActiveIndex];
    if (targetHole) {
      targetHole.className = ACTIVE_BUG_CLASS;
      targetHole.innerHTML = '<img src="assets/profile.jpg" alt="Shravan" class="w-full h-full object-cover object-[center_20%] pointer-events-none select-none transition-transform duration-75">';
    }
  }

  function onHoleClicked(index) {
    if (!isGameRunning) {
      return; // Holes only register hits during active gameplay; never auto-start
    }

    const clickedHole = bugHoles[index];
    if (!clickedHole) return;

    if (index === bugActiveIndex) {
      // Hit Shravan!
      bugScore++;
      bugScoreEl.textContent = bugScore;
      if (bugScore > bugBest) {
        bugBest = bugScore;
        bugBestEl.textContent = bugBest;
        localStorage.setItem('wrackshrvn_best', bugBest.toString());
      }

      clickedHole.classList.add('scale-75', 'rotate-12');
      setTimeout(() => {
        clickedHole.classList.remove('scale-75', 'rotate-12');
        spawnBug();
      }, 70);

      clearInterval(bugHopInterval);
      bugHopInterval = setInterval(spawnBug, 800);
    } else {
      // Missed hole
      clickedHole.classList.add('shake-miss');
      setTimeout(() => clickedHole.classList.remove('shake-miss'), 200);
    }
  }

  bugHoles.forEach((hole, idx) => {
    hole.addEventListener('click', () => onHoleClicked(idx));
  });

  function startBugGame() {
    if (isGameRunning) return;
    isGameRunning = true;
    bugScore = 0;
    bugScoreEl.textContent = '0';
    bugTimerEl.textContent = '30s';
    bugProgressBar.style.width = '100%';
    bugStartBtn.textContent = 'Playing...';
    bugStartBtn.disabled = true;
    bugStatusEl.textContent = 'Wrack fast!';

    spawnBug();
    clearInterval(bugHopInterval);
    bugHopInterval = setInterval(spawnBug, 800);

    const startTime = Date.now();
    const duration = 30000; // 30 seconds round

    clearInterval(bugGameInterval);
    bugGameInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);
      const remainingSeconds = Math.ceil(remaining / 1000);
      const percent = (remaining / duration) * 100;

      bugTimerEl.textContent = `${remainingSeconds}s`;
      bugProgressBar.style.width = `${percent}%`;

      if (remaining <= 0) {
        endBugGame();
      }
    }, 100);
  }

  function getShareMessage() {
    const score = bugScore > 0 ? bugScore : (bugBest > 0 ? bugBest : 22);
    const gameUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'https://shrvn46.github.io/#game'
      : window.location.href.split('#')[0] + '#game';
    return `I squashed ${score} bugs in 30 seconds on Shravan’s portfolio. Can you beat me? ${gameUrl}`;
  }

  async function shareBugScore() {
    const text = getShareMessage();

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'wrackshrvn — Shravan Choudhary',
          text: text
        });
        showToast('Shared successfully! 🚀');
        return;
      } catch (err) {
        // User dismissed share dialog or unsupported, fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied challenge to clipboard! 📋');
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied challenge to clipboard! 📋');
    }
  }

  function endBugGame() {
    isGameRunning = false;
    clearInterval(bugGameInterval);
    clearInterval(bugHopInterval);
    bugActiveIndex = -1;
    resetHoleStyles();

    bugStartBtn.textContent = 'Play Again';
    bugStartBtn.disabled = true; // Brief cooldown to prevent accidental restart from spam clicking
    setTimeout(() => {
      bugStartBtn.disabled = false;
    }, 600);
    bugTimerEl.textContent = '0s';
    bugProgressBar.style.width = '0%';
    bugStatusEl.textContent = 'Game Over!';

    if (bugScore > 0 && bugScore >= bugBest) {
      showToast(`New Best Score! 🏆 ${bugScore} Shravans wracked! Share your score!`);
    } else {
      showToast(`Time's up! Wracked ${bugScore} Shravans! Share your score 🚀`);
    }
  }

  if (bugStartBtn) {
    bugStartBtn.addEventListener('click', startBugGame);
  }

  if (bugShareBtn) {
    bugShareBtn.addEventListener('click', shareBugScore);
  }
});
