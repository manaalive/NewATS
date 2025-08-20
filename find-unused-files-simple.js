#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Finding unused files in your codebase...\n');

// Method 1: Find files that are never imported/required
console.log('📋 METHOD 1: Files with zero grep references');
console.log('='.repeat(50));

const searchDirs = ['client/src', 'server'];
const extensions = ['.js', '.jsx', '.ts', '.tsx'];

function getAllFiles(dir, basePath = '') {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const relativePath = path.join(basePath, item);
    
    // Skip node_modules and other irrelevant directories
    if (item === 'node_modules' || item === '.git' || item === 'build' || item === 'dist') {
      continue;
    }
    
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...getAllFiles(fullPath, relativePath));
    } else if (extensions.some(ext => item.endsWith(ext))) {
      files.push({
        fullPath,
        relativePath,
        name: item,
        nameWithoutExt: path.parse(item).name,
        dir: basePath
      });
    }
  }
  
  return files;
}

// Get all files
const allFiles = [];
for (const dir of searchDirs) {
  allFiles.push(...getAllFiles(dir));
}

console.log(`Found ${allFiles.length} files to check\n`);

// Check each file for references
const potentiallyUnused = [];
const importantFiles = new Set([
  'index.js', 'App.js', 'index.html', 'package.json',
  'database.js', 'config.js'
]);

for (const file of allFiles) {
  // Skip important entry points and config files
  if (importantFiles.has(file.name)) {
    continue;
  }
  
  // Skip test files (you might want to keep these)
  if (file.name.includes('.test.') || file.name.includes('.spec.')) {
    continue;
  }
  
  // Skip migration files (usually referenced by filename)
  if (file.relativePath.includes('migration')) {
    continue;
  }
  
  try {
    // Search for references to this file (without extension)
    const searchPattern = file.nameWithoutExt;
    
    // Use grep to search for references
    let hasReferences = false;
    
    for (const searchDir of searchDirs) {
      try {
        // Search for imports/requires of this file
        const grepCommand = `grep -r --include="*.js" --include="*.jsx" --include="*.ts" --include="*.tsx" "${searchPattern}" ${searchDir} 2>/dev/null || true`;
        const result = execSync(grepCommand, { encoding: 'utf8' });
        
        // Filter out self-references and check if there are actual imports
        const lines = result.split('\n').filter(line => {
          if (!line.trim()) return false;
          
          // Skip the file referencing itself
          if (line.includes(file.relativePath)) return false;
          
          // Look for actual import/require statements
          return line.includes('import') || line.includes('require') || line.includes('from');
        });
        
        if (lines.length > 0) {
          hasReferences = true;
          break;
        }
      } catch (error) {
        // Continue if grep fails
      }
    }
    
    if (!hasReferences) {
      potentiallyUnused.push(file);
    }
    
  } catch (error) {
    console.warn(`Warning: Could not check ${file.relativePath}`);
  }
}

// Group results by directory
const byDirectory = {};
for (const file of potentiallyUnused) {
  const dir = file.dir || 'root';
  if (!byDirectory[dir]) byDirectory[dir] = [];
  byDirectory[dir].push(file);
}

console.log('🗑️  POTENTIALLY UNUSED FILES:');
console.log('='.repeat(30));

if (potentiallyUnused.length === 0) {
  console.log('✅ No obviously unused files found!');
} else {
  console.log(`Found ${potentiallyUnused.length} potentially unused files:\n`);
  
  for (const [dir, files] of Object.entries(byDirectory)) {
    console.log(`📂 ${dir}/`);
    for (const file of files.sort((a, b) => a.name.localeCompare(b.name))) {
      console.log(`   - ${file.name}`);
    }
    console.log('');
  }
}

console.log('\n📋 METHOD 2: Manual checks you can do');
console.log('='.repeat(40));
console.log('1. Check for duplicate/backup files:');
console.log('   - Files ending with .backup, .temp, .old, -old, -backup');
console.log('   - Files with similar names (e.g., Component.js and Component-new.js)');
console.log('');
console.log('2. Check test/debug files:');
console.log('   - Files in scripts/ folder that were used for debugging');
console.log('   - Files with "test", "debug", "temp" in the name');
console.log('');
console.log('3. Check migration files:');
console.log('   - Old migration files that are no longer needed');
console.log('   - MongoDB migration files if you\'ve fully moved to PostgreSQL');

// Find obvious candidates
console.log('\n🎯 OBVIOUS CLEANUP CANDIDATES:');
console.log('='.repeat(35));

const cleanupCandidates = allFiles.filter(file => {
  const name = file.name.toLowerCase();
  return (
    name.includes('.backup') ||
    name.includes('.temp') ||
    name.includes('.old') ||
    name.includes('-old') ||
    name.includes('-backup') ||
    name.includes('-temp') ||
    name.includes('unused') ||
    name.includes('deprecated')
  );
});

if (cleanupCandidates.length > 0) {
  for (const file of cleanupCandidates) {
    console.log(`🗑️  ${file.relativePath}`);
  }
} else {
  console.log('✅ No obvious backup/temp files found');
}

console.log('\n⚠️  IMPORTANT WARNINGS:');
console.log('='.repeat(25));
console.log('- Always review files before deleting');
console.log('- Some files might be referenced dynamically');
console.log('- Entry points and config files are excluded from this analysis');
console.log('- Test the application after removing any files');
console.log('- Consider using version control to safely experiment with deletions');
