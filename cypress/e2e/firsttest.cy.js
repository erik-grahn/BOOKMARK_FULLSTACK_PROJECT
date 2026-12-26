const URL = 'http://localhost:3000';
const bookId = '6aa81bcbdd5c1b85b1ba282c';

// describe('non-user-flow', () => {
//   beforeEach(() => {
//     cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');

//     cy.visit(URL);

//     cy.wait('@getBooks').its('response.statusCode').should('eq', 200);
//   });
//   it('should open the starting page and display list of books greater than zero', () => {
//     cy.get('h2').should('be.visible');

//     cy.get('.card').should('be.visible').and('have.length.greaterThan', 0);
//   });
//   it('should be able to navigate to specific book', () => {
//     cy.intercept({ method: 'GET', pathname: `/api/books/${bookId}` }).as('getBook');
//     cy.get(`#view-${bookId}`).click();
//     cy.wait('@getBook').its('response.statusCode').should('eq', 200);

//     cy.get('#book-details').should('be.visible');

//     cy.get('#review-message').should('contain.text', 'to leave a review');
//   });
//   it('should be able to open login modal', () => {
//     cy.get('#login-btn').click();

//     cy.get('#login-modal').should('be.visible');
//   });
// });

// describe('landingpage, books, and log in authentication', () => {
//   beforeEach(() => {
//     cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');

//     cy.visit(URL);

//     cy.wait('@getBooks').its('response.statusCode').should('eq', 200);
//   });

//   it('should auth log in, create jwt, and display personal welcome message', () => {
//     const username = 'erik';
//     const password = '<test-password>';

//     cy.get('#login-btn').click();
//   });
//   it('should reject log in attempt and display error message', () => {
//     const username = 'erik';
//     const password = '<test-password>';

//     cy.get('#login-btn').click();

//     cy.get('#login-username').type(username);
//     cy.get('#login-password').type(`${password}{enter}`);

//     cy.get('#login-message').should('be.visible').and('contain.text', 'Login failed. Please check your credentials');
//   });
//   it('should be able to open modal when logged in', () => {
//     const username = 'erik';
//     const password = '<test-password>';

//     cy.get('#login-btn').click();

//     cy.intercept({ method: 'GET', pathname: '/api/auth/me' }).as('getMe');

//     cy.get('#login-username').type(username);
//     cy.get('#login-password').type(`${password}{enter}`);

//     cy.wait('@getMe').its('response.statusCode').should('eq', 200);

//     cy.get('#login-btn').click();
//     cy.get('#account-content').should('be.visible');
//     cy.get('h2').should('contain.text', 'My account');
//     cy.get('#logout-btn').should('be.visible');
//   });
//   it('should be able to log out when logged in', () => {
//     const username = 'erik';
//     const password = '<test-password>';

//     cy.get('#login-btn').click();

//     cy.intercept({ method: 'GET', pathname: '/api/auth/me' }).as('getMe');

//     cy.get('#login-username').type(username);
//     cy.get('#login-password').type(`${password}{enter}`);

//     cy.wait('@getMe').its('response.statusCode').should('eq', 200);

//     cy.get('#login-btn').click();

//     // cy.intercept({ method: 'GET', pathname: '/api/auth/logout' }).as('logOut');

//     // cy.get('#logout-btn').click();

//     // cy.wait('@logOut').its('response.statusCode').should('eq', 200);
//   });
// });

describe('complete user-flow', () => {
  it('create account, log in, visit book, leave review, log out, log in, delete accound', () => {
    // launch page
    cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');
    cy.visit(URL);
    cy.wait('@getBooks').its('response.statusCode').should('eq', 200);

    // test rules of user log-in
    cy.get('#login-btn').click();
    const username = `test${Date.now()}`;
    const password = 'Test123';
    cy.get('#register-username').type('e');
    cy.get('#register-form').find('button').click();
    cy.get('#username-error').should('be.visible').and('contain.text', 'Username must be at least 3 characters');
    cy.get('#register-username').clear();
    cy.get('#register-username').type(username);
    cy.get('#register-password').type('hej');
    cy.get('#register-form').find('button').click();
    cy.get('#password-error').should('be.visible').and('contain.text', 'Password must be at least 6 characters');
    cy.get('#register-password').clear();
    cy.get('#register-username').clear();
    // create user
    cy.intercept({ method: 'POST', pathname: '/api/auth/register' }).as('register');
    cy.get('#register-username').type(username);
    cy.get('#register-password').type(password);

    cy.get('#register-form').find('button').click();
    cy.wait('@register').its('response.statusCode').should('eq', 201);
    cy.get('#register-message')
      .should('be.visible')
      .and('contain.text', 'Congrats, You are now a Bookmark member! You can now log in');

    // log in
    cy.intercept({ method: 'GET', pathname: '/api/auth/me' }).as('getMe');
    cy.get('#login-username').type(username);
    cy.get('#login-password').type(`${password}{enter}`);
    cy.wait('@getMe').its('response.statusCode').should('eq', 200);
    cy.getCookie('accessToken')
      .should('exist')
      .and('have.property', 'value')
      .and('match', /^[\w-]+\.[\w-]+\.[\w-]+$/);
    cy.get('#welcome-message').should('be.visible').and('contain.text', `Welcome ${username}`);

    // navigate to book
    cy.intercept({ method: 'GET', pathname: `/api/books/${bookId}` }).as('getBook');
    cy.get(`#view-${bookId}`).click();
    cy.wait('@getBook').its('response.statusCode').should('eq', 200);
    cy.get('#book-details').should('be.visible');

    // write review
    const reviewText = `Testing ${username}`;
    cy.intercept('POST', '/api/reviews').as('postReview');
    cy.get('#review-name').type('Test');
    cy.get('#review-content').type(reviewText);
    cy.get('#review-rating').select('3');

    // post review
    cy.get('#review-form').find('button').click();
    cy.wait('@postReview').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      expect(response.body.review).to.include({
        name: 'Test',
        content: reviewText,
        rating: 3,
        book_id: bookId,
      });
    });

    // check review
    cy.contains('#reviews-list article', reviewText)
      .should('be.visible')
      .within(() => {
        cy.get('.card-title').should('have.text', 'Test');
        cy.get('.card-text').should('have.text', reviewText);
        cy.get('.text-warning').should('contain.text', '★★★☆☆');
      });

    // log out
    cy.get('#login-btn').click();
    cy.get('#logout-btn').click();

    // log in and delete account

    cy.get('#login-btn').click();
    cy.get('#login-username').type(username);
    cy.get('#login-password').type(`${password}{enter}`);
    cy.get('#login-btn').click();
    cy.get('a[href="settings.html"]').click();

    cy.get('#delete-account-btn').click();

    cy.intercept({ method: 'Delete', pathname: '/api/users/*' }).as('deleteUser');
    cy.get('#delete-account-password').type(password);
    cy.get('#confirm-delete-account-btn').click();

    cy.wait('@deleteUser').its('response.statusCode').should('eq', 200);
  });
});
