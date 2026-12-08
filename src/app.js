import { createGame } from './game/createGame.js';
export function initializeSite() {
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
  createGame();
  document.querySelector('#login-button')?.addEventListener('click', () => alert('Player login will be added in Phase 3.'));
  document.querySelector('#signup-button')?.addEventListener('click', () => alert('Player registration will be added in Phase 3.'));
}
