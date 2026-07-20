const fs = require('fs');
const path = require('path');

const srcDir = __dirname;
const distDir = path.join(__dirname, 'dist');

function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) {
    fs.mkdirSync(to, { recursive: true });
  }
  fs.readdirSync(from).forEach(element => {

    if (element === 'node_modules' || element === 'dist' || element === 'build.js' || element === 'package.json' || element.endsWith('.zip') || element.startsWith('.')) {
      return;
    }
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
      console.log(`Copied: ${path.join(to, element)}`);
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

console.log('Starting production build...');

if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
  console.log('Cleaned existing dist directory.');
}

copyFolderSync(srcDir, distDir);

console.log('\nProduction build completed successfully! Your files are in the "dist" folder.');
