const fs = require('fs');
const JavaScriptObfuscator = require('javascript-obfuscator');

const bundlePath = './dist/bundles/android/index.android.bundle';

const inputCode = fs.readFileSync(bundlePath, 'utf8');

const obfuscationResult = JavaScriptObfuscator.obfuscate(inputCode, {
  compact: true,
  controlFlowFlattening: true,
  deadCodeInjection: true,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: 'hexadecimal',
  renameGlobals: false,
  stringArray: true,
  stringArrayThreshold: 0.75,
});

fs.writeFileSync(bundlePath, obfuscationResult.getObfuscatedCode(), 'utf8');

console.log('✅ Obfuscation completed');

