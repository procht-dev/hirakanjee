const { app, BrowserWindow, ipcMain, session, dialog } = require('electron/main');
const { shell } = require('electron');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { pathToFileURL } = require('url');
const { spawn, execFileSync } = require('child_process');
const { extractJsonFromLLM, sanitizeAiField, sanitizeUserText } = require('./src/utils/aiJson.cjs');
const {
  initializeDatabase,
  db,
  recordReview,
  getSRSQueue,
  getStats,
  getStreakHistory,
  getWeakCharacters,
  getSettings,
  saveSetting,
  getLessonProgress,
  saveLessonProgress,
  getScriptMastery,
  setCharLearned,
  resetAllProgress,
  clampScore,
} = require('./src/database');

const gotTheLock = app.requestSingleInstanceLock();

let mainWindow = null;
let llamaProcess = null;
let isLlamaReady = false;
let isStartingLlama = false;
let isQuitting = false;
let llamaPort = 8080;

let pythonWorker = null;
let pythonStdoutBuf = '';
let pythonReqSeq = 0;
const pendingPythonGrades = new Map();
let resolvedPythonCache = null;

const isDevServerMode = process.env.NODE_ENV === 'development';
const prodIndexPath = path.join(__dirname, 'dist-renderer', 'index.html');
const prodIndexHref = pathToFileURL(prodIndexPath).href;

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
]);

const ALLOWED_SCRIPTS = new Set(['hiragana', 'katakana', 'kanji']);

const ALLOWED_SETTING_KEYS = new Set([
  'darkMode',
  'appearance',
  'accent',
  'defaultPracticeMode',
  'showNotifications',
  'autoLaunch',
  'showRomaji',
  'unlockAllLessons',
  'progression_exams',
  'mistake_bank',
]);

function matchesProdIndexUrl(parsed, allowHash = false) {
  if (parsed.protocol !== 'file:' || parsed.hostname !== '') {
    return false;
  }
  const expected = new URL(prodIndexHref);
  const actualPath = process.platform === 'win32' ? parsed.pathname.toLowerCase() : parsed.pathname;
  const expectedPath = process.platform === 'win32' ? expected.pathname.toLowerCase() : expected.pathname;
  if (actualPath !== expectedPath || parsed.search) {
    return false;
  }
  if (!allowHash && parsed.hash) {
    return false;
  }
  return true;
}

function isAllowedNavigationUrl(targetUrl) {
  try {
    const parsed = new URL(targetUrl);
    if (isDevServerMode && parsed.origin === 'http://localhost:5173') {
      return true;
    }
    return matchesProdIndexUrl(parsed, false);
  } catch {
    return false;
  }
}

function isTrustedAppFrameUrl(targetUrl) {
  try {
    const parsed = new URL(targetUrl);
    if (isDevServerMode && parsed.origin === 'http://localhost:5173') {
      return true;
    }
    return matchesProdIndexUrl(parsed, true);
  } catch {
    return false;
  }
}

function assertTrustedSender(event) {
  const senderFrame = event?.senderFrame;
  const senderUrl = senderFrame?.url || '';
  if (!senderFrame || !senderUrl || !isTrustedAppFrameUrl(senderUrl)) {
    throw new Error('Untrusted IPC sender');
  }
  if (mainWindow && !mainWindow.isDestroyed() && senderFrame !== mainWindow.webContents.mainFrame) {
    throw new Error('Untrusted IPC subframe sender');
  }
}

function assertNonEmptyString(val, label, maxLen = 64) {
  if (typeof val !== 'string') {
    throw new Error(`Invalid ${label}`);
  }
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) {
    throw new Error(`Invalid ${label}`);
  }
  return trimmed;
}

function assertValidScript(script, fallback = null) {
  if (script === undefined || script === null || script === '') {
    if (fallback !== null) return fallback;
    throw new Error('Invalid script');
  }
  if (typeof script !== 'string' || !ALLOWED_SCRIPTS.has(script)) {
    throw new Error('Invalid script: must be hiragana, katakana, or kanji');
  }
  return script;
}

function parseStrictIntLimit(limit, defaultVal, minVal, maxVal) {
  if (typeof limit === 'number' && Number.isInteger(limit)) {
    return Math.max(minVal, Math.min(maxVal, limit));
  }
  return defaultVal;
}

function isPortFree(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(false));
    server.listen(port, host, () => {
      server.close(() => resolve(true));
    });
  });
}

async function findAvailablePort(startPort = 8080, host = '127.0.0.1', maxAttempts = 10) {
  for (let i = 0; i < maxAttempts; i += 1) {
    const port = startPort + i;
    if (await isPortFree(port, host)) {
      return port;
    }
  }
  return null;
}

function getLlamaBinaryPath() {
  const binaryName = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  const candidates = [
    path.join(__dirname, 'bin', binaryName),
    path.join(process.resourcesPath || '', 'bin', binaryName),
  ];
  return candidates.find((c) => fs.existsSync(c)) || null;
}

function getModelPath() {
  const modelName = 'Qwen2.5-1.5B-Instruct.Q4_K_M.gguf';
  const candidates = [
    path.join(__dirname, 'models', modelName),
    path.join(process.resourcesPath || '', 'models', modelName),
    path.join(__dirname, 'python', modelName),
    path.join(process.resourcesPath || '', 'python', modelName),
  ];
  return candidates.find((c) => fs.existsSync(c)) || null;
}

function getPythonScriptPath() {
  const candidates = [
    path.join(__dirname, 'python', 'ai_check.py'),
    path.join(process.resourcesPath || '', 'python', 'ai_check.py'),
  ];
  return candidates.find((c) => fs.existsSync(c)) || candidates[0];
}

function resolvePythonExecutable() {
  if (resolvedPythonCache) return resolvedPythonCache;
  const candidates = [
    process.env.PYTHON,
    process.env.PYTHON_PATH,
    path.join(process.resourcesPath || '', 'python', process.platform === 'win32' ? 'python.exe' : 'python3'),
    path.join(__dirname, '.venv', 'Scripts', 'python.exe'),
    path.join(__dirname, '.venv', 'bin', 'python3'),
    path.join(__dirname, '.venv', 'bin', 'python'),
    ...(process.platform === 'win32'
      ? ['python', 'python3', 'C:/Python313/python.exe']
      : ['python3', 'python', '/opt/homebrew/bin/python3', '/usr/local/bin/python3', '/usr/bin/python3']),
  ].filter(Boolean);

  for (const candidate of candidates) {
    const isFile = path.isAbsolute(candidate) || candidate.includes('/') || candidate.includes('\\');
    if (isFile && !fs.existsSync(candidate)) continue;
    try {
      execFileSync(candidate, ['-c', 'import onnxruntime, numpy, PIL'], { stdio: 'ignore', timeout: 5000 });
      resolvedPythonCache = candidate;
      return candidate;
    } catch {
      // Try next Python executable candidate
    }
  }
  throw new Error('No Python runtime with required dependencies (onnxruntime, numpy, Pillow) was found.');
}

function rejectAllPendingPythonGrades(reason) {
  for (const [id, entry] of pendingPythonGrades.entries()) {
    clearTimeout(entry.timer);
    entry.reject(new Error(reason));
    pendingPythonGrades.delete(id);
  }
}

function ensurePythonWorker() {
  if (isQuitting) {
    throw new Error('Application is shutting down');
  }
  if (pythonWorker && !pythonWorker.killed && pythonWorker.exitCode === null) {
    return pythonWorker;
  }

  const scriptPath = getPythonScriptPath();
  if (!fs.existsSync(scriptPath)) {
    throw new Error(`AI grading script not found at ${scriptPath}`);
  }

  const pythonPath = resolvePythonExecutable();
  pythonStdoutBuf = '';

  const worker = spawn(pythonPath, [scriptPath, 'worker'], {
    cwd: path.dirname(scriptPath),
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  worker.stdin.on('error', (err) => {
    console.warn('[Python Worker] stdin error:', err.message);
    if (pythonWorker === worker) pythonWorker = null;
    rejectAllPendingPythonGrades(`Python worker stdin error: ${err.message}`);
  });

  worker.stdout.on('error', (err) => {
    console.warn('[Python Worker] stdout error:', err.message);
    if (pythonWorker === worker) pythonWorker = null;
    rejectAllPendingPythonGrades(`Python worker stdout error: ${err.message}`);
  });

  worker.stderr.on('error', (err) => {
    console.warn('[Python Worker] stderr error:', err.message);
  });

  worker.stdout.on('data', (chunk) => {
    pythonStdoutBuf += chunk.toString('utf8');
    if (pythonStdoutBuf.length > 4 * 1024 * 1024) {
      pythonStdoutBuf = '';
      stopPythonWorker();
      return;
    }
    let nlIndex;
    while ((nlIndex = pythonStdoutBuf.indexOf('\n')) !== -1) {
      const line = pythonStdoutBuf.slice(0, nlIndex).trim();
      pythonStdoutBuf = pythonStdoutBuf.slice(nlIndex + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        const pending = pendingPythonGrades.get(msg.id);
        if (pending) {
          clearTimeout(pending.timer);
          pendingPythonGrades.delete(msg.id);
          pending.resolve(msg);
        }
      } catch (err) {
        console.error('[Python Worker] Malformed JSON output:', err.message);
      }
    }
  });

  worker.stderr.on('data', (chunk) => {
    const errText = chunk.toString('utf8').trim();
    if (errText) {
      console.warn('[Python Worker]', errText);
    }
  });

  worker.on('error', (err) => {
    console.error('[Python Worker] Process error:', err.message);
    if (pythonWorker === worker) pythonWorker = null;
    rejectAllPendingPythonGrades(`Python worker error: ${err.message}`);
  });

  worker.on('exit', (code, signal) => {
    if (pythonWorker === worker) pythonWorker = null;
    rejectAllPendingPythonGrades(`Python worker exited (code ${code}, signal ${signal})`);
  });

  pythonWorker = worker;
  return worker;
}

function stopPythonWorker() {
  rejectAllPendingPythonGrades('Application shutting down');
  if (!pythonWorker) return;
  const worker = pythonWorker;
  pythonWorker = null;
  try {
    if (worker.stdin && worker.stdin.writable) {
      worker.stdin.end(JSON.stringify({ id: 'shutdown', command: 'shutdown' }) + '\n');
    }
    if (!worker.killed && worker.exitCode === null) {
      if (process.platform === 'win32' && worker.pid) {
        execFileSync('taskkill', ['/pid', String(worker.pid), '/f', '/t'], {
          stdio: 'ignore',
          timeout: 3000,
        });
      } else {
        worker.kill('SIGTERM');
      }
    }
  } catch (err) {
    // Ignore errors when worker already exited
  }
}

function gradeViaWorker(payload, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = ensurePythonWorker();
    } catch (err) {
      reject(err);
      return;
    }

    const reqId = `grade-${++pythonReqSeq}`;
    const timer = setTimeout(() => {
      pendingPythonGrades.delete(reqId);
      stopPythonWorker();
      reject(new Error('Handwriting recognition timed out after 15s'));
    }, timeoutMs);

    pendingPythonGrades.set(reqId, { resolve, reject, timer });

    try {
      if (!worker.stdin || !worker.stdin.writable) {
        throw new Error('Python worker stdin is not writable');
      }
      worker.stdin.write(JSON.stringify({ id: reqId, command: 'grade', ...payload }) + '\n');
    } catch (err) {
      clearTimeout(timer);
      pendingPythonGrades.delete(reqId);
      stopPythonWorker();
      reject(err);
    }
  });
}

async function startLlamaServer() {
  if (isQuitting) return;
  const binPath = getLlamaBinaryPath();
  const modelPath = getModelPath();

  if (!binPath || !modelPath) {
    console.log('[AI Server] Binary or model not found yet. Binary:', binPath, 'Model:', modelPath);
    return;
  }

  if (isStartingLlama || (llamaProcess && !llamaProcess.killed && llamaProcess.exitCode === null)) {
    console.log('[AI Server] llama-server is already running');
    return;
  }

  isStartingLlama = true;
  try {
    const host = '127.0.0.1';
    const availablePort = await findAvailablePort(8080, host, 10);
    if (isQuitting) {
      return;
    }
    if (availablePort === null) {
      console.warn('[AI Server] No available port in range 8080-8089; skipping llama-server startup.');
      return;
    }
    llamaPort = availablePort;
    const port = String(llamaPort);
    const args = [
      '-m', modelPath,
      '--host', host,
      '--port', port,
      '-c', '2048',
      '-n', '512',
      '--threads', '4',
    ];

    console.log(`[AI Server] Spawning: ${binPath} ${args.join(' ')}`);
    const proc = spawn(binPath, args, {
      cwd: path.dirname(binPath),
      detached: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    llamaProcess = proc;

    const checkReadiness = (data) => {
      const msg = data.toString('utf8');
      if (
        msg.includes('HTTP server listening') ||
        msg.includes('server is listening on') ||
        msg.includes('all slots are idle')
      ) {
        isLlamaReady = true;
      }
    };

    proc.stdout.on('data', checkReadiness);
    proc.stderr.on('data', checkReadiness);
    proc.stdout.on('error', (err) => console.warn('[AI Server] stdout error:', err.message));
    proc.stderr.on('error', (err) => console.warn('[AI Server] stderr error:', err.message));

    proc.on('exit', (code, signal) => {
      console.log(`[AI Server] Process exited with code ${code}, signal ${signal}`);
      if (llamaProcess === proc) {
        isLlamaReady = false;
        llamaProcess = null;
      }
    });

    proc.on('error', (err) => {
      console.error('[AI Server] Process error:', err);
      if (llamaProcess === proc) {
        isLlamaReady = false;
        llamaProcess = null;
      }
    });
  } catch (err) {
    console.error('[AI Server] Failed to spawn llama-server:', err);
  } finally {
    isStartingLlama = false;
  }
}

function stopLlamaServer() {
  if (llamaProcess && !llamaProcess.killed) {
    console.log('[AI Server] Stopping llama-server...');
    const pid = llamaProcess.pid;
    try {
      if (process.platform === 'win32' && pid) {
        execFileSync('taskkill', ['/pid', String(pid), '/f', '/t'], {
          stdio: 'ignore',
          timeout: 5000,
        });
      } else {
        llamaProcess.kill('SIGTERM');
      }
    } catch (e) {
      console.error('[AI Server] Error killing process:', e);
    }
    llamaProcess = null;
    isLlamaReady = false;
  }
}

function shutdownChildProcesses() {
  isQuitting = true;
  stopPythonWorker();
  stopLlamaServer();
}

function queryLlamaChat(messages, maxTokens = 600, temperature = 0.3, timeoutMs = 12000) {
  if (!llamaProcess || llamaProcess.killed || llamaProcess.exitCode !== null) {
    return Promise.reject(new Error('Local LLM server is not running'));
  }

  return new Promise((resolve, reject) => {
    const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
    const postData = JSON.stringify({
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    });

    let settled = false;
    let deadlineTimer = null;

    const finishResolve = (val) => {
      if (settled) return;
      settled = true;
      if (deadlineTimer !== null) clearTimeout(deadlineTimer);
      resolve(val);
    };

    const finishReject = (err) => {
      if (settled) return;
      settled = true;
      if (deadlineTimer !== null) clearTimeout(deadlineTimer);
      reject(err);
    };

    const options = {
      hostname: '127.0.0.1',
      port: llamaPort,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: timeoutMs,
    };

    const req = http.request(options, (res) => {
      const chunks = [];
      let totalBytes = 0;

      res.on('data', (chunk) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_RESPONSE_BYTES) {
          req.destroy();
          finishReject(new Error('LLM response exceeded maximum allowed size'));
          return;
        }
        chunks.push(chunk);
      });

      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          finishReject(new Error(`LLM server returned HTTP ${res.statusCode || 'unknown'}: ${body.slice(0, 300)}`));
          return;
        }
        try {
          const parsed = JSON.parse(body);
          const reply = parsed?.choices?.[0]?.message?.content || '';
          finishResolve(reply);
        } catch (err) {
          finishReject(new Error(`Failed to parse LLM response: ${body.slice(0, 300)}`));
        }
      });

      res.on('error', (err) => finishReject(err));
    });

    deadlineTimer = setTimeout(() => {
      req.destroy();
      finishReject(new Error('LLM request timed out'));
    }, timeoutMs);

    req.on('error', (err) => finishReject(err));
    req.on('timeout', () => {
      req.destroy();
      finishReject(new Error('LLM socket timed out'));
    });

    req.write(postData);
    req.end();
  });
}

const createWindow = () => {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 720,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: isDev,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' && ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())) {
        shell.openExternal(parsed.toString()).catch((err) => {
          console.warn('[WindowOpen] Failed to open external URL:', err.message);
        });
      }
    } catch {
      // Ignore malformed URLs
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigationUrl(url)) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('will-redirect', (event, url) => {
    if (!isAllowedNavigationUrl(url)) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });

  if (isDevServerMode) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    if (!fs.existsSync(prodIndexPath)) {
      const errMsg = `Built renderer bundle not found at ${prodIndexPath}. Run "npm run build" before starting.`;
      try {
        dialog.showErrorBox('Missing Application Bundle', errMsg);
      } catch {
        // Ignore if dialog unavailable
      }
      throw new Error(errMsg);
    }
    mainWindow.loadFile(prodIndexPath);
  }
};

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    initializeDatabase();

    session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
      callback(false);
    });
    if (typeof session.defaultSession.setPermissionCheckHandler === 'function') {
      session.defaultSession.setPermissionCheckHandler(() => false);
    }

    if (isDevServerMode) {
      const devCsp = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' http://localhost:5173",
        "style-src 'self' 'unsafe-inline' http://localhost:5173",
        "img-src 'self' data: blob:",
        "media-src 'self' blob: http://127.0.0.1:* http://localhost:*",
        "connect-src 'self' http://localhost:5173 ws://localhost:5173 http://127.0.0.1:* http://localhost:*",
        "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ].join('; ');

      session.defaultSession.webRequest.onHeadersReceived(
        { urls: ['http://localhost:5173/*'] },
        (details, callback) => {
          const responseHeaders = { ...(details.responseHeaders || {}) };
          for (const headerKey of Object.keys(responseHeaders)) {
            if (headerKey.toLowerCase() === 'content-security-policy') {
              delete responseHeaders[headerKey];
            }
          }
          responseHeaders['Content-Security-Policy'] = [devCsp];
          callback({ responseHeaders });
        }
      );
    }

    // IPC handlers for database
    ipcMain.handle('db:getMastery', (event, hiragana) => {
      assertTrustedSender(event);
      const safeChar = assertNonEmptyString(hiragana, 'character', 16);
      const stmt = db.prepare('SELECT mastery FROM WritingMastery WHERE user_id = ? AND hiragana = ?');
      const result = stmt.get(1, safeChar);
      return result ? result.mastery : 0;
    });

    ipcMain.handle('db:setMastery', (event, hiragana, mastery) => {
      assertTrustedSender(event);
      const safeChar = assertNonEmptyString(hiragana, 'character', 16);
      const safeMastery = Math.round(clampScore(mastery));
      const stmt = db.prepare('INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?, ?, ?) ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery');
      stmt.run(1, safeChar, safeMastery);
    });

    ipcMain.handle('db:recordReview', (event, script, char, score) => {
      assertTrustedSender(event);
      const safeScript = assertValidScript(script, 'hiragana');
      const safeChar = assertNonEmptyString(char, 'character', 16);
      return recordReview(1, safeScript, safeChar, clampScore(score));
    });

    ipcMain.handle('db:getSRSQueue', (event, limit) => {
      assertTrustedSender(event);
      const safeLimit = parseStrictIntLimit(limit, 20, 1, 100);
      return getSRSQueue(1, safeLimit);
    });

    ipcMain.handle('db:getStats', (event) => {
      assertTrustedSender(event);
      return getStats(1);
    });

    ipcMain.handle('db:getStreakHistory', (event) => {
      assertTrustedSender(event);
      return getStreakHistory(1);
    });

    ipcMain.handle('db:getWeakCharacters', (event, limit) => {
      assertTrustedSender(event);
      const safeLimit = parseStrictIntLimit(limit, 8, 1, 50);
      return getWeakCharacters(1, safeLimit);
    });

    ipcMain.handle('db:getSettings', (event) => {
      assertTrustedSender(event);
      return getSettings();
    });

    ipcMain.handle('db:saveSetting', (event, key, value) => {
      assertTrustedSender(event);
      if (typeof key !== 'string' || !ALLOWED_SETTING_KEYS.has(key)) {
        throw new Error('Invalid or disallowed setting key');
      }
      if (value === undefined) {
        throw new Error('Setting value cannot be undefined');
      }
      return saveSetting(key, value);
    });

    ipcMain.handle('db:getLessonProgress', (event) => {
      assertTrustedSender(event);
      return getLessonProgress(1);
    });

    ipcMain.handle('db:saveLessonProgress', (event, lessonId, completed, quizScore) => {
      assertTrustedSender(event);
      const safeLessonId = assertNonEmptyString(lessonId, 'lessonId', 120);
      return saveLessonProgress(1, safeLessonId, Boolean(completed), clampScore(quizScore));
    });

    ipcMain.handle('db:getScriptMastery', (event, script) => {
      assertTrustedSender(event);
      const safeScript = assertValidScript(script, 'kanji');
      return getScriptMastery(1, safeScript);
    });

    ipcMain.handle('db:setCharLearned', (event, script, char, isLearned) => {
      assertTrustedSender(event);
      const safeScript = assertValidScript(script, 'hiragana');
      const safeChar = assertNonEmptyString(char, 'character', 16);
      return setCharLearned(1, safeScript, safeChar, Boolean(isLearned));
    });

    ipcMain.handle('db:resetAllProgress', (event) => {
      assertTrustedSender(event);
      return resetAllProgress(1);
    });

    ipcMain.handle('ai:gradeImage', async (event, dataUrl, targetChar, script) => {
      assertTrustedSender(event);

      if (typeof dataUrl !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) {
        return {
          error: 'Invalid canvas image payload.',
          identity: null,
          quality: { percent: 0.0 },
        };
      }
      if (dataUrl.length > 2500000) {
        return {
          error: 'Canvas image exceeds maximum allowed size.',
          identity: null,
          quality: { percent: 0.0 },
        };
      }
      if (script !== undefined && script !== null && script !== '' && (typeof script !== 'string' || !ALLOWED_SCRIPTS.has(script))) {
        return {
          error: 'Invalid script parameter.',
          identity: null,
          quality: { percent: 0.0 },
        };
      }

      const cleanTarget = typeof targetChar === 'string' && targetChar.trim() ? targetChar.trim().slice(0, 16) : 'あ';
      const cleanScript = typeof script === 'string' && ALLOWED_SCRIPTS.has(script) ? script : null;

      try {
        return await gradeViaWorker({
          image_b64: dataUrl,
          target: cleanTarget,
          script: cleanScript,
        });
      } catch (workerErr) {
        console.warn('[AI Grader] Worker failed, falling back to single-shot CLI:', workerErr.message);
      }

      const tempDir = app.getPath('temp');
      const tempPath = path.join(tempDir, `hirakanjee-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.png`);
      const base64Data = dataUrl.replace(/^data:image\/(?:png|jpeg|webp);base64,/i, '');

      try {
        fs.writeFileSync(tempPath, Buffer.from(base64Data, 'base64'));
        const pythonPath = resolvePythonExecutable();
        const scriptPath = getPythonScriptPath();

        const spawnArgs = [scriptPath, 'grade', '--image', tempPath, '--target', cleanTarget];
        if (cleanScript) {
          spawnArgs.push('--script', cleanScript);
        }

        return await new Promise((resolve, reject) => {
          const child = spawn(pythonPath, spawnArgs, {
            cwd: path.dirname(scriptPath),
            env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
          });

          let stdout = '';
          let stderr = '';
          const timer = setTimeout(() => {
            try {
              child.kill();
            } catch {
              // ignore
            }
            reject(new Error('Handwriting CLI timed out after 15s'));
          }, 15000);

          child.stdout.on('data', (chunk) => {
            stdout += chunk.toString('utf8');
          });

          child.stderr.on('data', (chunk) => {
            stderr += chunk.toString('utf8');
          });

          child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
          });
          child.on('close', (code) => {
            clearTimeout(timer);
            if (code !== 0) {
              reject(new Error(stderr.trim() || `Python exited with code ${code}`));
              return;
            }

            try {
              resolve(JSON.parse(stdout.trim()));
            } catch (error) {
              reject(new Error(`Unable to parse AI output: ${stdout}`));
            }
          });
        });
      } catch (cliErr) {
        console.warn('[AI Grader] CLI grading failed:', cliErr.message);
        return {
          error: cliErr.message || 'Handwriting recognition failed.',
          identity: null,
          quality: { percent: 0.0 },
        };
      } finally {
        try {
          fs.unlinkSync(tempPath);
        } catch (error) {
          // Ignore cleanup failures for temporary image files.
        }
      }
    });

    ipcMain.handle('ai:getStatus', async (event) => {
      assertTrustedSender(event);
      const binExists = Boolean(getLlamaBinaryPath());
      const modelExists = Boolean(getModelPath());
      return {
        isAvailable: binExists && modelExists,
        isRunning: Boolean(llamaProcess && !llamaProcess.killed && llamaProcess.exitCode === null),
        isReady: isLlamaReady,
        modelName: 'Qwen 2.5 1.5B Instruct',
        port: llamaPort,
        host: '127.0.0.1',
      };
    });

    ipcMain.handle('ai:checkSentence', async (event, sentence, targetLevel) => {
      assertTrustedSender(event);
      const cleanSentence = sanitizeUserText(sentence, 500);
      if (!cleanSentence) return null;
      const allowedLevels = ['N5', 'N4', 'N3', 'N2', 'N1'];
      const cleanLevel = allowedLevels.includes(targetLevel) ? targetLevel : 'N5';

      const systemPrompt = `You are a Japanese grammar expert and teacher. Analyze the user's Japanese sentence according to JLPT standards.
Output MUST be strict JSON only, with no markdown code blocks or text outside JSON:
{
  "original": "<the user sentence verbatim>",
  "overallVerdict": "Natural Japanese",
  "score": 95,
  "politenessLevel": "Polite (丁寧語)",
  "targetLevel": "${cleanLevel}",
  "particles": [
    { "particle": "は", "romaji": "wa", "role": "Topic Marker", "note": "Marks topic" }
  ],
  "grammarPoints": [
    { "point": "Verb Pattern", "explanation": "Grammar rule explanation" }
  ],
  "corrections": [],
  "nativeAlternative": "Natural sentence phrasing",
  "encouragement": "Encouraging tip"
}`;

      const userPrompt = `Target Level: ${cleanLevel}\nAnalyze this Japanese sentence:\n${cleanSentence}`;

      try {
        const rawText = await queryLlamaChat([
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ], 700, 0.2, 12000);

        const parsed = extractJsonFromLLM(rawText, false);
        const particles = Array.isArray(parsed.particles)
          ? parsed.particles.slice(0, 16).map((p) => ({
              particle: sanitizeAiField(p?.particle || ''),
              romaji: sanitizeAiField(p?.romaji || ''),
              role: sanitizeAiField(p?.role || ''),
              note: sanitizeAiField(p?.note || ''),
            })).filter((p) => p.particle)
          : [];
        const grammarPoints = Array.isArray(parsed.grammarPoints)
          ? parsed.grammarPoints.slice(0, 8).map((g) => ({
              point: sanitizeAiField(g?.point || ''),
              explanation: sanitizeAiField(g?.explanation || ''),
            })).filter((g) => g.point || g.explanation)
          : [];
        const corrections = Array.isArray(parsed.corrections)
          ? parsed.corrections.slice(0, 8).map((c) => sanitizeAiField(typeof c === 'string' ? c : (c?.explanation || c?.issue || ''))).filter(Boolean)
          : [];

        return {
          original: cleanSentence,
          overallVerdict: sanitizeAiField(parsed.overallVerdict) || 'Analysis Complete',
          score: clampScore(Number.isFinite(Number(parsed.score)) ? Number(parsed.score) : 80),
          politenessLevel: sanitizeAiField(parsed.politenessLevel) || 'Mixed / Neutral',
          targetLevel: cleanLevel,
          particles,
          grammarPoints,
          corrections,
          nativeAlternative: sanitizeAiField(parsed.nativeAlternative) || cleanSentence,
          encouragement: sanitizeAiField(parsed.encouragement) || 'Keep practicing sentence construction daily!',
          isFallback: false,
        };
      } catch (err) {
        console.warn('[AI IPC] checkSentence fallback triggered:', err.message);
        return null;
      }
    });

    ipcMain.handle('ai:explainMistake', async (event, data) => {
      assertTrustedSender(event);
      if (!data || typeof data !== 'object') return null;
      const prompt = sanitizeUserText(data.prompt, 400);
      const selectedOption = sanitizeUserText(data.selectedOption, 200);
      const correctOption = sanitizeUserText(data.correctOption, 200);
      const explanation = sanitizeUserText(data.explanation, 500);
      const category = sanitizeUserText(data.category, 100);
      if (!correctOption) return null;

      const systemPrompt = `You are a warm, encouraging Japanese tutor helping an English-speaking student understand why their quiz answer was incorrect.
Explain clearly in simple, natural English why "${correctOption}" is the correct answer and how it differs from "${selectedOption || 'the other option'}".
Never output HTML entities (such as &lt;, &gt;, &mdash;). Never output HTML or XML tags (such as <target>). Write plain, friendly English with Japanese script and romaji.
Output MUST be strict JSON only with no markdown:
{
  "title": "AI Coach Breakdown",
  "explanation": "Clear explanation of why the correct answer is right and why the chosen option doesn't fit",
  "tip": "Helpful grammar rule, pronunciation tip, or memory trick",
  "nextStep": "One practical practice tip"
}`;

      const userPrompt = `Question: "${prompt}"\nUser chose: "${selectedOption || 'Skipped'}"\nCorrect answer: "${correctOption}"\nCategory: ${category || 'Japanese Grammar'}\nLesson Note: ${explanation || 'None'}`;

      try {
        const rawText = await queryLlamaChat([
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ], 450, 0.2, 12000);

        const parsed = extractJsonFromLLM(rawText, false);
        const resultExplanation = sanitizeAiField(parsed.explanation);
        const resultTip = sanitizeAiField(parsed.tip);

        if (resultExplanation && resultExplanation.length >= 15) {
          return {
            title: sanitizeAiField(parsed.title) || 'AI Coach Breakdown',
            explanation: resultExplanation,
            tip: resultTip || `Remember: "${correctOption}" is the correct form here.`,
            nextStep: sanitizeAiField(parsed.nextStep) || 'Practice pronouncing the correct expression aloud.',
          };
        }
        throw new Error('AI explanation too short or missing');
      } catch (err) {
        console.warn('[AI IPC] explainMistake fallback triggered:', err.message);
        return null;
      }
    });

    ipcMain.handle('ai:chat', async (event, data) => {
      assertTrustedSender(event);
      if (!data || typeof data !== 'object') return null;
      const userMessage = sanitizeUserText(data.userMessage, 500);
      if (!userMessage) return null;

      const SCENARIO_INSTRUCTIONS = {
        'ramen-shop': 'Scenario: Ordering at a Japanese ramen shop. You are the friendly ramen shop clerk (店員). Keep dialogue realistic to ordering noodles, toppings, size, or paying.',
        'station-directions': 'Scenario: Asking for directions at a Japanese train station. You are a helpful station attendant (駅員). Guide the learner with simple platform, line, or exit phrases.',
        'hotel-checkin': 'Scenario: Hotel front-desk check-in. You are the courteous hotel receptionist. Help the learner with reservation name, room key, breakfast hours, or Wi-Fi.',
      };
      const hasScenario = typeof data.scenarioId === 'string' && Object.prototype.hasOwnProperty.call(SCENARIO_INSTRUCTIONS, data.scenarioId);
      const scenarioContext = hasScenario ? SCENARIO_INSTRUCTIONS[data.scenarioId] : 'Scenario: Everyday polite Japanese conversation.';

      const systemInstruction = `${scenarioContext}
Speak simple, natural Japanese suitable for learners (1-2 short sentences), followed by an English translation in parentheses.
Prefer responding as strict JSON: {"reply": "<Japanese response (English translation)>", "feedback": "<one concise grammar/politeness tip on the learner's last message, or null>"}`;

      const safeHistory = Array.isArray(data.history)
        ? data.history.slice(-12)
            .filter((m) => m && typeof m.content === 'string' && m.content.trim())
            .map((m) => ({
              role: m.role === 'user' ? 'user' : 'assistant',
              content: sanitizeUserText(m.content, 500),
            }))
        : [];

      const chatMessages = [
        { role: 'system', content: systemInstruction },
        ...safeHistory,
        { role: 'user', content: userMessage },
      ];

      try {
        const reply = await queryLlamaChat(chatMessages, 250, 0.5, 12000);
        try {
          const parsed = extractJsonFromLLM(reply, false);
          const content = sanitizeAiField(parsed.reply || parsed.content);
          if (content) {
            const feedback = sanitizeAiField(parsed.feedback);
            return {
              role: 'assistant',
              content,
              feedback: feedback && feedback.toLowerCase() !== 'null' ? feedback : null,
            };
          }
        } catch {
          // Plain-text conversational reply fallback when small model skips JSON wrapper
        }
        const cleanReply = sanitizeAiField(reply);
        if (!cleanReply) return null;
        return {
          role: 'assistant',
          content: cleanReply,
          feedback: null,
        };
      } catch (err) {
        console.warn('[AI IPC] chat fallback triggered:', err.message);
        return null;
      }
    });

    ipcMain.handle('ai:generateLessonQuiz', async (event, data) => {
      assertTrustedSender(event);
      if (!data || typeof data !== 'object') return null;
      const title = sanitizeUserText(data.title, 120) || 'Japanese Lesson';
      const shortTitle = sanitizeUserText(data.shortTitle, 80);
      const subtitle = sanitizeUserText(data.subtitle, 160);
      const level = ['N5', 'N4', 'N3'].includes(data.level) ? data.level : 'N5';
      const count = Math.min(15, Math.max(1, Math.trunc(Number(data.count) || 8)));
      const rules = Array.isArray(data.rules) ? data.rules : [];
      const tables = Array.isArray(data.tables) ? data.tables : [];
      const examples = Array.isArray(data.examples) ? data.examples : [];

      const ruleSummary = rules
        .slice(0, 3)
        .map((r) => {
          const ruleTitle = sanitizeUserText(r?.title, 100);
          const formula = sanitizeUserText(r?.formula, 150);
          const expl = sanitizeUserText(r?.explanation, 250);
          return [ruleTitle, formula, expl].filter(Boolean).join(': ');
        })
        .filter(Boolean)
        .join('\n')
        .slice(0, 1200);

      const tablesSummary = tables
        .slice(0, 2)
        .map((t) => {
          const tTitle = sanitizeUserText(t?.title, 100);
          const headers = Array.isArray(t?.headers)
            ? t.headers.slice(0, 8).map((h) => sanitizeUserText(String(h ?? ''), 60)).filter(Boolean).join(' | ')
            : '';
          const rows = Array.isArray(t?.rows)
            ? t.rows
                .slice(0, 6)
                .map((row) =>
                  Array.isArray(row)
                    ? row.slice(0, 8).map((cell) => sanitizeUserText(String(cell ?? ''), 80)).filter(Boolean).join(' | ')
                    : sanitizeUserText(typeof row === 'string' ? row : '', 160)
                )
                .filter(Boolean)
                .join('\n')
            : '';
          return [tTitle, headers, rows].filter(Boolean).join('\n');
        })
        .filter(Boolean)
        .join('\n\n')
        .slice(0, 1500);

      const exampleSummary = examples
        .slice(0, 4)
        .map((e) => {
          const jp = sanitizeUserText(e?.jp || e?.ja, 160);
          const en = sanitizeUserText(e?.en, 160);
          return jp ? `${jp}${en ? ` (${en})` : ''}` : '';
        })
        .filter(Boolean)
        .join('\n')
        .slice(0, 1000);

      const systemPrompt = `You are a Japanese pedagogical exam generator for JLPT ${level}.
Generate ${count} fresh, educational quiz questions for the lesson "${shortTitle || title}".
Focus strictly on this lesson's grammar formulas, reference tables, vocabulary, and sentence construction.
Output MUST be strict JSON only (an array of question objects), with NO markdown formatting, no code blocks:
[
  {
    "id": "ai-gen-1",
    "type": "multiple-choice",
    "prompt": "Complete the sentence with the correct form:",
    "question": "Example sentence...",
    "romaji": "Example romaji...",
    "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "romajiOptions": ["Romaji A", "Romaji B", "Romaji C", "Romaji D"],
    "correctAnswer": 1,
    "explanation": "Clear grammatical explanation"
  }
]
Important: Distribute correctAnswer index randomly across 0, 1, 2, and 3. Provide plausible distractors.`;

      const userPrompt = `Lesson: ${title} (${subtitle || ''})
Grammar Rules:
${ruleSummary || 'Standard Japanese structure'}
Reference Tables:
${tablesSummary || 'N/A'}
Key Examples:
${exampleSummary || 'Standard polite Japanese'}
Generate ${count} varied quiz questions adhering to the format.`;

      try {
        const rawText = await queryLlamaChat([
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ], 1400, 0.4, 15000);
        const parsed = extractJsonFromLLM(rawText, true);
        if (Array.isArray(parsed)) {
          const valid = parsed
            .filter((q) => (
              q
              && typeof q === 'object'
              && typeof q.question === 'string'
              && q.question.trim().length > 0
              && Array.isArray(q.options)
              && q.options.length >= 2
              && q.options.length <= 6
              && q.options.every((o) => typeof o === 'string' && o.trim().length > 0)
              && Number.isInteger(q.correctAnswer)
              && q.correctAnswer >= 0
              && q.correctAnswer < q.options.length
            ))
            .slice(0, count)
            .map((q, idx) => {
              const cleanQuestion = sanitizeAiField(q.question);
              const cleanOptions = q.options.map((o) => sanitizeAiField(o));
              if (!cleanQuestion || cleanOptions.some((o) => !o)) {
                return null;
              }
              const cleanRomajiOptions = Array.isArray(q.romajiOptions) && q.romajiOptions.length === q.options.length
                ? q.romajiOptions.map((r) => sanitizeAiField(typeof r === 'string' ? r : ''))
                : undefined;
              return {
                id: sanitizeAiField(typeof q.id === 'string' ? q.id : '') || `ai-gen-${idx + 1}`,
                type: 'multiple-choice',
                prompt: sanitizeAiField(q.prompt) || 'Choose the best answer:',
                question: cleanQuestion,
                romaji: sanitizeAiField(q.romaji),
                options: cleanOptions,
                ...(cleanRomajiOptions ? { romajiOptions: cleanRomajiOptions } : {}),
                correctAnswer: q.correctAnswer,
                explanation: sanitizeAiField(q.explanation),
              };
            })
            .filter(Boolean);
          if (valid.length > 0) {
            return valid;
          }
        }
        return null;
      } catch (err) {
        console.warn('[AI IPC] generateLessonQuiz fallback triggered:', err.message);
        return null;
      }
    });

    ipcMain.handle('ping', (event) => {
      assertTrustedSender(event);
      return 'pong';
    });

    startLlamaServer();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('before-quit', () => {
    shutdownChildProcesses();
  });

  app.on('will-quit', () => {
    shutdownChildProcesses();
  });

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, () => {
      shutdownChildProcesses();
      app.quit();
    });
  }

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}