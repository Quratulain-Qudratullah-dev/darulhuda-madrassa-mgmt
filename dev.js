import { spawn } from 'child_process';

console.log('\x1b[32m%s\x1b[0m', 'Starting Dar-ul-Huda Madrassa Management System (Backend + Frontend)...');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

// 1. Start Express Backend API Server
const serverProc = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: true,
});

// 2. Start Vite React Frontend
const clientProc = spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
  stdio: 'inherit',
  shell: true,
});

function cleanup() {
  console.log('\nShutting down servers...');
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
