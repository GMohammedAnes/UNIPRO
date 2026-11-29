// UNIPRO Form Configuration
// Change these values to control where form data is sent

window.FORM_CONFIG = {
  // ===== FORM SUBMISSION ENDPOINT =====
  // Option 1: Formspree (free, no backend needed) - https://formspree.io
  // endpoint: 'https://formspree.io/f/YOUR_FORMSPREE_ID',

  // Option 2: Netlify Forms (free on Netlify) - just add netlify attribute to form
  // endpoint: '/',  // Netlify handles automatically

  // Option 3: Web3Forms (free, no backend needed) - https://web3forms.com
  // 1. Go to web3forms.com → Create Form → enter xxmaxx560@gmail.com
  // 2. Copy Access Key → Replace 'YOUR_WEB3FORMS_KEY' below
  // 3. Add hidden fields to forms (see index.html)
  endpoint: 'https://api.web3forms.com/submit',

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
    statement: 'statement',
    // Web3Forms required hidden fields
    access_key: 'access_key',
    subject: 'subject',
    from_name: 'from_name'
  },

  proposeFields: {
    founder: 'founder_name',
    proposalEmail: 'email',
    newClub: 'club_name',
    newCategory: 'category',
    founders: 'founding_members',
    mission: 'mission',
    // Web3Forms required hidden fields
    access_key: 'access_key',
    subject: 'subject',
    from_name: 'from_name'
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