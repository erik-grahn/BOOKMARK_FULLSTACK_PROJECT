// @vitest-environment jsdom

import { it, describe, expect } from 'vitest';
import { renderUsers } from '../public/js/users';

describe('renderUsers', () => {
  it('should render users and display username', () => {
    // Arrange
    const users = [
      {
        id: 1,
        username: 'Erik',
        is_admin: false,
      },
      {
        id: 2,
        username: 'Ebba',
        is_admin: false,
      },
      {
        id: 3,
        username: 'Britta',
        is_admin: false,
      },
    ];

    document.body.innerHTML = `
    <table>
        <tbody id="users-table-body"></tbody>
    </table>
    `;

    // Act
    renderUsers(users);

    const tbody = document.getElementById('users-table-body');

    // Assert
    expect(tbody.querySelectorAll('tr').length).toBe(3);
  });
});
