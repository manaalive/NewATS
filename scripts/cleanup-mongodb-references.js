#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Function to recursively find all JS files in a directory
function findJSFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findJSFiles(filePath, fileList);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Function to clean up MongoDB references in a file
function cleanupFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Track changes for logging
    const changes = [];
    
    // Pattern 1: Replace ._id with .id (most common case)
    const pattern1 = /(\w+)\._id(?!\w)/g;
    if (pattern1.test(content)) {
      content = content.replace(pattern1, '$1.id');
      changes.push('Replaced ._id with .id');
      modified = true;
    }
    
    // Pattern 2: Replace _id: in object destructuring and comparisons
    const pattern2 = /(\w+\s*===?\s*)\w+\._id/g;
    if (pattern2.test(content)) {
      content = content.replace(/(\w+\s*===?\s*)\w+\._id/g, '$1$2.id');
      changes.push('Fixed _id comparisons');
      modified = true;
    }
    
    // Pattern 3: Replace _id in find operations
    const pattern3 = /\.find\(\w+\s*=>\s*\w+\._id\s*===?\s*/g;
    if (pattern3.test(content)) {
      content = content.replace(/\.find\(\w+\s*=>\s*\w+\._id\s*===?\s*/g, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed find operations with _id');
      modified = true;
    }
    
    // Pattern 4: Replace _id in filter operations
    const pattern4 = /\.filter\(\w+\s*=>\s*\w+\._id\s*!==?\s*/g;
    if (pattern4.test(content)) {
      content = content.replace(/\.filter\(\w+\s*=>\s*\w+\._id\s*!==?\s*/g, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed filter operations with _id');
      modified = true;
    }
    
    // Pattern 5: Replace _id in map operations
    const pattern5 = /\.map\(\w+\s*=>\s*\w+\._id\)/g;
    if (pattern5.test(content)) {
      content = content.replace(pattern5, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed map operations with _id');
      modified = true;
    }
    
    // Pattern 6: Replace key={item._id} with key={item.id}
    const pattern6 = /key=\{\w+\._id\}/g;
    if (pattern6.test(content)) {
      content = content.replace(pattern6, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed React key props');
      modified = true;
    }
    
    // Pattern 7: Replace value={item._id} with value={item.id}
    const pattern7 = /value=\{\w+\._id\}/g;
    if (pattern7.test(content)) {
      content = content.replace(pattern7, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed React value props');
      modified = true;
    }
    
    // Pattern 8: Replace || item._id with || item.id
    const pattern8 = /\|\|\s*\w+\._id/g;
    if (pattern8.test(content)) {
      content = content.replace(pattern8, (match) => {
        return match.replace('._id', '.id');
      });
      changes.push('Fixed fallback _id references');
      modified = true;
    }
    
    // Pattern 9: Replace user._id || user.id with just user.id
    const pattern9 = /(\w+)\.id\s*\|\|\s*\1\._id/g;
    if (pattern9.test(content)) {
      content = content.replace(pattern9, '$1.id');
      changes.push('Simplified id || _id to just id');
      modified = true;
    }
    
    // Pattern 10: Replace _id || id with just id
    const pattern10 = /(\w+)\._id\s*\|\|\s*\1\.id/g;
    if (pattern10.test(content)) {
      content = content.replace(pattern10, '$1.id');
      changes.push('Simplified _id || id to just id');
      modified = true;
    }
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Updated: ${filePath}`);
      changes.forEach(change => console.log(`   - ${change}`));
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Main execution
function main() {
  console.log('🧹 Starting MongoDB reference cleanup...\n');
  
  const clientSrcPath = path.join(__dirname, 'client', 'src');
  
  if (!fs.existsSync(clientSrcPath)) {
    console.error('❌ client/src directory not found');
    process.exit(1);
  }
  
  const jsFiles = findJSFiles(clientSrcPath);
  console.log(`📁 Found ${jsFiles.length} JavaScript files to process\n`);
  
  let processedCount = 0;
  let modifiedCount = 0;
  
  jsFiles.forEach(filePath => {
    processedCount++;
    const wasModified = cleanupFile(filePath);
    if (wasModified) {
      modifiedCount++;
    }
  });
  
  console.log(`\n📊 Cleanup Summary:`);
  console.log(`   - Files processed: ${processedCount}`);
  console.log(`   - Files modified: ${modifiedCount}`);
  console.log(`   - Files unchanged: ${processedCount - modifiedCount}`);
  
  if (modifiedCount > 0) {
    console.log(`\n✅ MongoDB reference cleanup completed successfully!`);
    console.log(`   Please review the changes and test the application.`);
  } else {
    console.log(`\n✨ No MongoDB references found to clean up.`);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { cleanupFile, findJSFiles };
