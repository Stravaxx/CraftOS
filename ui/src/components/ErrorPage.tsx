import React from 'react';
import { AlertTriangle, Home, RefreshCw, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface ErrorPageProps {
  error?: {
    status?: number;
    message?: string;
    details?: string;
  };
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
}

const ErrorPage: React.FC<ErrorPageProps> = ({ 
  error = { status: 500, message: 'Something went wrong' }, 
  onRetry, 
  onGoHome, 
  onGoBack 
}) => {
  const getErrorTitle = (status?: number) => {
    switch (status) {
      case 404:
        return 'Page Not Found';
      case 403:
        return 'Access Forbidden';
      case 401:
        return 'Unauthorized';
      case 500:
        return 'Internal Server Error';
      case 503:
        return 'Service Unavailable';
      default:
        return 'Error';
    }
  };

  const getErrorDescription = (status?: number) => {
    switch (status) {
      case 404:
        return 'The page you are looking for does not exist or has been moved.';
      case 403:
        return 'You do not have permission to access this resource.';
      case 401:
        return 'You need to log in to access this resource.';
      case 500:
        return 'An internal server error occurred. Please try again later.';
      case 503:
        return 'The service is temporarily unavailable. Please try again later.';
      default:
        return 'An unexpected error occurred.';
    }
  };

  const getErrorIcon = (status?: number) => {
    const iconClass = "h-16 w-16 text-destructive";
    return <AlertTriangle className={iconClass} />;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getErrorIcon(error.status)}
          </div>
          <CardTitle className="text-2xl font-bold">
            {error.status && (
              <span className="text-muted-foreground mr-2">{error.status}</span>
            )}
            {getErrorTitle(error.status)}
          </CardTitle>
          <CardDescription className="text-base">
            {error.message || getErrorDescription(error.status)}
          </CardDescription>
          {error.details && (
            <CardDescription className="text-sm text-muted-foreground mt-2">
              {error.details}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col space-y-2">
            {onRetry && (
              <Button onClick={onRetry} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            )}
            {onGoBack && (
              <Button onClick={onGoBack} variant="outline" className="w-full">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
            )}
            {onGoHome && (
              <Button onClick={onGoHome} variant="outline" className="w-full">
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorPage;