const authForm = document.querySelector('[data-auth-form]');
const messageBox = document.querySelector('[data-message]');
const pageType = document.body.dataset.page;

const getPostAuthRedirect = () => '/dashboard';

if (authForm) {
  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(authForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const endpoint = pageType === 'register' ? '/auth/register' : '/auth/login';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      saveSession(data);
      window.location.href = getPostAuthRedirect(data.employee);
    } catch (error) {
      const validationDetails = Array.isArray(error.errors) && error.errors.length
        ? error.errors.map((item) => `${item.field}: ${item.message}`).join(' | ')
        : '';
      showMessage(messageBox, validationDetails ? `${error.message} - ${validationDetails}` : error.message, 'error');
    }
  });
}
