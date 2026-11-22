const fs = require('fs');
const path = require('path');

const extraResource = ['bin', 'models', 'python']
  .map((dir) => path.join(__dirname, dir))
  .filter((dirPath) => fs.existsSync(dirPath));

module.exports = {
  packagerConfig: {
    name: 'Hirakanjee',
    executableName: 'hirakanjee',
    asar: {
      unpack: '**/*.{node,dll,so,dylib}',
    },
    extraResource,
    ignore: [
      /^\/\.git($|\/)/,
      /^\/\.vscode($|\/)/,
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
      /\.pyc$/i,
      /__pycache__/i,
    ],
  },
  makers: [],
};
