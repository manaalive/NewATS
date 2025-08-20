/**
 * Context Manager Utility
 * Helps manage tasks within context length limits
 */

class ContextManager {
  constructor(maxTokens = 50000) {
    this.maxTokens = maxTokens;
    this.currentUsage = 0;
  }

  // Estimate token count for text
  estimateTokens(text) {
    // Rough estimation: 1 token ~= 4 characters
    return Math.ceil(text.length / 4);
  }

  // Check if we can proceed with additional content
  canProceed(additionalContent) {
    const additionalTokens = this.estimateTokens(additionalContent);
    return (this.currentUsage + additionalTokens) < this.maxTokens;
  }

  // Break task into manageable chunks
  chunkTask(task, chunkSize = this.maxTokens * 0.8) {
    const chunks = [];
    let currentChunk = '';
    let currentSize = 0;
    
    task.split('\n').forEach(line => {
      const lineSize = this.estimateTokens(line);
      
      if (currentSize + lineSize > chunkSize) {
        chunks.push(currentChunk);
        currentChunk = '';
        currentSize = 0;
      }
      
      currentChunk += line + '\n';
      currentSize += lineSize;
    });
    
    if (currentChunk) chunks.push(currentChunk);
    return chunks;
  }

  // Save progress to tracker file
  async saveProgress(trackerPath, progressData) {
    // Implementation would use filesystem API
    console.log(`Progress saved to ${trackerPath}`);
  }
}

module.exports = ContextManager;
