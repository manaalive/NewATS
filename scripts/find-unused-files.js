#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration
const config = {
  // Directories to scan
  scanDirs: ['client/src', 'server'],
  
  // File extensions to check
  extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
  
  // Files/patterns to ignore
  ignore: [
    'node_modules',
    '.git',
    'build',
    'dist',
    'coverage',
    '.env',
    'package.json',
    'package-lock.json',
    'yarn.lock',
    '.gitignore',
    'README.md',
    // Test files (you might want to keep these)
    /\.test\./,
    /\.spec\./,
    // Entry points
    'index.js',
    'App.js',
    'index.html',
    // Config files
    /config\./,
    /\.config\./,
    // Migration files (usually referenced by filename)
    /migrations?\//,
    /seeds?\//
  ],
  
  // Import patterns to search for
  importPatterns: [
    // require statements
    /require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
    // ES6 imports
    /import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/g,
    // Dynamic imports
    /import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
    // React lazy imports
    /React\.lazy\s*\(\s*\(\s*\)\s*=>\s*import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)\s*\)/g
  ]
};

class UnusedFileFinder {
  constructor() {
    this.allFiles = new Set();
    this.referencedFiles = new Set();
    this.fileContents = new Map();
  }

  // Get all files in the project
  getAllFiles(dir, basePath = '') {
    const files = [];
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const relativePath = path.join(basePath, item);

      // Skip ignored items
      if (this.shouldIgnore(relativePath)) continue;

      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        files.push(...this.getAllFiles(fullPath, relativePath));
      } else if (this.isValidFile(item)) {
        files.push({
          fullPath,
          relativePath,
          name: item,
          dir: basePath
        });
      }
    }

    return files;
  }

  // Check if file should be ignored
  shouldIgnore(filePath) {
    return config.ignore.some(pattern => {
      if (typeof pattern === 'string') {
        return filePath.includes(pattern);
      } else if (pattern instanceof RegExp) {
        return pattern.test(filePath);
      }
      return false;
    });
  }

  // Check if file has valid extension
  isValidFile(filename) {
    return config.extensions.some(ext => filename.endsWith(ext));
  }

  // Read file content
  readFileContent(filePath) {
    try {
      return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
      console.warn(`Warning: Could not read file ${filePath}`);
      return '';
    }
  }

  // Extract imports from file content
  extractImports(content) {
    const imports = new Set();
    
    for (const pattern of config.importPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        imports.add(match[1]);
      }
    }
    
    return imports;
  }

  // Resolve import path to actual file
  resolveImportPath(importPath, fromDir) {
    // Handle relative imports
    if (importPath.startsWith('./') || importPath.startsWith('../')) {
      const resolved = path.resolve(fromDir, importPath);
      const relativePath = path.relative(process.cwd(), resolved);
      
      // Try different extensions
      for (const ext of config.extensions) {
        const withExt = relativePath + ext;
        if (this.allFiles.has(withExt)) {
          return withExt;
        }
        
        // Try index files
        const indexPath = path.join(relativePath, 'index' + ext);
        if (this.allFiles.has(indexPath)) {
          return indexPath;
        }
      }
      
      return relativePath;
    }
    
    // Handle absolute imports (from src root)
    if (!importPath.startsWith('.')) {
      // Try to resolve from client/src or server
      for (const scanDir of config.scanDirs) {
        const resolved = path.join(scanDir, importPath);
        
        for (const ext of config.extensions) {
          const withExt = resolved + ext;
          if (this.allFiles.has(withExt)) {
            return withExt;
          }
          
          const indexPath = path.join(resolved, 'index' + ext);
          if (this.allFiles.has(indexPath)) {
            return indexPath;
          }
        }
      }
    }
    
    return null;
  }

  // Main analysis function
  analyze() {
    console.log('🔍 Scanning for files...');
    
    // Get all files
    const allFilesList = [];
    for (const scanDir of config.scanDirs) {
      if (fs.existsSync(scanDir)) {
        allFilesList.push(...this.getAllFiles(scanDir));
      }
    }
    
    // Build file sets
    for (const file of allFilesList) {
      this.allFiles.add(file.relativePath);
      this.fileContents.set(file.relativePath, {
        ...file,
        content: this.readFileContent(file.fullPath)
      });
    }
    
    console.log(`📁 Found ${this.allFiles.size} files to analyze`);
    console.log('🔗 Analyzing imports...');
    
    // Analyze imports
    for (const [filePath, fileData] of this.fileContents) {
      const imports = this.extractImports(fileData.content);
      
      for (const importPath of imports) {
        const resolved = this.resolveImportPath(importPath, path.dirname(fileData.fullPath));
        if (resolved && this.allFiles.has(resolved)) {
          this.referencedFiles.add(resolved);
        }
      }
    }
    
    // Find unused files
    const unusedFiles = [];
    for (const filePath of this.allFiles) {
      if (!this.referencedFiles.has(filePath)) {
        const fileData = this.fileContents.get(filePath);
        unusedFiles.push(fileData);
      }
    }
    
    return {
      totalFiles: this.allFiles.size,
      referencedFiles: this.referencedFiles.size,
      unusedFiles: unusedFiles.sort((a, b) => a.relativePath.localeCompare(b.relativePath))
    };
  }

  // Generate report
  generateReport(results) {
    console.log('\n📊 UNUSED FILES ANALYSIS REPORT');
    console.log('================================');
    console.log(`Total files scanned: ${results.totalFiles}`);
    console.log(`Referenced files: ${results.referencedFiles}`);
    console.log(`Potentially unused files: ${results.unusedFiles.length}`);
    
    if (results.unusedFiles.length === 0) {
      console.log('\n✅ No unused files found!');
      return;
    }
    
    console.log('\n🗑️  POTENTIALLY UNUSED FILES:');
    console.log('==============================');
    
    // Group by directory
    const byDirectory = {};
    for (const file of results.unusedFiles) {
      const dir = file.dir || 'root';
      if (!byDirectory[dir]) byDirectory[dir] = [];
      byDirectory[dir].push(file);
    }
    
    for (const [dir, files] of Object.entries(byDirectory)) {
      console.log(`\n📂 ${dir}/`);
      for (const file of files) {
        console.log(`   - ${file.name}`);
      }
    }
    
    console.log('\n⚠️  WARNING: Please review these files carefully before deleting!');
    console.log('   - Some files might be referenced dynamically');
    console.log('   - Entry points and config files are usually excluded');
    console.log('   - Test files might be intentionally unused in production');
  }
}

// Run the analysis
if (require.main === module) {
  const finder = new UnusedFileFinder();
  const results = finder.analyze();
  finder.generateReport(results);
}

module.exports = UnusedFileFinder;
