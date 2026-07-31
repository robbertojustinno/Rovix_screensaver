const { app, BrowserWindow, Menu, globalShortcut, screen, dialog } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

let windows = [];
let allowQuit = false;
let mode = 'screensaver';

function detectMode() {
  const args = process.argv.slice(1).map(value => String(value).trim().toLowerCase());
  const option = args.find(value => /^\/[spc](?::|$)/.test(value)) || '/s';
  if (option.startsWith('/p')) return 'preview';
  if (option.startsWith('/c')) return 'config';
  return 'screensaver';
}

function quitAll() {
  if (allowQuit) return;
  allowQuit = true;
  globalShortcut.unregisterAll();
  for (const win of windows) {
    if (win && !win.isDestroyed()) win.destroy();
  }
  windows = [];
  app.quit();
}

function createWindow(display, index, preview = false) {
  const bounds = preview
    ? { x: 100, y: 100, width: 960, height: 540 }
    : display.bounds;

  const win = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    frame: false,
    fullscreen: !preview,
    kiosk: !preview,
    alwaysOnTop: !preview,
    skipTaskbar: !preview,
    autoHideMenuBar: true,
    resizable: preview,
    movable: preview,
    minimizable: preview,
    maximizable: preview,
    show: false,
    backgroundColor: '#000000',
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      backgroundThrottling: false
    }
  });

  win.setMenuBarVisibility(false);
  win.setBounds(bounds);

  const indexPath = path.join(__dirname, 'html_app', 'index.html');
  win.loadFile(indexPath, { query: { screen: String(index) } });

  // O áudio toca somente na primeira tela criada.
  if (index !== 0) win.webContents.setAudioMuted(true);

  win.once('ready-to-show', () => {
    win.show();
    if (!preview) {
      win.setBounds(bounds);
      win.setFullScreen(true);
      win.setKiosk(true);
    }
  });

  win.on('close', event => {
    if (!allowQuit && !preview) event.preventDefault();
  });

  win.webContents.on('before-input-event', (event, input) => {
    const key = String(input.key || '').toLowerCase();
    if (input.control && input.shift && key === 'q') {
      event.preventDefault();
      quitAll();
      return;
    }
    if (!preview && (key === 'escape' || key === 'f11' || (input.alt && key === 'f4'))) {
      event.preventDefault();
    }
  });

  windows.push(win);
}

function openAllDisplays() {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay();
  displays.sort((a, b) => {
    if (a.id === primary.id) return -1;
    if (b.id === primary.id) return 1;
    return a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y;
  });
  displays.forEach((display, index) => createWindow(display, index, false));
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  mode = detectMode();

  if (mode === 'config') {
    await dialog.showMessageBox({
      type: 'info',
      title: 'ROVIX Guardian Core',
      message: 'ROVIX Guardian Core — Cosmos Observatory',
      detail: 'Detecta automaticamente todos os monitores.\nO áudio toca somente na tela principal.\nPara sair, pressione Ctrl + Shift + Q.',
      buttons: ['OK']
    });
    allowQuit = true;
    app.quit();
    return;
  }

  globalShortcut.register('CommandOrControl+Shift+Q', quitAll);

  if (mode === 'preview') {
    createWindow(screen.getPrimaryDisplay(), 0, true);
  } else {
    openAllDisplays();
  }
});

app.on('display-added', (_event, display) => {
  if (mode === 'screensaver') createWindow(display, windows.length, false);
});

app.on('window-all-closed', () => {
  if (allowQuit || mode === 'preview') app.quit();
});

app.on('will-quit', () => globalShortcut.unregisterAll());
