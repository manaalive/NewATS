// Debug script to check frontend form submission
// This script can be run in the browser console to test form submission

console.log('🔍 Debugging frontend resume upload...');

// Function to simulate form submission
function debugResumeUpload() {
  // Check if we're on the applicant form page
  const currentUrl = window.location.href;
  console.log('Current URL:', currentUrl);
  
  // Check if form elements exist
  const fileInput = document.querySelector('input[type="file"]');
  const nameInput = document.querySelector('input[placeholder*="Jane"]');
  const emailInput = document.querySelector('input[type="email"]');
  const phoneInput = document.querySelector('input[placeholder*="123"]');
  const saveButton = document.querySelector('button:contains("Save Applicant")') || 
                    document.querySelector('button[type="submit"]') ||
                    Array.from(document.querySelectorAll('button')).find(btn => 
                      btn.textContent.includes('Save'));
  
  console.log('Form elements found:');
  console.log('- File input:', !!fileInput);
  console.log('- Name input:', !!nameInput);
  console.log('- Email input:', !!emailInput);
  console.log('- Phone input:', !!phoneInput);
  console.log('- Save button:', !!saveButton);
  
  // Check if job selection exists
  const jobAutocomplete = document.querySelector('[role="combobox"]');
  const jobChips = document.querySelectorAll('[data-tag-index]');
  console.log('- Job selection:', !!jobAutocomplete);
  console.log('- Selected jobs:', jobChips.length);
  
  // Check form validation state
  if (nameInput) console.log('Name value:', nameInput.value);
  if (emailInput) console.log('Email value:', emailInput.value);
  if (phoneInput) console.log('Phone value:', phoneInput.value);
  if (fileInput) console.log('File selected:', fileInput.files.length > 0 ? fileInput.files[0].name : 'None');
  
  // Check for any error messages
  const errorMessages = document.querySelectorAll('[role="alert"], .error, .MuiFormHelperText-error');
  console.log('Error messages found:', errorMessages.length);
  errorMessages.forEach((error, index) => {
    console.log(`Error ${index + 1}:`, error.textContent);
  });
  
  // Check network requests when save button is clicked
  if (saveButton) {
    console.log('Adding click listener to save button...');
    saveButton.addEventListener('click', function(e) {
      console.log('💾 Save button clicked!');
      console.log('Form data at submission:');
      
      // Log form data
      const formData = new FormData();
      if (nameInput) formData.append('name', nameInput.value);
      if (emailInput) formData.append('email', emailInput.value);
      if (phoneInput) formData.append('phone', phoneInput.value);
      if (fileInput && fileInput.files[0]) formData.append('resume', fileInput.files[0]);
      
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }
    });
  }
  
  return {
    fileInput,
    nameInput,
    emailInput,
    phoneInput,
    saveButton,
    jobAutocomplete,
    selectedJobs: jobChips.length
  };
}

// Run the debug function
const elements = debugResumeUpload();

// Export for manual testing
window.debugResumeUpload = debugResumeUpload;
window.debugElements = elements;

console.log('✅ Debug script loaded. You can run debugResumeUpload() anytime.');
