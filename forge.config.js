const fs = require('fs');
const path = require('path');

const extraResource = ['bin', 'models', 'python']
  .map((dir) => path.join(__dirname, dir))
  .filter((dirPath) => fs.existsSync(dirPath));

const UNUSED_BIN_IMPL_DLLS = new Set([
  'llama-batched-bench-impl.dll',
  'llama-bench-impl.dll',
  'llama-cli-impl.dll',
  'llama-completion-impl.dll',
  'llama-fit-params-impl.dll',
  'llama-perplexity-impl.dll',
  'llama-quantize-impl.dll',
]);

function pruneStagedPython(pythonDir) {
  if (!fs.existsSync(pythonDir)) return;
  const trainDir = path.join(pythonDir, 'train');
  if (fs.existsSync(trainDir)) {
    fs.rmSync(trainDir, { recursive: true, force: true });
  }
  for (const entry of fs.readdirSync(pythonDir, { withFileTypes: true })) {
    const fullPath = path.join(pythonDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__pycache__' || entry.name === 'train') {
        fs.rmSync(fullPath, { recursive: true, force: true });
      } else {
        pruneStagedPython(fullPath);
      }
    } else if (/\.(pyc|pyo|pth|pt|db|sqlite.*)$/i.test(entry.name)) {
      fs.rmSync(fullPath, { force: true });
    }
  }
}

function pruneStagedBin(binDir, platform) {
  if (!fs.existsSync(binDir)) return;
  const serverExe = platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  for (const entry of fs.readdirSync(binDir, { withFileTypes: true })) {
    const fullPath = path.join(binDir, entry.name);
    if (entry.isDirectory()) {
      fs.rmSync(fullPath, { recursive: true, force: true });
      continue;
    }
    const lower = entry.name.toLowerCase();
    if (lower === serverExe) continue;
    if (lower.endsWith('.exe') || UNUSED_BIN_IMPL_DLLS.has(lower)) {
      fs.rmSync(fullPath, { force: true });
    }
  }
}

const optionalPlugins = [];
try {
  require.resolve('@electron-forge/plugin-auto-unpack-natives');
  optionalPlugins.push({ name: '@electron-forge/plugin-auto-unpack-natives', config: {} });
} catch {
  // Not installed in package.json yet
}

const optionalMakers = [];
try {
  require.resolve('@electron-forge/maker-zip');
  optionalMakers.push({ name: '@electron-forge/maker-zip', platforms: ['win32', 'darwin', 'linux'] });
} catch {
  // Not installed in package.json yet
}

module.exports = {
  packagerConfig: {
    name: 'Hirakanjee',
    executableName: 'hirakanjee',
    asar: {
      unpack: '**/*.{node,dll,so,dylib}',
    },
    extraResource,
    afterCopyExtraResources: [
      (buildPath, _electronVersion, platform, _arch, callback) => {
        try {
          const resourcesDir =
            platform === 'darwin'
              ? path.join(buildPath, 'Hirakanjee.app', 'Contents', 'Resources')
              : path.join(buildPath, 'resources');
          pruneStagedPython(path.join(resourcesDir, 'python'));
          pruneStagedBin(path.join(resourcesDir, 'bin'), platform);
          callback();
        } catch (err) {
          callback(err);
        }
      },
    ],
    ignore: [
      /^\/\.git($|\/)/,
      /^\/\.vscode($|\/)/,
      /^\/\.agents($|\/)/,
      /^\/\.claude($|\/)/,
      /^\/\.env/,
      /^\/src($|\/)/,
      /^\/vite\.config\.js$/,
      /^\/forge\.config\.js$/,
      /^\/bin($|\/)/,
      /^\/models($|\/)/,
      /^\/python($|\/)/,
      /^\/dataset($|\/)/,
      /^\/tests($|\/)/,
      /^\/scratch($|\/)/,
      /^\/out($|\/)/,
      /\.db(-wal|-shm)?$/i,
      /\.sqlite.*$/i,
      /\.gguf$/i,
      /\.pth$/i,
      /\.pt$/i,
      /\.pyc$/i,
      /__pycache__/i,
    ],
  },
  plugins: optionalPlugins,
  makers: optionalMakers,
};
