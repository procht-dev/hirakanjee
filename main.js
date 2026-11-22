const { app, BrowserWindow, ipcMain } = require('electron/main');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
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
let llamaPort = 8080;

let pythonWorker = null;
let pythonStdoutBuf = '';
let pythonReqSeq = 0;
const pendingPythonGrades = new Map();
let resolvedPythonCache = null;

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
  return startPort;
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
    path.join(process.resourcesPath || '', 'python', 'python.exe'),
    path.join(__dirname, '.venv', 'Scripts', 'python.exe'),
    path.join(__dirname, '.venv', 'bin', 'python'),
    'python',
    'python3',
    'C:/Python313/python.exe',
  ].filter(Boolean);

  for (const candidate of candidates) {
    const isFile = path.isAbsolute(candidate) || candidate.includes('/') || candidate.includes('\\');
    if (isFile && !fs.existsSync(candidate)) continue;
    try {
      execFileSync(candidate, ['--version'], { stdio: 'ignore', timeout: 2500 });
      resolvedPythonCache = candidate;
      return candidate;
    } catch {
      // Try next Python executable candidate
    }
  }
  return 'python';
}

function rejectAllPendingPythonGrades(reason) {
  for (const [id, entry] of pendingPythonGrades.entries()) {
    clearTimeout(entry.timer);
    entry.reject(new Error(reason));
    pendingPythonGrades.delete(id);
  }
}

function ensurePythonWorker() {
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

  worker.stdout.on('data', (chunk) => {
    pythonStdoutBuf += chunk.toString('utf8');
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
      reject(new Error('Handwriting recognition timed out after 15s'));
    }, timeoutMs);

    pendingPythonGrades.set(reqId, { resolve, reject, timer });

    try {
      worker.stdin.write(JSON.stringify({ id: reqId, command: 'grade', ...payload }) + '\n');
    } catch (err) {
      clearTimeout(timer);
      pendingPythonGrades.delete(reqId);
      reject(err);
    }
  });
}

async function startLlamaServer() {
  const binPath = getLlamaBinaryPath();
  const modelPath = getModelPath();

  if (!binPath || !modelPath) {
    console.log('[AI Server] Binary or model not found yet. Binary:', binPath, 'Model:', modelPath);
    return;
  }

  if (isStartingLlama || (llamaProcess && !llamaProcess.killed)) {
    console.log('[AI Server] llama-server is already running');
    return;
  }

  isStartingLlama = true;
  try {
    const host = '127.0.0.1';
    llamaPort = await findAvailablePort(8080, host, 10);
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
    llamaProcess = spawn(binPath, args, {
      cwd: path.dirname(binPath),
      detached: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    llamaProcess.stdout.on('data', (data) => {
      const msg = data.toString();
      if (msg.includes('HTTP server listening') || msg.includes('ready') || msg.includes('all slots are idle')) {
        isLlamaReady = true;
      }
    });

    llamaProcess.stderr.on('data', (data) => {
      const msg = data.toString();
      if (msg.includes('HTTP server listening') || msg.includes('ready') || msg.includes('all slots are idle')) {
        isLlamaReady = true;
      }
    });

    llamaProcess.on('exit', (code, signal) => {
      console.log(`[AI Server] Process exited with code ${code}, signal ${signal}`);
      isLlamaReady = false;
      llamaProcess = null;
    });

    llamaProcess.on('error', (err) => {
      console.error('[AI Server] Process error:', err);
      isLlamaReady = false;
      llamaProcess = null;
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

function queryLlamaChat(messages, maxTokens = 600, temperature = 0.3, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    });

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
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const reply = parsed?.choices?.[0]?.message?.content || '';
          resolve(reply);
        } catch (err) {
          reject(new Error(`Failed to parse LLM response: ${body}`));
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('LLM request timed out'));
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
    if (url.startsWith('https:') || url.startsWith('http:')) {
      require('electron').shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowedDev = isDev && url.startsWith('http://localhost:5173');
    if (!url.startsWith('file://') && !allowedDev) {
      event.preventDefault();
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    const prodIndex = path.join(__dirname, 'dist-renderer', 'index.html');
    if (fs.existsSync(prodIndex)) {
      mainWindow.loadFile(prodIndex);
    } else {
      mainWindow.loadFile(path.join(__dirname, 'index.html'));
    }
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

  // IPC handlers for database
  ipcMain.handle('db:getMastery', (event, hiragana) => {
    // For now, we assume a single user with id 1
    const stmt = db.prepare('SELECT mastery FROM WritingMastery WHERE user_id = ? AND hiragana = ?');
    const result = stmt.get(1, hiragana);
    return result ? result.mastery : 0;
  });

  ipcMain.handle('db:setMastery', (event, hiragana, mastery) => {
    if (!hiragana || typeof hiragana !== 'string') {
      throw new Error('Invalid character');
    }
    const safeMastery = Math.round(clampScore(mastery));
    const stmt = db.prepare('INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?, ?, ?) ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery');
    stmt.run(1, hiragana, safeMastery);
  });

  ipcMain.handle('db:recordReview', (event, script, char, score) => {
    if (!char || typeof char !== 'string') {
      throw new Error('Invalid character for review');
    }
    return recordReview(1, script || 'hiragana', char, clampScore(score));
  });

  ipcMain.handle('db:getSRSQueue', (event, limit) => {
    const safeLimit = Number.isInteger(Number(limit)) ? Math.max(1, Math.min(100, Number(limit))) : 20;
    return getSRSQueue(1, safeLimit);
  });

  ipcMain.handle('db:getStats', (event) => {
    return getStats(1);
  });

  ipcMain.handle('db:getStreakHistory', (event) => {
    return getStreakHistory(1);
  });

  ipcMain.handle('db:getWeakCharacters', (event, limit) => {
    const safeLimit = Number.isInteger(Number(limit)) ? Math.max(1, Math.min(50, Number(limit))) : 8;
    return getWeakCharacters(1, safeLimit);
  });

  ipcMain.handle('db:getSettings', () => {
    return getSettings();
  });

  ipcMain.handle('db:saveSetting', (event, key, value) => {
    if (!key || typeof key !== 'string') {
      throw new Error('Invalid setting key');
    }
    return saveSetting(key, value);
  });

  ipcMain.handle('db:getLessonProgress', () => {
    return getLessonProgress(1);
  });

  ipcMain.handle('db:saveLessonProgress', (event, lessonId, completed, quizScore) => {
    if (!lessonId || typeof lessonId !== 'string') {
      throw new Error('Invalid lessonId');
    }
    return saveLessonProgress(1, lessonId, Boolean(completed), clampScore(quizScore));
  });

  ipcMain.handle('db:getScriptMastery', (event, script) => {
    return getScriptMastery(1, script || 'kanji');
  });

  ipcMain.handle('db:setCharLearned', (event, script, char, isLearned) => {
    if (!char || typeof char !== 'string') {
      throw new Error('Invalid character');
    }
    return setCharLearned(1, script || 'hiragana', char, Boolean(isLearned));
  });

  ipcMain.handle('db:resetAllProgress', () => {
    return resetAllProgress(1);
  });

  ipcMain.handle('ai:gradeImage', async (event, dataUrl, targetChar, script) => {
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

    const cleanTarget = typeof targetChar === 'string' && targetChar.trim() ? targetChar.trim().slice(0, 16) : 'あ';
    const cleanScript = ['hiragana', 'katakana', 'kanji'].includes(script) ? script : null;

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
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    fs.writeFileSync(tempPath, Buffer.from(base64Data, 'base64'));

    const pythonPath = resolvePythonExecutable();
    const scriptPath = getPythonScriptPath();

    const spawnArgs = [scriptPath, 'grade', '--image', tempPath, '--target', cleanTarget];
    if (cleanScript) {
      spawnArgs.push('--script', cleanScript);
    }

    try {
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
    } finally {
      try {
        fs.unlinkSync(tempPath);
      } catch (error) {
        // Ignore cleanup failures for temporary image files.
      }
    }
  });

  ipcMain.handle('ai:getStatus', async () => {
    const binExists = Boolean(getLlamaBinaryPath());
    const modelExists = Boolean(getModelPath());
    return {
      isAvailable: binExists && modelExists,
      isRunning: Boolean(llamaProcess && !llamaProcess.killed),
      isReady: isLlamaReady,
      modelName: 'Qwen 2.5 1.5B Instruct',
      port: llamaPort,
      host: '127.0.0.1',
    };
  });

  ipcMain.handle('ai:checkSentence', async (event, sentence, targetLevel) => {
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
    if (!data || typeof data !== 'object') return null;
    const userMessage = sanitizeUserText(data.userMessage, 500);
    if (!userMessage) return null;

    const SCENARIO_INSTRUCTIONS = {
      'ramen-shop': 'Scenario: Ordering at a Japanese ramen shop. You are the friendly ramen shop clerk (店員). Keep dialogue realistic to ordering noodles, toppings, size, or paying.',
      'station-directions': 'Scenario: Asking for directions at a Japanese train station. You are a helpful station attendant (駅員). Guide the learner with simple platform, line, or exit phrases.',
      'hotel-checkin': 'Scenario: Hotel front-desk check-in. You are the courteous hotel receptionist. Help the learner with reservation name, room key, breakfast hours, or Wi-Fi.',
    };
    const scenarioContext = SCENARIO_INSTRUCTIONS[data.scenarioId] || 'Scenario: Everyday polite Japanese conversation.';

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
      .map((r) => `${r?.title || ''}: ${r?.formula || ''} ${r?.explanation || ''}`.trim())
      .filter(Boolean)
      .join('\n');
    const tablesSummary = tables
      .slice(0, 2)
      .map((t) => {
        const headers = Array.isArray(t?.headers) ? t.headers.join(' | ') : '';
        const rows = Array.isArray(t?.rows)
          ? t.rows.slice(0, 6).map((row) => (Array.isArray(row) ? row.join(' | ') : String(row))).join('\n')
          : '';
        return [t?.title, headers, rows].filter(Boolean).join('\n');
      })
      .filter(Boolean)
      .join('\n\n');
    const exampleSummary = examples
      .slice(0, 4)
      .map((e) => `${e?.jp || e?.ja || ''} (${e?.en || ''})`.trim())
      .filter(Boolean)
      .join('\n');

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
        const valid = parsed.filter((q) => (
          q
          && typeof q === 'object'
          && typeof q.question === 'string'
          && Array.isArray(q.options)
          && q.options.length >= 2
          && Number.isInteger(q.correctAnswer)
          && q.correctAnswer >= 0
          && q.correctAnswer < q.options.length
        ));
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

  ipcMain.handle('ping', () => 'pong');

  startLlamaServer();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  stopPythonWorker();
  stopLlamaServer();
});

app.on('will-quit', () => {
  stopPythonWorker();
  stopLlamaServer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
}