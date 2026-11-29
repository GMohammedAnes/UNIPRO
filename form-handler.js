/**
 * UNIPRO Form Handler
 * Handles form submission for Join/Propose forms
 * Reads configuration from config.js (FORM_CONFIG)
 * Uses event delegation for dynamically rendered forms (SPA)
 */

class FormHandler {
  constructor(config) {
    this.config = config;
    this.init();
  }

  init() {
    // Use event delegation - attach to document, works for dynamically rendered forms
    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.id === 'joinPanel') {
        e.preventDefault();
        this.handleSubmit(e, 'join');
      } else if (form.id === 'proposePanel') {
        e.preventDefault();
        this.handleSubmit(e, 'propose');
      }
    });
  }

  async handleSubmit(event, formType) {
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const statusEl = document.getElementById('formStatus');

    // Validate form
    if (!this.validateForm(form)) {
      statusEl.textContent = this.config.messages.validationError;
      statusEl.style.color = '#800020';
      return;
    }

    // Collect form data
    const formData = this.collectFormData(form, formType);

    // Show submitting state
    submitBtn.disabled = true;
    submitBtn.innerHTML = this.config.messages.submitting;
    statusEl.textContent = '';
    statusEl.style.color = '';

    try {
      let result;

      switch (this.config.endpoint) {
        case 'demo':
          result = await this.submitDemo(formData, formType);
          break;
        case 'emailjs':
          result = await this.submitEmailJS(formData, formType);
          break;
        default:
          // Custom endpoint (Formspree, Netlify, own backend)
          result = await this.submitToEndpoint(formData, formType);
      }

      if (result.success) {
        this.showSuccess(statusEl, form);
      } else {
        this.showError(statusEl, result.message || this.config.messages.error);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      this.showError(statusEl, this.config.messages.networkError);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = formType === 'join'
        ? 'Preview membership application <span>→</span>'
        : 'Preview club proposal <span>→</span>';
    }
  }

  validateForm(form) {
    // HTML5 validation
    return form.checkValidity();
  }

  collectFormData(form, formType) {
    const fieldMap = formType === 'join' ? this.config.joinFields : this.config.proposeFields;
    const data = { form_type: formType };

    for (const [fieldId, backendKey] of Object.entries(fieldMap)) {
      const element = form.querySelector(`#${fieldId}`);
      if (element) {
        data[backendKey] = element.value.trim();
      }
    }

    // Add timestamp
    data.submitted_at = new Date().toISOString();

    return data;
  }

  async submitDemo(formData, formType) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Show preview modal (existing behavior)
    const join = formType === 'join';
    const subject = join
      ? document.getElementById('clubSelect').options[document.getElementById('clubSelect').selectedIndex].text
      : formData.club_name;
    const name = join ? formData.full_name : formData.founder_name;
    const statement = join ? formData.statement : formData.mission;

    const esc = s => s.replace(/[&<>"']/g, c => ({
      '&': '&', '<': '<', '>': '>', '"': '"', "'": '''
    }[c]));

    const modalContent = `
      <div class="eyebrow">Local preview only</div>
      <h2 id="modalTitle">Your ${join ? 'application' : 'proposal'} preview</h2>
      <h3>${esc(subject)}</h3>
      <p>Prepared by ${esc(name)}.</p>
      <h3>${join ? 'Statement of interest' : 'Mission & proposed activities'}</h3>
      <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(statement)}</p>
      <h3>Nothing has been submitted</h3>
      <p>This is a demo preview. No information was sent, stored, or shared.</p>
    `;

    const modalContentEl = document.getElementById('modalContent');
    const detailEl = document.getElementById('detail');
    if (modalContentEl && detailEl) {
      modalContentEl.innerHTML = modalContent;
      detailEl.showModal();
    }

    return { success: true };
  }

  async submitToEndpoint(formData, formType) {
    const endpoint = this.config.endpoint;

    // Prepare form data for submission
    const formDataObj = new FormData();
    for (const [key, value] of Object.entries(formData)) {
      formDataObj.append(key, value);
    }

    // Determine content type based on endpoint
    const isFormspree = endpoint.includes('formspree.io');
    const isNetlify = endpoint === '/' || endpoint.includes('.netlify.app') || endpoint.includes('.netlify.com');
    const isWeb3Forms = endpoint.includes('web3forms.com');
    const isGoogleScript = endpoint.includes('script.google.com');

    const options = {
      method: 'POST',
      headers: isFormspree ? { 'Accept': 'application/json' } : {},
      body: isFormspree || isNetlify || isWeb3Forms ? formDataObj : JSON.stringify(formData)
    };

    if (!isFormspree && !isNetlify && !isWeb3Forms) {
      options.headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(endpoint, options);

    if (response.ok) {
      if (isFormspree) {
        const result = await response.json();
        return { success: result.ok !== false };
      }
      // Web3Forms returns JSON with { success: true }
      if (isWeb3Forms) {
        try {
          const result = await response.json();
          return { success: result.success === true };
        } catch {
          return { success: true };
        }
      }
      // Google Apps Script returns JSON with { ok: true }
      if (isGoogleScript) {
        try {
          const result = await response.json();
          return { success: result.ok === true };
        } catch {
          return { success: true };
        }
      }
      return { success: true };
        } catch {
          return { success: true }; // Assume success if no error
        }
      }
      return { success: true };
    }

    // Try to get error message from response
    let errorMsg = `Server error: ${response.status}`;
    try {
      const err = await response.json();
      if (err.error) errorMsg = err.error;
    } catch {}
    return { success: false, message: errorMsg };
  }

  async submitEmailJS(formData, formType) {
    if (typeof emailjs === 'undefined') {
      throw new Error('EmailJS not loaded. Add <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>');
    }

    const { serviceId, templateId, publicKey } = this.config.emailjs;

    // Initialize EmailJS if not already
    if (!emailjs.init) {
      emailjs.init(publicKey);
    }

    const templateParams = {
      ...formData,
      form_type: formType === 'join' ? 'Membership Application' : 'Club Proposal',
      to_email: 'unipro@university.edu' // Change to your recipient email
    };

    const response = await emailjs.send(serviceId, templateId, templateParams);

    return { success: response.status === 200 };
  }

  showSuccess(statusEl, form) {
    statusEl.textContent = this.config.messages.success;
    statusEl.style.color = '#246247';
    form.reset();

    // Clear status after 5 seconds
    setTimeout(() => {
      statusEl.textContent = '';
      statusEl.style.color = '';
    }, 5000);
  }

  showError(statusEl, message) {
    statusEl.textContent = message;
    statusEl.style.color = '#800020';
  }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Wait for FORM_CONFIG to be available
  if (typeof FORM_CONFIG !== 'undefined') {
    window.formHandler = new FormHandler(FORM_CONFIG);
  } else {
    console.warn('FORM_CONFIG not found. Forms will use demo mode.');
    // Fallback: create a minimal config
    window.FORM_CONFIG = {
      endpoint: 'demo',
      joinFields: {
        clubSelect: 'club_id', fullName: 'full_name', studentId: 'student_id',
        email: 'email', major: 'major', statement: 'statement'
      },
      proposeFields: {
        founder: 'founder_name', proposalEmail: 'email', newClub: 'club_name',
        newCategory: 'category', founders: 'founding_members', mission: 'mission'
      },
      messages: {
        submitting: 'Submitting...',
        success: 'Thank you! Your submission has been received.',
        error: 'Something went wrong. Please try again.',
        networkError: 'Network error. Please try again.',
        validationError: 'Please fill in all required fields.'
      }
    };
    window.formHandler = new FormHandler(window.FORM_CONFIG);
  }
});