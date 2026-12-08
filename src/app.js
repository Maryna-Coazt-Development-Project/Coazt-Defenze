export function initializeSite() {
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Authentication buttons are visual placeholders in Phase 1.
  // Real Supabase sign-up and login will be implemented in Phase 3.
  document.querySelector('#login-button')?.addEventListener('click', () => {
    window.alert('Player login will be available in Phase 3.');
  });

  document.querySelector('#signup-button')?.addEventListener('click', () => {
    window.alert('Player registration will be available in Phase 3.');
  });
}
