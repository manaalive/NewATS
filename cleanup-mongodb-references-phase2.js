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

// Function to clean up remaining MongoDB references in a file
function cleanupFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Track changes for logging
    const changes = [];
    
    // Pattern 1: Fix application?._id references
    const pattern1 = /application\?\._id/g;
    if (pattern1.test(content)) {
      content = content.replace(pattern1, 'application?.id');
      changes.push('Fixed application?._id references');
      modified = true;
    }
    
    // Pattern 2: Fix job?._id references
    const pattern2 = /job\?\._id/g;
    if (pattern2.test(content)) {
      content = content.replace(pattern2, 'job?.id');
      changes.push('Fixed job?._id references');
      modified = true;
    }
    
    // Pattern 3: Fix currentStage?._id references
    const pattern3 = /currentStage\?\._id/g;
    if (pattern3.test(content)) {
      content = content.replace(pattern3, 'currentStage?.id');
      changes.push('Fixed currentStage?._id references');
      modified = true;
    }
    
    // Pattern 4: Fix stage?._id references
    const pattern4 = /stage\?\._id/g;
    if (pattern4.test(content)) {
      content = content.replace(pattern4, 'stage?.id');
      changes.push('Fixed stage?._id references');
      modified = true;
    }
    
    // Pattern 5: Fix toStage?._id references
    const pattern5 = /toStage\?\._id/g;
    if (pattern5.test(content)) {
      content = content.replace(pattern5, 'toStage?.id');
      changes.push('Fixed toStage?._id references');
      modified = true;
    }
    
    // Pattern 6: Fix client?._id references
    const pattern6 = /client\?\._id/g;
    if (pattern6.test(content)) {
      content = content.replace(pattern6, 'client?.id');
      changes.push('Fixed client?._id references');
      modified = true;
    }
    
    // Pattern 7: Fix user?._id references
    const pattern7 = /user\?\._id/g;
    if (pattern7.test(content)) {
      content = content.replace(pattern7, 'user?.id');
      changes.push('Fixed user?._id references');
      modified = true;
    }
    
    // Pattern 8: Fix selectedUser?._id references
    const pattern8 = /selectedUser\?\._id/g;
    if (pattern8.test(content)) {
      content = content.replace(pattern8, 'selectedUser?.id');
      changes.push('Fixed selectedUser?._id references');
      modified = true;
    }
    
    // Pattern 9: Fix applicant?._id references
    const pattern9 = /applicant\?\._id/g;
    if (pattern9.test(content)) {
      content = content.replace(pattern9, 'applicant?.id');
      changes.push('Fixed applicant?._id references');
      modified = true;
    }
    
    // Pattern 10: Fix selectedApplicantForTagging?._id references
    const pattern10 = /selectedApplicantForTagging\?\._id/g;
    if (pattern10.test(content)) {
      content = content.replace(pattern10, 'selectedApplicantForTagging?.id');
      changes.push('Fixed selectedApplicantForTagging?._id references');
      modified = true;
    }
    
    // Pattern 11: Fix currentCurrency?._id references
    const pattern11 = /currentCurrency\?\._id/g;
    if (pattern11.test(content)) {
      content = content.replace(pattern11, 'currentCurrency?.id');
      changes.push('Fixed currentCurrency?._id references');
      modified = true;
    }
    
    // Pattern 12: Fix supervisor?._id references
    const pattern12 = /supervisor\?\._id/g;
    if (pattern12.test(content)) {
      content = content.replace(pattern12, 'supervisor?.id');
      changes.push('Fixed supervisor?._id references');
      modified = true;
    }
    
    // Pattern 13: Fix defaultCurrency?._id references
    const pattern13 = /defaultCurrency\?\._id/g;
    if (pattern13.test(content)) {
      content = content.replace(pattern13, 'defaultCurrency?.id');
      changes.push('Fixed defaultCurrency?._id references');
      modified = true;
    }
    
    // Pattern 14: Fix selectedStage?._id references
    const pattern14 = /selectedStage\?\._id/g;
    if (pattern14.test(content)) {
      content = content.replace(pattern14, 'selectedStage?.id');
      changes.push('Fixed selectedStage?._id references');
      modified = true;
    }
    
    // Pattern 15: Fix currencies.find(c => c.code === 'USD')?._id
    const pattern15 = /currencies\.find\([^)]+\)\?\._id/g;
    if (pattern15.test(content)) {
      content = content.replace(pattern15, (match) => {
        return match.replace('?._id', '?.id');
      });
      changes.push('Fixed currencies.find()._id references');
      modified = true;
    }
    
    // Pattern 16: Fix || client._id || client?.id patterns (simplify to just client?.id)
    const pattern16 = /client\?\._id\s*\|\|\s*client\.id/g;
    if (pattern16.test(content)) {
      content = content.replace(pattern16, 'client?.id');
      changes.push('Simplified client?._id || client.id to client?.id');
      modified = true;
    }
    
    // Pattern 17: Fix || client.id || client?._id patterns (simplify to just client?.id)
    const pattern17 = /client\.id\s*\|\|\s*client\?\._id/g;
    if (pattern17.test(content)) {
      content = content.replace(pattern17, 'client?.id');
      changes.push('Simplified client.id || client?._id to client?.id');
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
  console.log('🧹 Starting MongoDB reference cleanup - Phase 2...\n');
  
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
    console.log(`\n✅ MongoDB reference cleanup Phase 2 completed successfully!`);
    console.log(`   Please review the changes and test the application.`);
  } else {
    console.log(`\n✨ No additional MongoDB references found to clean up.`);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { cleanupFile, findJSFiles };
