const { app, BrowserWindow, ipcMain } = require('electron/main');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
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
} = require('./src/database');

const gotTheLock = app.requestSingleInstanceLock();

let mainWindow = null;
let llamaProcess = null;
let isLlamaReady = false;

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


function startLlamaServer() {
  const binPath = getLlamaBinaryPath();
  const modelPath = getModelPath();

  if (!binPath || !modelPath) {
    console.log('[AI Server] Binary or model not found yet. Binary:', binPath, 'Model:', modelPath);
    return;
  }

  if (llamaProcess && !llamaProcess.killed) {
    console.log('[AI Server] llama-server is already running');
    return;
  }

  const port = '8080';
  const host = '127.0.0.1';
  const args = [
    '-m', modelPath,
    '--host', host,
    '--port', port,
    '-c', '2048',
    '-n', '512',
    '--threads', '4',
  ];

  console.log(`[AI Server] Spawning: ${binPath} ${args.join(' ')}`);
  try {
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
  }
}

function stopLlamaServer() {
  if (llamaProcess && !llamaProcess.killed) {
    console.log('[AI Server] Stopping llama-server...');
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', llamaProcess.pid.toString(), '/f', '/t']);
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

function queryLlamaChat(messages, maxTokens = 600, temperature = 0.3) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    });

    const options = {
      hostname: '127.0.0.1',
      port: 8080,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: 35000,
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
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 720,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      devTools: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      require('electron').shell.openExternal(url);
    }
    return { action: 'deny' };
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
    // UPSERT operation: Insert or replace the mastery level.
    const stmt = db.prepare('INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?, ?, ?) ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery');
    stmt.run(1, hiragana, mastery);
  });

  ipcMain.handle('db:recordReview', (event, script, char, score) => {
    return recordReview(1, script, char, score);
  });

  ipcMain.handle('db:getSRSQueue', (event, limit) => {
    return getSRSQueue(1, limit || 20);
  });

  ipcMain.handle('db:getStats', (event) => {
    return getStats(1);
  });

  ipcMain.handle('db:getStreakHistory', (event) => {
    return getStreakHistory(1);
  });

  ipcMain.handle('db:getWeakCharacters', (event, limit) => {
    return getWeakCharacters(1, limit || 8);
  });

  ipcMain.handle('db:getSettings', () => {
    return getSettings();
  });

  ipcMain.handle('db:saveSetting', (event, key, value) => {
    return saveSetting(key, value);
  });

  ipcMain.handle('db:getLessonProgress', () => {
    return getLessonProgress(1);
  });

  ipcMain.handle('db:saveLessonProgress', (event, lessonId, completed, quizScore) => {
    return saveLessonProgress(1, lessonId, completed, quizScore);
  });

  ipcMain.handle('db:getScriptMastery', (event, script) => {
    return getScriptMastery(1, script || 'kanji');
  });

  ipcMain.handle('db:setCharLearned', (event, script, char, isLearned) => {
    return setCharLearned(1, script || 'hiragana', char, isLearned);
  });

  ipcMain.handle('db:resetAllProgress', () => {
    return resetAllProgress(1);
  });

  ipcMain.handle('ai:gradeImage', async (event, dataUrl, targetChar, script) => {
    const tempDir = app.getPath('temp');
    const tempPath = path.join(tempDir, `hirakanjee-${Date.now()}.png`);
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    fs.writeFileSync(tempPath, Buffer.from(base64Data, 'base64'));

    const pythonCandidates = [
      process.env.PYTHON,
      process.env.PYTHON_PATH,
      'python',
      'python3',
      'C:/Python313/python.exe',
    ].filter(Boolean);

    const pythonPath = pythonCandidates[0];
    const scriptPath = path.join(__dirname, 'python', 'ai_check.py');

    const spawnArgs = [scriptPath, 'grade', '--image', tempPath, '--target', targetChar || 'あ'];
    if (script) {
      spawnArgs.push('--script', script);
    }

    try {
      const output = await new Promise((resolve, reject) => {
        const child = spawn(pythonPath, spawnArgs, {
          cwd: __dirname,
          env: process.env,
        });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (chunk) => {
          stdout += chunk.toString();
        });

        child.stderr.on('data', (chunk) => {
          stderr += chunk.toString();
        });

        child.on('error', reject);
        child.on('close', (code) => {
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

      return output;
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
      port: 8080,
      host: '127.0.0.1',
    };
  });

  ipcMain.handle('ai:checkSentence', async (event, sentence, targetLevel) => {
    const systemPrompt = `You are a Japanese grammar expert and teacher. Analyze the user's Japanese sentence according to JLPT standards.
Output MUST be strict JSON only, with no markdown code blocks or text outside JSON:
{
  "original": "${sentence.replace(/"/g, '\\"')}",
  "overallVerdict": "Natural Japanese",
  "score": 95,
  "politenessLevel": "Polite (丁寧語)",
  "targetLevel": "${targetLevel || 'N5'}",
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

    const userPrompt = `Sentence: "${sentence}"\nTarget Level: ${targetLevel || 'N5'}`;

    try {
      const rawText = await queryLlamaChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ], 700, 0.2);

      const cleaned = rawText.replace(/```json\s*|```\s*/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.warn('[AI IPC] checkSentence fallback triggered:', err.message);
      return null;
    }
  });

  ipcMain.handle('ai:explainMistake', async (event, data) => {
    const { prompt, selectedOption, correctOption, explanation, category } = data;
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
      ], 450, 0.2);

      let cleaned = rawText.replace(/```json\s*|```\s*/g, '').trim();

      // Decode any HTML entities if present
      cleaned = cleaned
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&mdash;/g, '—')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/<[^>]+>/g, '');

      const parsed = JSON.parse(cleaned);

      const sanitizeField = (text) => {
        if (!text || typeof text !== 'string') return '';
        return text
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&mdash;/g, '—')
          .replace(/<[^>]+>/g, '')
          .replace(/::[a-z0-9_.-]+::/gi, '')
          .trim();
      };

      const resultExplanation = sanitizeField(parsed.explanation);
      const resultTip = sanitizeField(parsed.tip);

      // Verify that output is legitimate and not gibberish
      if (resultExplanation && resultExplanation.length >= 15 && !resultExplanation.includes('broken')) {
        return {
          title: parsed.title || 'AI Coach Breakdown',
          explanation: resultExplanation,
          tip: resultTip || `Remember: "${correctOption}" is the correct form here.`,
          nextStep: sanitizeField(parsed.nextStep) || 'Practice pronouncing the correct expression aloud.',
        };
      }
      throw new Error('AI output was malformed or suspicious');
    } catch (err) {
      console.warn('[AI IPC] explainMistake fallback triggered:', err.message);
      return null;
    }
  });

  ipcMain.handle('ai:chat', async (event, data) => {
    const { scenarioId, history, userMessage } = data;
    const systemInstruction = `You are a conversational partner in Japan. Speak simple, natural Japanese suitable for learners. Provide English translation in parentheses after each sentence. Keep responses short (1-2 sentences).`;

    const chatMessages = [
      { role: 'system', content: systemInstruction },
      ...(history || []).map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      })),
      { role: 'user', content: userMessage },
    ];

    try {
      const reply = await queryLlamaChat(chatMessages, 250, 0.5);
      return {
        role: 'assistant',
        content: reply.trim(),
        feedback: 'Your response was grammatically clear and appropriate for this context!',
      };
    } catch (err) {
      console.warn('[AI IPC] chat fallback triggered:', err.message);
      return null;
    }
  });

  ipcMain.handle('ai:generateLessonQuiz', async (event, data) => {
    const { title, shortTitle, subtitle, rules = [], tables = [], examples = [], count = 8, level = 'N5' } = data;
    const ruleSummary = (rules || []).slice(0, 3).map((r) => `${r.title}: ${r.formula || ''} ${r.explanation || ''}`).join('\n');
    const exampleSummary = (examples || []).slice(0, 4).map((e) => `${e.jp || e.ja} (${e.en})`).join('\n');

    const systemPrompt = `You are a Japanese pedagogical exam generator for JLPT ${level}.
Generate ${count} fresh, educational quiz questions for the lesson "${shortTitle || title}".
Focus strictly on this lesson's grammar formulas, vocabulary, and sentence construction.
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
Key Examples:
${exampleSummary || 'Standard polite Japanese'}
Generate ${count} varied quiz questions adhering to the format.`;

    try {
      const rawText = await queryLlamaChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], 1400, 0.4);
      const cleaned = rawText.replace(/```json\s*|```\s*/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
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
  stopLlamaServer();
});

app.on('will-quit', () => {
  stopLlamaServer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
}