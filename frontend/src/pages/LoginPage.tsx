import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Load persisted errors on mount
  useEffect(() => {
    try {
      const persistedError = localStorage.getItem('loginError');
      if (persistedError) {
        setError(persistedError);
      }
    } catch (e) {
      console.warn('Could not load persisted errors:', e);
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    // Clear error state
    setError('');
    setLoading(true);
    
    // Clear any previous persisted errors
    try {
      localStorage.removeItem('loginError');
      localStorage.removeItem('loginErrorDetails');
    } catch (e) {
      // Ignore localStorage errors
    }
    
    try {
      await login(data.username, data.password);
      
      // Navigate to dashboard on success
      navigate('/dashboard');
    } catch (err: any) {
      // Extract error message from various sources
      let errorMessage = 'Login failed. Please check your credentials and try again.';
      
      if (err.message) {
        errorMessage = err.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      
      // Handle network errors
      if (err.message?.includes('Network Error') || err.message?.includes('connect')) {
        errorMessage = 'Unable to connect to server. Please check your connection and try again.';
      }
      
      // Handle timeout errors
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
      }
      
      // Set error state - this will persist until user clears it or successfully logs in
      setError(errorMessage);
      
      // Store error in localStorage for persistence across page refreshes
      try {
        localStorage.setItem('loginError', errorMessage);
        localStorage.setItem('loginErrorDetails', JSON.stringify({
          timestamp: new Date().toISOString(),
          message: errorMessage,
          originalError: {
            message: err.message,
            statusCode: err.response?.status,
            responseData: err.response?.data,
          },
        }));
      } catch (e) {
        console.warn('Could not save error to localStorage:', e);
      }
      
      // Ensure loading state is reset
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <Card className="w-full max-w-md bg-[#0a0a0a] border-[#1a1a1a]">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-full">
              <Wrench className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl">Repair CRM</CardTitle>
          <CardDescription>Sign in to your admin account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                {...register('username')}
                disabled={loading}
              />
              {errors.username && (
                <p className="text-sm text-destructive">{errors.username.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                {...register('password')}
                disabled={loading}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>
            {error && (
              <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20 animate-in fade-in-0 duration-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-destructive" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-base mb-1">{error}</p>
                    <p className="text-xs text-muted-foreground">
                      Please check your credentials and try again. If the problem persists, check the browser console (F12) for details.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      try {
                        localStorage.removeItem('loginError');
                        localStorage.removeItem('loginErrorDetails');
                      } catch (e) {
                        console.warn('Could not clear error from localStorage:', e);
                      }
                    }}
                    className="text-destructive hover:text-destructive/80 hover:bg-destructive/10 rounded-full p-1 transition-colors flex-shrink-0"
                    aria-label="Dismiss error"
                  >
                    <span className="text-xl leading-none">×</span>
                  </button>
                </div>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2 text-sm text-muted-foreground">
          <p>Demo Credentials:</p>
          <p>Admin: username=admin, password=admin123</p>
          <p>Staff: username=staff, password=staff123</p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default LoginPage;
