'use strict';

(() => {
  const menuToggle = document.querySelector('.menu-toggle');
  const primaryNav = document.querySelector('.primary-nav');
  const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');
  const themeToggle = document.querySelector('.theme-toggle');
  const body = document.body;

  // Accessible mobile navigation.
  const closeMenu = () => {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    primaryNav.classList.remove('is-open');
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      primaryNav.classList.toggle('is-open', !isOpen);
    });

    navLinks.forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (primaryNav.classList.contains('is-open') &&
          !primaryNav.contains(event.target) &&
          !menuToggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  // Theme switch. The choice is kept only for the current page session.
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = body.classList.toggle('light-theme');
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      themeToggle.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    });
  }

  // Expandable descriptions for the six architecture layers.
  document.querySelectorAll('.layer-expand').forEach((button) => {
    button.addEventListener('click', () => {
      const detailsId = button.getAttribute('aria-controls');
      const details = detailsId ? document.getElementById(detailsId) : null;
      if (!details) return;
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isExpanded));
      details.hidden = isExpanded;
    });
  });

  // Allocation lab: an intentionally simple, transparent teaching model.
  const availability = document.getElementById('availability');
  const pressure = document.getElementById('pressure');
  const priority = document.getElementById('priority');
  const resetButton = document.getElementById('reset-lab');

  const outputs = {
    availability: document.getElementById('availability-value'),
    pressure: document.getElementById('pressure-value'),
    priority: document.getElementById('priority-value'),
    capacity: document.getElementById('capacity-value'),
    reserve: document.getElementById('reserve-copy'),
    communityShare: document.getElementById('community-share'),
    restorationShare: document.getElementById('restoration-share'),
    infrastructureShare: document.getElementById('infrastructure-share'),
    communityBar: document.getElementById('community-bar'),
    restorationBar: document.getElementById('restoration-bar'),
    infrastructureBar: document.getElementById('infrastructure-bar'),
    note: document.getElementById('model-note')
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const updateRangeTrack = (input) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const value = Number(input.value);
    const percent = ((value - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(90deg, var(--green) 0%, var(--green) ${percent}%, rgba(255,255,255,.14) ${percent}%, rgba(255,255,255,.14) 100%)`;
  };

  const renderAllocation = () => {
    if (!availability || !pressure || !priority) return;

    const available = Number(availability.value);
    const ecologicalPressure = Number(pressure.value);
    const communityPriority = Number(priority.value);

    // Higher ecological pressure increases the protected reserve.
    const allocatable = Math.round(available * (1 - ecologicalPressure * 0.006));
    const reserve = available - allocatable;

    // These weights are illustrative policy parameters, not learned or normative values.
    const community = clamp(Math.round(30 + (communityPriority - 50) * 0.25), 18, 43);
    const restoration = clamp(Math.round(25 + ecologicalPressure * 0.25), 25, 50);
    const infrastructure = 100 - community - restoration;

    outputs.availability.textContent = String(available);
    outputs.pressure.textContent = String(ecologicalPressure);
    outputs.priority.textContent = String(communityPriority);
    outputs.capacity.innerHTML = `${allocatable} <small>/ 100</small>`;
    outputs.reserve.textContent = `${reserve} points retained as an ecological buffer`;

    outputs.communityShare.textContent = `${community}%`;
    outputs.restorationShare.textContent = `${restoration}%`;
    outputs.infrastructureShare.textContent = `${infrastructure}%`;
    outputs.communityBar.style.width = `${community}%`;
    outputs.restorationBar.style.width = `${restoration}%`;
    outputs.infrastructureBar.style.width = `${infrastructure}%`;

    if (available < 30) {
      outputs.note.textContent = 'Severe resource constraints: the model shows limited allocatable capacity. Actual scarcity decisions require transparent, community-authorised rules.';
    } else if (ecologicalPressure >= 70) {
      outputs.note.textContent = 'Ecological pressure is high: a larger share is protected from allocation and restoration receives greater illustrative priority.';
    } else if (communityPriority >= 75) {
      outputs.note.textContent = 'Community priority is elevated: the illustrative mix shifts toward wellbeing while retaining an ecological reserve.';
    } else {
      outputs.note.textContent = 'A balanced scenario: capacity is available while ecological safeguards remain active.';
    }

    [availability, pressure, priority].forEach(updateRangeTrack);
  };

  [availability, pressure, priority].forEach((input) => {
    if (input) input.addEventListener('input', renderAllocation);
  });

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      if (availability) availability.value = '70';
      if (pressure) pressure.value = '35';
      if (priority) priority.value = '65';
      renderAllocation();
      availability?.focus();
    });
  }
  renderAllocation();

  // Front-end validation. No network request is made by this demo.
  const contactForm = document.getElementById('contact-form');
  const successMessage = document.getElementById('form-success');

  const validators = {
    name: (value) => value.trim().length >= 2 ? '' : 'Please enter at least two characters.',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email address.',
    message: (value) => value.trim().length >= 12 ? '' : 'Please add a little more detail (at least 12 characters).'
  };

  const setFieldError = (field, message) => {
    const error = document.getElementById(`${field.id}-error`);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message;
  };

  if (contactForm) {
    Object.keys(validators).forEach((fieldName) => {
      const field = contactForm.elements.namedItem(fieldName);
      if (!field) return;
      field.addEventListener('blur', () => setFieldError(field, validators[fieldName](field.value)));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, validators[fieldName](field.value));
        }
        if (successMessage && !successMessage.hidden) successMessage.hidden = true;
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let isValid = true;

      Object.keys(validators).forEach((fieldName) => {
        const field = contactForm.elements.namedItem(fieldName);
        if (!field) return;
        const error = validators[fieldName](field.value);
        setFieldError(field, error);
        if (error) {
          isValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!isValid) {
        firstInvalid?.focus();
        return;
      }

      if (successMessage) {
        successMessage.hidden = false;
        successMessage.focus();
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      contactForm.reset();
      Object.keys(validators).forEach((fieldName) => {
        const field = contactForm.elements.namedItem(fieldName);
        if (field) setFieldError(field, '');
      });
    });
  }

  // Keep the footer year current without requiring a build step.
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
