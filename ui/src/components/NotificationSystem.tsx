import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { toast, Toaster } from 'sonner';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationContextType {
  showNotification: (notification: Omit<Notification, 'id'>) => void;
  showSuccess: (title: string, message?: string) => void;
  showError: (title: string, message?: string) => void;
  showWarning: (title: string, message?: string) => void;
  showInfo: (title: string, message?: string) => void;
  showApiError: (error: any) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const showNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    
    const getIcon = (type: NotificationType) => {
      switch (type) {
        case 'success':
          return <CheckCircle className="h-4 w-4" />;
        case 'error':
          return <XCircle className="h-4 w-4" />;
        case 'warning':
          return <AlertCircle className="h-4 w-4" />;
        case 'info':
          return <Info className="h-4 w-4" />;
        default:
          return <Info className="h-4 w-4" />;
      }
    };

    const toastContent = (
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          {getIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">
            {notification.title}
          </p>
          {notification.message && (
            <p className="text-sm text-muted-foreground mt-1">
              {notification.message}
            </p>
          )}
        </div>
        {notification.action && (
          <button
            onClick={notification.action.onClick}
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            {notification.action.label}
          </button>
        )}
      </div>
    );

    switch (notification.type) {
      case 'success':
        toast.success(toastContent, {
          duration: notification.duration || 4000,
          id
        });
        break;
      case 'error':
        toast.error(toastContent, {
          duration: notification.duration || 6000,
          id
        });
        break;
      case 'warning':
        toast.warning(toastContent, {
          duration: notification.duration || 5000,
          id
        });
        break;
      case 'info':
        toast.info(toastContent, {
          duration: notification.duration || 4000,
          id
        });
        break;
      default:
        toast(toastContent, {
          duration: notification.duration || 4000,
          id
        });
    }
  }, []);

  const showSuccess = useCallback((title: string, message?: string) => {
    showNotification({ type: 'success', title, message });
  }, [showNotification]);

  const showError = useCallback((title: string, message?: string) => {
    showNotification({ type: 'error', title, message });
  }, [showNotification]);

  const showWarning = useCallback((title: string, message?: string) => {
    showNotification({ type: 'warning', title, message });
  }, [showNotification]);

  const showInfo = useCallback((title: string, message?: string) => {
    showNotification({ type: 'info', title, message });
  }, [showNotification]);

  const showApiError = useCallback((error: any) => {
    let title = 'API Error';
    let message = 'An unexpected error occurred';

    if (error?.response?.status) {
      const status = error.response.status;
      switch (status) {
        case 400:
          title = 'Bad Request';
          message = error.response.data?.message || 'Invalid request data';
          break;
        case 401:
          title = 'Unauthorized';
          message = 'Please log in to continue';
          break;
        case 403:
          title = 'Access Forbidden';
          message = 'You do not have permission to perform this action';
          break;
        case 404:
          title = 'Not Found';
          message = 'The requested resource was not found';
          break;
        case 500:
          title = 'Server Error';
          message = 'Internal server error. Please try again later';
          break;
        case 503:
          title = 'Service Unavailable';
          message = 'The service is temporarily unavailable';
          break;
        default:
          title = `Error ${status}`;
          message = error.response.data?.message || 'An error occurred';
      }
    } else if (error?.message) {
      message = error.message;
    }

    showError(title, message);
  }, [showError]);

  const value: NotificationContextType = {
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showApiError
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        expand={true}
        richColors={true}
        closeButton={true}
        toastOptions={{
          style: {
            background: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          },
        }}
      />
    </NotificationContext.Provider>
  );
};

// Hook for handling API responses with automatic error notifications
export const useApiHandler = () => {
  const { showSuccess, showApiError } = useNotifications();

  const handleApiCall = useCallback(async <T>(
    apiCall: () => Promise<T>,
    successMessage?: string
  ): Promise<T | null> => {
    try {
      const result = await apiCall();
      if (successMessage) {
        showSuccess('Success', successMessage);
      }
      return result;
    } catch (error) {
      showApiError(error);
      return null;
    }
  }, [showSuccess, showApiError]);

  return { handleApiCall };
};