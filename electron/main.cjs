/* eslint-disable @typescript-eslint/no-require-imports */
const { app, BrowserWindow, shell } = require("electron");
const { spawn } = require("child_process");
const path = require("path");

const DEV_URL = process.env.ELECTRON_RENDERER_URL || "http://127.0.0.1:3000";
const PROD_URL = "http://127.0.0.1:3000";

let mainWindow;
let nextServerProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1200,
    minHeight: 760,
    backgroundColor: "#09090b",
    autoHideMenuBar: true,
    title: "Mix Creator",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  const targetUrl = app.isPackaged ? PROD_URL : DEV_URL;
  mainWindow.loadURL(targetUrl);
}

function startStandaloneServer() {
  if (!app.isPackaged) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const serverScript = path.join(app.getAppPath(), ".next", "standalone", "server.js");

    nextServerProcess = spawn(process.execPath, [serverScript], {
      env: {
        ...process.env,
        PORT: "3000",
        HOSTNAME: "127.0.0.1",
        ELECTRON_RUN_AS_NODE: "1",
      },
      stdio: "ignore",
    });

    nextServerProcess.once("spawn", () => {
      setTimeout(resolve, 2500);
    });

    nextServerProcess.once("error", reject);
  });
}

function stopStandaloneServer() {
  if (nextServerProcess && !nextServerProcess.killed) {
    nextServerProcess.kill();
  }
}

app.whenReady().then(async () => {
  await startStandaloneServer();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  stopStandaloneServer();
});
