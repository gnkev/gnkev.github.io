/* Command Prompt window. */

/* ---------- command prompt ---------- */
function initTerm(box){
  const out = t => { const d = document.createElement('div'); d.textContent = t; box.insertBefore(d, line); box.scrollTop = box.scrollHeight; };
  const line = document.createElement('div');
  line.innerHTML = 'C:\\Users\\Kevin&gt; <input aria-label="Command" autocomplete="off" spellcheck="false">';
  box.appendChild(line);
  const input = line.querySelector('input');
  ['Portfolio Command Prompt [Version 12.2026]', '(c) Kevin Guzman. Type "help" to see commands.', ''].forEach(out);
  const cmds = {
    help: () => ['Type a command and press Enter:','','  about:      who I am','  projects:   list my projects','  skills:     what I work with','  contact:    how to reach me','  open <id>:  open a project (e.g. open sysmon)','  play:       launch BlockDrop','  clear:      clear the screen','  exit:       close this window'],
    about: () => ['Kevin Guzman: CS senior at NJIT. I build Windows tools, overlays and backends.'],
    projects: () => ['Type "open <id>" to view one:', '', ...PROJECTS.map(p => `  ${(p.id + ':').padEnd(10)} ${p.name}${p.status !== 'done' ? ' (' + (STATUS[p.status] || '').toLowerCase() + ')' : ''}`)],
    skills: () => { const w = Math.max(...Object.keys(SKILLS).map(k => k.length)) + 1; return Object.entries(SKILLS).map(([k,v]) => `  ${(k + ':').padEnd(w)} ${v}`); },
    contact: () => [`  email:     ${ME.email}`, `  linkedin:  ${ME.linkedin}`, `  github:    ${ME.github}`],
    play: () => { openApp('game'); return ['Launching BlockDrop.exe...']; },
    whoami: () => ['guest (you have excellent taste in websites)'],
    sudo: () => ['Nice try.'],
    exit: () => { closeWin('cmd'); return []; },
    clear: () => { box.querySelectorAll('div').forEach(d => { if (d !== line) d.remove(); }); return []; }
  };
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const raw = input.value.trim(); input.value = '';
    out('C:\\Users\\Kevin> ' + raw);
    if (!raw) return;
    const [c, arg] = raw.toLowerCase().split(/\s+/);
    if (c === 'open') {
      const p = PROJECTS.find(p => p.id === arg);
      if (p) { openApp('proj-' + p.id); out('Opening ' + p.name + '...'); } else out('Project not found. Try "projects".');
      return;
    }
    const f = cmds[c];
    if (!f) SFX.play('error');
    (f ? f() : [`'${raw}' is not recognized as a command. Type "help".`]).forEach(out);
  });
  box.addEventListener('click', () => input.focus());
  setTimeout(() => input.focus(), 50);
}
