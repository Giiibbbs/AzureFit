/* ==========================================================================
   AzureFit — js/form-validation.js
   Validates any <form data-validate>. Rules come from the field attributes:
     required, type="email", minlength, and data-label (name used in errors).
   Errors are written as text under the field, linked with aria-describedby,
   and the first invalid field receives focus on submit.
   Demo only: nothing is sent anywhere.
   ========================================================================== */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an error message for a field, or "" if it is valid. */
function messageFor(field) {
  const label = field.dataset.label || "This field";
  const value = field.value.trim();

  if (field.required && !value) {
    return field.tagName === "SELECT" ? `Please choose ${label.toLowerCase()}.` : `${label} is required.`;
  }
  if (value && field.type === "email" && !EMAIL.test(value)) {
    return "Enter a valid email address, like name@example.com.";
  }
  const min = Number(field.getAttribute("minlength"));
  if (value && min && value.length < min) {
    return `${label} needs at least ${min} characters (currently ${value.length}).`;
  }
  return "";
}

function showError(field, message) {
  const error = document.getElementById(field.getAttribute("aria-describedby")?.split(" ").pop());
  if (!error) return;
  error.textContent = message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

function validateField(field) {
  const message = messageFor(field);
  showError(field, message);
  return !message;
}

export function initForms() {
  document.querySelectorAll("form[data-validate]").forEach((form) => {
    form.noValidate = true; // we show our own, accessible messages
    const fields = [...form.querySelectorAll("input, select, textarea")].filter((f) => f.type !== "hidden");

    // A field is only judged on blur once the user has typed in it, so tabbing
    // past an untouched field stays quiet. Submit always checks everything.
    const touched = new WeakSet();
    fields.forEach((field) => {
      field.addEventListener("input", () => {
        touched.add(field);
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
      field.addEventListener("change", () => touched.add(field)); // select menus
      field.addEventListener("blur", () => {
        if (touched.has(field)) validateField(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalid = fields.filter((f) => !validateField(f));
      if (invalid.length) {
        invalid[0].focus();
        return;
      }

      // Valid: swap the form for the confirmation message.
      const success = document.querySelector(`[data-success-for="${form.id}"]`);
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    });
  });
}
