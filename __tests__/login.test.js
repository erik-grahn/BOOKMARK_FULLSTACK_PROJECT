// @vitest-environment jsdom

import { it, expect, describe } from 'vitest';
import { showLoggedInUser } from '../public/js/login';

describe('showLoggedInUser', () => {
  it('should show welcome message with user-name', () => {
    const user = {
      username: 'Erik',
      is_admin: false,
    };

    document.body.innerHTML = `
    <p id="auth-content"></p>
    <p id="account-content" class="d-none"></p>
    <div id="welcome-message" class="d-none">
        <p></p>
    </div>
    `;

    showLoggedInUser(user);

    const welcomeMessage = document.getElementById('welcome-message');

    expect(welcomeMessage.querySelector('p').innerText).toBe('Welcome Erik');
  });
});
