import { useNotification } from '../contexts/NotificationContext';

export const useApiHandler = () => {
  const { addNotification } = useNotification();

  const handleApiCall = async <T>(
    apiCall: () => Promise<T>,
    options?: {
      successMessage?: string;
      errorMessage?: string;
      showSuccess?: boolean;
    }
  ): Promise<T | null> => {
    try {
      const result = await apiCall();
      
      if (options?.showSuccess && options?.successMessage) {
        addNotification('success', options.successMessage);
      }
      
      return result;
    } catch (error: any) {
      const errorMessage = options?.errorMessage || error.message || 'An error occurred';

      // Handle redirects for specific error codes
      if (error.message.includes('401')) {
        addNotification('error', 'Authentication required. Please log in again.');
        window.location.href = '/error/401';
        return null;
      } else if (error.message.includes('403')) {
        addNotification('error', 'You do not have permission to perform this action.');
        window.location.href = '/error/403';
        return null;
      } else if (error.message.includes('404')) {
        addNotification('error', 'The requested resource was not found.');
        window.location.href = '/error/404';
        return null;
      } else if (error.message.includes('500')) {
        addNotification('error', 'Server error. Please try again later.');
        window.location.href = '/error/500';
        return null;
      } else if (error.message.includes('503')) {
        addNotification('error', 'Service temporarily unavailable. Please try again later.');
        window.location.href = '/error/500';
        return null;
      } else {
        addNotification('error', errorMessage);
      }

      return null;
    }
  };

  return { handleApiCall };
};