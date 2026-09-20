/**
 * Centralized error handler utility for Firebase and runtime errors.
 */

export function parseErrorMessage(error) {
  if (!error) return 'An unknown error occurred.';
  if (typeof error === 'string') return error;

  // Firebase auth error codes
  if (error.code) {
    switch (error.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/network-request-failed':
        return 'Network connection failed. Please check your internet connection.';
      case 'permission-denied':
        return 'You do not have permission to perform this action.';
      default:
        return error.message || 'Operation failed. Please try again.';
    }
  }

  return error.message || 'An unexpected error occurred.';
}

export function logError(context, error) {
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Acadkart Error - ${context}]:`, error);
  }
}
