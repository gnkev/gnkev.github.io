# gnkev.github.io

My personal portfolio, styled as a retro early-2000s desktop. Double-click the icons to open windows
with my projects, skills, résumé and contact details, or poke around the Start menu, the Command Prompt
and a small falling-blocks game.

**Live site:** https://gnkev.github.io

![The portfolio desktop with the About Me and My Projects windows open](img/og-preview.png)

## Built with

Plain HTML, CSS and vanilla JavaScript. There is no framework, no build step and no dependencies; GitHub
Pages serves the files as they are. The sound effects are synthesized in the browser with the Web Audio
API, and the pixelated wallpaper is drawn procedurally on a canvas, so there are no audio or image files
beyond a few small icons.

## Run it locally

Serve the folder over HTTP rather than opening `index.html` directly (over `file://` the browser won't let
the wallpaper code read a custom `wallpaper.jpg`). Any of these works:

- **VS Code:** install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
  extension (VS Code suggests it when you open the folder) and click **Go Live**. The page reloads on save.
- **Python:** `python -m http.server 8000`, then open http://localhost:8000
- **Node:** `npx serve .`

## How it's organized

```
index.html          page markup; loads the stylesheet and scripts below
404.html            "File not found" dialog GitHub Pages shows for missing pages (self-contained)
css/style.css       all styles for the desktop, windows, taskbar, Start menu and game
js/content.js       ME, PROJECTS, SKILLS, EXPERIENCE: the site's text and links (edit content here)
js/icons.js         inline SVG/PNG icons, keyed by name
js/apps.js          every window the desktop can open, including one per project
js/sound.js         synthesized sound effects and volume state
js/windows.js       window manager (drag, resize, minimize, taskbar) and desktop icons
js/terminal.js      the Command Prompt
js/blockdrop.js     BlockDrop, the falling-blocks game
js/wallpaper.js     the pixelated, dithered wallpaper
js/main.js          Start menu, tray volume control, clock, boot and shutdown (loaded last)
favicon.png         tab icon: my headshot, pixelated at 32 × 32 (plus img/favicon-16.png)
img/headshot.jpg    my photo in About Me
img/boot-headshot.png   56 × 56 pixelated, dithered version of it for the boot screen
img/projects/<id>/  project screenshots, shown in each project window and its picture viewer
img/                also the link-preview image and Apple touch icon
resume.pdf          my résumé
```

The scripts are classic `<script>` tags loaded in order, so they share globals such as `I` (icons), `APPS`
and `openApp()`. Keep that order in `index.html` if you add a file.

### Common changes

- **Add or edit a project:** add an entry to `PROJECTS` in `js/content.js`. `group` is `"personal"` or
  `"class"`, `status` is `"done"`, `"beta"` or `"wip"`, and `icon` names a key in `js/icons.js`.
  The project gets its own window, a file icon in My Projects and an `open <id>` command in the
  Command Prompt automatically.
- **Add screenshots to a project:** put 1–3 images in `img/projects/<id>/` and list them in that project's
  `shots: [{ src, alt }]`. They show as thumbnails that open in a picture viewer (Previous/Next, arrow keys).
- **Update the résumé:** replace `resume.pdf` (keep the name), then bring `SKILLS`, `EXPERIENCE` and the
  project highlights in `js/content.js` in line with it.
- **Change the wallpaper:** drop a photo named `wallpaper.jpg` next to `index.html` and it is pixelated the
  same way. Tune the look with `WALL = { pixel, levels, fps }` in `js/wallpaper.js`.
- **Update the link preview:** replace `img/og-preview.png` (1200 × 630).

## Deployment

GitHub Pages builds from the `main` branch root (Settings → Pages → Deploy from a branch). Each push is
live at https://gnkev.github.io within a minute or two.

## Credits

All artwork, icons and sounds are original, except the GitHub mark, which is used unmodified to link to
GitHub. The look is inspired by early-2000s desktops but uses no Microsoft assets.
