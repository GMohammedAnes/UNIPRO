// UNIPRO Form Configuration
// Change these values to control where form data is sent

window.FORM_CONFIG = {
  // ===== FORM SUBMISSION ENDPOINT =====
  // Option 1: Formspree (free, no backend needed) - https://formspree.io
  // endpoint: 'https://formspree.io/f/YOUR_FORMSPREE_ID',

  // Option 2: Netlify Forms (free on Netlify) - just add netlify attribute to form
  // endpoint: '/',  // Netlify handles automatically

  // Option 3: Your own backend / serverless function
  endpoint: 'https://script.google.com/macros/s/AKfycbz9zcb4iKZAgHErbJMqkvpsFVqjOuGul0p_XSCBew60I3blscmvV_yexqYkLRqCW4SZ/exec',

  // Option 4: EmailJS (client-side email) - https://www.emailjs.com
  // endpoint: 'emailjs',

  // CURRENT: Set to 'demo' to keep local preview only (no email sent)
  // endpoint: 'demo',

  // ===== EMAILJS CONFIG (if using EmailJS) =====
  emailjs: {
    serviceId: 'YOUR_SERVICE_ID',
    templateId: 'YOUR_TEMPLATE_ID',
    publicKey: 'YOUR_PUBLIC_KEY'
  },

  // ===== FORM FIELDS MAPPING =====
  // Maps form field IDs to backend field names
  joinFields: {
    clubSelect: 'club_id',
    fullName: 'full_name',
    studentId: 'student_id',
    email: 'email',
    major: 'major',
    statement: 'statement'
  },

  proposeFields: {
    founder: 'founder_name',
    proposalEmail: 'email',
    newClub: 'club_name',
    newCategory: 'category',
    founders: 'founding_members',
    mission: 'mission'
  },

  // ===== SUCCESS/ERROR MESSAGES =====
  messages: {
    submitting: 'Submitting...',
    success: 'Thank you! Your submission has been received.',
    error: 'Something went wrong. Please try again or contact us directly.',
    networkError: 'Network error. Please check your connection and try again.',
    validationError: 'Please fill in all required fields correctly.'
  }
};

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.FORM_CONFIG;
}