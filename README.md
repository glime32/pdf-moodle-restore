<p align="center"><img src="docs/banner-pdf-moodle-restore.png" alt="PDF Moodle Restore" width="100%"></p>

<p align="center"><img src="https://img.shields.io/badge/browser-Chromium%20%C2%B7%20Helium-000000?style=flat-square" alt="browser"> <img src="https://img.shields.io/badge/manifest-v3-610089?style=flat-square" alt="mv3"> <img src="https://img.shields.io/badge/Moodle-Universit%C3%A9%20de%20Montpellier-f98012?style=flat-square" alt="moodle"> <img src="https://img.shields.io/badge/license-MIT-610089?style=flat-square" alt="license"></p>

<p align="center"><a href="README.fr.md">🇫🇷 Version française</a></p>

**Brings your Moodle PDFs back after a browser restart.** For [Helium](https://github.com/imputnet/helium) or any Chromium browser using the *PDF Viewer* (pdf.js) extension, on Université de Montpellier's Moodle.

## The problem

After a restart, the browser restores your Moodle PDF tabs — but the Moodle session is gone. The PDF viewer gets the login page instead of the file, so every tab is blank.

## What it does

<p align="center"><img src="docs/pdf-moodle-flux.png" width="100%" alt="flow"></p>

When the browser starts, if Moodle PDFs are open and you're logged out (and the companion extension *Nouvel onglet* could not log in silently first):

1. it opens the CAS login page directly in a foreground tab (tabs your PDF viewer can show from a local copy are left alone);
2. your password manager (Bitwarden) fills in the credentials and the extension clicks *Se connecter*;
3. as soon as Moodle serves a PDF again, it closes the CAS tab, **brings you back to your tab** and reloads every PDF in place.

**No password is stored by the extension** — the password manager does the filling. Safety nets: one login attempt per 30 s max (no spamming with a wrong password), nothing is sent while you type yourself or when CAS shows an error, gives up after 2 minutes, retries the CAS page if Wi-Fi wasn't ready yet at boot.

## Install

**Download:** [latest release](https://github.com/glime32/pdf-moodle-restore/releases/latest), ready to use.

```bash
curl -fsSL https://raw.githubusercontent.com/glime32/pdf-moodle-restore/main/install.sh | bash
```

Then, **the first time only**: `chrome://extensions` → Developer mode → *Load unpacked* → `~/extensions/pdf-fix`.

**Bitwarden settings**: Autofill → *Autofill on page load* on; Security → *Vault timeout*: Never (otherwise the vault is locked at startup).

## Updates

`install.sh` sets up a systemd user timer that runs `git pull` at login and every hour. The extension notices the new version on disk and reloads itself.

```bash
systemctl --user status pdf-moodle-restore-maj.timer
```

## Log

The extension keeps a small local log (session already open or not, CAS tab opened, time taken, errors) to help track down a failed login. No address, login or page title is written, and nothing leaves the browser. If a native host named `com.glime.journaux` is installed, the lines go to a file on disk instead of the extension storage; without it, everything works the same.

## Uninstall

```bash
systemctl --user disable --now pdf-moodle-restore-maj.timer
rm ~/.config/systemd/user/pdf-moodle-restore-maj.*
rm -rf ~/extensions/pdf-fix
```

Then remove the extension in `chrome://extensions`. For another university, change the Moodle and CAS URLs in `background.js`, the Moodle URL in `manifest.json` and the CAS button text in `login.js`.
