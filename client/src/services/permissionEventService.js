class PermissionEventService {
  constructor() {
    this.listeners = new Set();
  }

  /**
   * Subscribe to permission refresh events
   * @param {Function} callback - Function to call when permissions need refresh
   */
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notify all subscribers that permissions need to be refreshed
   */
  notifyRefresh() {
    console.log('🔄 Broadcasting permission refresh to all components...');
    this.listeners.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in permission refresh callback:', error);
      }
    });
  }

  /**
   * Check for permission updates periodically
   */
  startPolling(intervalMs = 30000) { // 30 seconds
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }

    this.pollingInterval = setInterval(() => {
      // This could be enhanced to check a server endpoint for permission changes
      // For now, we'll rely on manual triggers
    }, intervalMs);
  }

  /**
   * Stop polling for permission updates
   */
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }
}

// Create and export a singleton instance
const permissionEventService = new PermissionEventService();
export default permissionEventService;
