/* Helpers (esc, status tags) and APPS: every window the desktop can open, including one per project. */

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STATUS = { done:'Shipped', beta:'Beta', wip:'In progress' };
const statusTag = s => `<span class="tag ${s === 'done' ? 'done' : 'wip'}">${STATUS[s] || s}</span>`;

const APPS = {
  about: { title:"About Me", icon:"user", w:540, h:500, html:() => `
    <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
      <img class="aboutpic" src="${esc(ME.photo)}" alt="Photo of ${esc(ME.name)}" width="104" height="104">
      <div style="flex:1;min-width:220px">
        <h2>Hi, I'm Kevin 👋</h2>
        <p>I'm a computer science senior at NJIT (graduating in ${esc(ME.grad)}) based in Clifton, NJ. I like building things close to the machine: Windows utilities, overlays and desktop apps, plus the backends that power web apps.</p>
      </div>
    </div>
    <h3>What I'm into</h3>
    <p>PC hardware, systems programming, and building tools and utilities that make everyday computing better.</p>
    <h3>Right now</h3>
    <p>Polishing the betas of <a href="#" data-open="proj-glance">ScreenGlance</a>, a playful screen-time tracker for Windows, and <a href="#" data-open="proj-oled">OLED Split Taskbar</a> while wrapping up my final semester.</p>
    <h3>Experience</h3>
    <ul class="exp">${EXPERIENCE.map(x => `<li>
      <div class="exphead"><b>${esc(x.role)}</b><small>${esc(x.dates)}</small></div>
      <div class="exporg">${esc(x.org)} · ${esc(x.place)}</div>
      <p>${esc(x.summary)}</p></li>`).join('')}</ul>
    <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
      <button class="xpbtn" type="button" data-open="projects">See my projects</button>
      <a class="xpbtn" href="${esc(ME.resume)}" target="_blank" rel="noopener">Open résumé</a>
      <button class="xpbtn" type="button" data-open="contact">Contact me</button>
    </p>` },

  projects: { title:"My Projects", icon:"folder", w:640, h:460, menu:true, html:() => `
    <div class="explorer">
      <div class="side">
        <div class="panel"><b>Project tasks</b>Click a project to open it.</div>
        <div class="panel"><b>Other places</b><a href="${esc(ME.github)}" target="_blank" rel="noopener">GitHub</a><br><a href="#" data-open="about">About Me</a></div>
      </div>
      <div class="main">
        ${[['personal','Personal projects','Things I built because I wanted them to exist.'],['class','Class projects','Built for courses at NJIT, mostly in teams.']].map(([g,t,d]) => `
        <h3 style="margin:2px 0 2px;font-size:14px;color:#0b2f8a">${t}</h3>
        <p style="margin:0 0 8px;font-size:12px;color:var(--muted)">${d}</p>
        <div class="files" style="margin-bottom:16px">
          ${PROJECTS.filter(p => p.group === g).map(p => `<button class="file" type="button" data-open="proj-${p.id}">${I[p.icon]}<span>${esc(p.name)}</span><small>${STATUS[p.status] || ''}</small></button>`).join('')}
        </div>`).join('')}
        </div>
      </div>
    </div>` },

  computer: { title:"System Properties", icon:"computer", w:520, h:420, html:() => `
    <h2>Skills</h2>
    <p style="color:var(--muted)">Registered to: ${esc(ME.name)}</p>
    <dl class="props">${Object.entries(SKILLS).map(([k,v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <h3>Currently learning</h3>
    <p>Docker.</p>` },

  resume: { title:"resume.pdf", icon:"doc", w:440, h:300, html:() => `
    <h2>Résumé</h2>
    <p>The full PDF has my education, experience and projects in one page.</p>
    <p><a class="xpbtn" href="${esc(ME.resume)}" target="_blank" rel="noopener">Open résumé (PDF)</a></p>
    <p style="color:var(--muted);font-size:12px">Prefer the highlights? Open <a href="#" data-open="projects">My Projects</a>.</p>` },

  contact: { title:"New Message", icon:"mail", w:460, h:340, html:() => `
    <h2>Say hello</h2>
    <p>Open to internships and new-grad roles in software engineering, especially systems, backend and desktop work.</p>
    <dl class="props">
      <dt>Email</dt><dd><a href="mailto:${esc(ME.email)}">${esc(ME.email)}</a></dd>
      <dt>LinkedIn</dt><dd><a href="${esc(ME.linkedin)}" target="_blank" rel="noopener">${esc(ME.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></dd>
      <dt>GitHub</dt><dd><a href="${esc(ME.github)}" target="_blank" rel="noopener">github.com/gnkev</a></dd>
    </dl>
    <p style="margin-top:14px"><a class="xpbtn" href="mailto:${esc(ME.email)}">Write an email</a></p>` },

  readme: { title:"readme.txt - Notepad", icon:"note", w:420, h:300, menu:true, html:() => `<pre class="notepad">Welcome to the site! I hope you enjoy your stay.

Tips:
- Double-click icons to open them
- Drag windows by the title bar
- Try the Start menu, or the
  Command Prompt for a secret or two

Best viewed with curiosity.</pre>` },

  bin: { title:"Recycle Bin", icon:"bin", w:420, h:300, html:() => `
    <p style="color:var(--muted)">4 items</p>
    <ul style="margin:0;padding-left:18px">
      <li>my-first-hello-world.java</li>
      <li>side-project-ideas (47 more).txt</li>
      <li>sleep_schedule.bak</li>
      <li>"I'll write tests later".docx</li>
    </ul>
    <p style="margin-top:12px;color:var(--muted)">Restoring these is not recommended.</p>` },

  cmd: { title:"Command Prompt", icon:"terminal", w:560, h:340, term:true },
  game: { title:"BlockDrop.exe", icon:"blocks", w:420, h:530, game:true }
};
function codeLinks(p){
  const links = (p.repo ? [{ label:'View code on GitHub', url:p.repo }] : []).concat((p.links || []).filter(l => l.url));
  if (links.length) return `<p style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${links.map(l => `<a class="xpbtn" href="${esc(l.url)}" target="_blank" rel="noopener">${I.githubBlack}${esc(l.label)}</a>`).join('')}${p.linksNote ? `<small style="color:var(--muted)">${esc(p.linksNote)}</small>` : ''}</p>`;
  return `<p style="color:var(--muted)">${p.nda ? 'Code is private under an NDA.' : 'Code coming soon.'}</p>`;
}
PROJECTS.forEach(p => {
  APPS['proj-' + p.id] = { title:p.name, icon:p.icon, w:560, h:480, html:() => `
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:8px"><div style="width:48px;height:48px;flex:none">${I[p.icon]}</div>
    <div><h2 style="margin:0">${esc(p.name)}${statusTag(p.status)}</h2>
    <small style="color:var(--muted)">${p.group === 'class' ? esc(p.course || 'Class project') : 'Personal project'}</small></div></div>
    ${p.group === 'class' ? '' : '<h3>Why I built it</h3>'}
    <p>${esc(p.blurb)}</p>
    ${p.learned ? `<h3>What it taught me</h3><p>${esc(p.learned)}</p>` : ''}
    <ul class="chips">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    ${shotThumbs(p)}
    <h3>Highlights</h3>
    <ul style="margin:0 0 12px;padding-left:18px">${p.points.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    ${codeLinks(p)}` };
  if (p.shots && p.shots.length) APPS['shots-' + p.id] = { title:p.name + ' - Picture Viewer', icon:'image', w:820, h:600, bodyClass:'viewer', html:() => shotViewer(p) };
});

/* ---------- screenshots + picture viewer ---------- */
const SHOT_AT = {};
function shotThumbs(p){
  if (!p.shots || !p.shots.length) return '';
  return `<h3>Screenshots</h3><div class="shots">${p.shots.map((s, i) => `
    <button class="shot" type="button" data-shot="${esc(p.id)}:${i}" aria-label="Enlarge screenshot ${i + 1} of ${p.shots.length}: ${esc(s.alt)}" title="Click to enlarge">
      <img src="${esc(s.src)}" alt="" loading="lazy"></button>`).join('')}</div>`;
}
function shotViewer(p){
  const n = p.shots.length, i = Math.min(SHOT_AT[p.id] || 0, n - 1), s = p.shots[i];
  const nav = (dir, to, label) => `<button class="xpbtn" type="button" data-shot="${esc(p.id)}:${to}" data-dir="${dir}"${n < 2 ? ' disabled' : ''}>${label}</button>`;
  return `<figure class="pv">
      <div class="pvimg"><img src="${esc(s.src)}" alt="${esc(s.alt)}"></div>
      <figcaption>${esc(s.alt)}</figcaption>
    </figure>
    <div class="pvbar">
      ${nav('prev', (i + n - 1) % n, '◀ Previous')}
      <span aria-live="polite">${i + 1} of ${n}</span>
      ${nav('next', (i + 1) % n, 'Next ▶')}
      <a class="xpbtn" href="${esc(s.src)}" target="_blank" rel="noopener">Full size</a>
    </div>`;
}
function openShot(id, i, dir){
  const key = 'shots-' + id; if (!APPS[key]) return;
  SHOT_AT[id] = i;
  const w = wins[key];
  if (w) w.el.querySelector('.wbody').innerHTML = APPS[key].html();
  openApp(key);
  if (w && dir) w.el.querySelector(`[data-dir="${dir}"]`)?.focus();
}
