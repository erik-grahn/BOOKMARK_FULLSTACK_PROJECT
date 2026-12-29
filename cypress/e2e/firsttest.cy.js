const URL = 'http://localhost:3000';
const bookId = '6aa81bcbdd5c1b85b1ba282c';
const username = `test${Date.now()}`;
const password = 'Test123';

// describe('Visitor flow', () => {
//   it('should display books and allow visitors to view book details', () => {});

//   it('should prevent visitors from writing reviews', () => {});
// });

// describe('Member flow', () => {
//   it('should reject registration with invalid credentials', () => {});

//   it('should allow a user to register, log in and leave a review', () => {});

//   it('should allow a user to delete their account', () => {});
// });

// describe('Admin flow', () => {
//   it('', () => {});
// });

// ------------------------------------------------------------------------
// ----------------------------- VISITOR-FLOW -----------------------------
// ------------------------------------------------------------------------

describe('Visitor-flow', () => {
  it('should display books and allow visitors to view book details', () => {
    // open page and make sure api-call for books is sucessfull.
    cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');

    cy.visit(URL);

    cy.wait('@getBooks').its('response.statusCode').should('eq', 200);

    // check books are visible
    cy.get('h2').should('be.visible');
    cy.get('.card').should('be.visible').and('have.length.greaterThan', 0);

    cy.intercept({ method: 'GET', pathname: `/api/books/${bookId}` }).as('getBook');
    cy.get(`#view-${bookId}`).click();
    cy.wait('@getBook').its('response.statusCode').should('eq', 200);
    cy.get('#book-details').should('be.visible');
  });
  it('should prevent visitors from writing reviews', () => {
    cy.visit(URL);
    cy.get(`#view-${bookId}`).click();

    cy.get('#review-message').should('be.visible').and('contain.text', 'to leave a review');
    cy.get('#review-form').should('not.be.visible');
  });
});

// ------------------------------------------------------------------------
// ----------------------------- MEMBER-FLOW ------------------------------
// ------------------------------------------------------------------------

describe('Member-flow', () => {
  beforeEach('', () => {
    cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');
    cy.visit(URL);
    cy.wait('@getBooks').its('response.statusCode').should('eq', 200);
  });
  it('should reject registration with invalid credentials', () => {
    // launch page

    // test rules of user log-in
    cy.get('#login-btn').click();

    cy.get('#register-username').type('e');
    cy.get('#register-form').find('button').click();
    cy.get('#username-error').should('be.visible').and('contain.text', 'Username must be at least 3 characters');
    cy.get('#register-username').clear();
    cy.get('#register-username').type('acceptedUsername');
    cy.get('#register-password').type('hej');
    cy.get('#register-form').find('button').click();
    cy.get('#password-error').should('be.visible').and('contain.text', 'Password must be at least 6 characters');
    cy.get('#register-password').clear();
    cy.get('#register-username').clear();
    cy.get('#auth-content').find('.btn-close').click();
  });
  it('should allow a user to register, log in and leave a review', () => {
    cy.get('#login-btn').click();
    cy.intercept({ method: 'POST', pathname: '/api/auth/register' }).as('register');
    // const username = `test${Date.now()}`;
    // const password = 'Test123';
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
  });
  // create user

  // log in and delete account
  it('should allow a user to delete their account', () => {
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

// ------------------------------------------------------------------------
// ----------------------------- ADMIN-FLOW -------------------------------
// ------------------------------------------------------------------------

describe('Admin-flow', () => {
  it('should allow an admin to delete a review and a user', () => {
    // launch page
    cy.intercept({ method: 'GET', pathname: '/api/books' }).as('getBooks');
    cy.visit(URL);
    cy.wait('@getBooks').its('response.statusCode').should('eq', 200);

    // create user, log in and save userId
    cy.get('#login-btn').click();

    cy.intercept({ method: 'GET', pathname: '/api/auth/me' }).as('getMe');
    cy.get('#register-username').type(username);
    cy.get('#register-password').type(password);
    cy.get('#register-form').find('button').click();
    cy.get('#login-username').type(username);
    cy.get('#login-password').type(`${password}{enter}`);
    cy.wait('@getMe').then(({ response }) => {
      console.log('MY USER:', response.body.user);
      expect(response.statusCode).to.eq(200);
      expect(response.body.user.userId).to.exist;
      cy.wrap(response.body.user.userId).as('userId');
    });

    // write review, save reviewId, log out
    cy.get(`#view-${bookId}`).click();
    cy.intercept({ method: 'POST', pathname: '/api/reviews' }).as('postReview');
    cy.get('#review-name').type('Test');
    cy.get('#review-content').type(`Testing ${username}`);
    cy.get('#review-rating').select('3');
    cy.get('#review-form').find('button').click();
    cy.wait('@postReview').then(({ response }) => {
      console.log('MY REVIEW:', response.body);
      expect(response.statusCode).to.eq(201);
      expect(response.body.review._id).to.exist;
      cy.wrap(response.body.review._id).as('reviewId');
    });
    cy.get('#login-btn').click();
    cy.get('#logout-btn').click();

    // log in as admin
    const adminUsername = 'Admin';
    cy.get('#login-btn').click();
    cy.get('#login-username').type(adminUsername);
    cy.env(['ADMIN_PASSWORD']).then(({ ADMIN_PASSWORD }) => {
      cy.get('#login-password').type(ADMIN_PASSWORD, { log: false });
    });
    cy.get('#login-form').find('button[type="submit"]').click();

    // go to book and delete review
    cy.get(`#view-${bookId}`).click();
    cy.get('@reviewId').then(reviewId => {
      cy.intercept({ method: 'DELETE', pathname: `/api/reviews/${reviewId}` }).as('deleteReview');
      cy.get(`button[data-id="${reviewId}"]`).click();
      cy.wait('@deleteReview').its('response.statusCode').should('eq', 200);
    });

    // delete user
    cy.get('#login-btn').click();
    cy.get('a[href="users.html"]').click();
    cy.get('@userId').then(userId => {
      cy.intercept({ method: 'DELETE', pathname: `/api/users/${userId}` }).as('deleteUser');
      cy.get(`button[data-id="${userId}"]`).click();
      cy.wait('@deleteUser').its('response.statusCode').should('eq', 200);
    });

    // log out
    cy.get('#login-btn').click();
    cy.get('#logout-btn').click();
  });
});
