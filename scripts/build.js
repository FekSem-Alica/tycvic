'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'docs');

const JS_FILES = [
  'server.js',
  'public/js/i18n.js',
  'public/js/animations.js',
  'public/js/bodymap.js',
  'public/js/store.js',
  'public/js/brain.js',
  'public/js/audio.js',
  'public/js/app.js',
  'public/service-worker.js'
];

// 1. Verify syntax of every JS file
for (const rel of JS_FILES) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'inherit' });
}

// 2. Clean and copy public/ -> docs/ for GitHub Pages static PWA build
fs.rmSync(OUT, { recursive: true, force: true });

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    // Skip legacy unused exercises.js (app loads public/data/exercises.json)
    if (entry.name === 'exercises.js') continue;
    const srcPath = path.join(from, entry.name);
    const dstPath = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, dstPath);
    else fs.copyFileSync(srcPath, dstPath);
  }
}

copyDir(SRC, OUT);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

const exercises = JSON.parse(fs.readFileSync(path.join(OUT, 'data', 'exercises.json'), 'utf8'));
console.log(`TyCvič build OK -> docs/ (${exercises.length} exercises, ready for GitHub Pages)`);
