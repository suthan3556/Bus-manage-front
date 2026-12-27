export const isValidEmail = (email) => /^$|^\S+@\S+\.\S+$/.test(String(email || '').trim());

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return fallback;
};
