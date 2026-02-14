import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/stores/auth-store';
import { toast } from 'sonner';

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const store = useAuthStore();
  const { setAuth, clearAuth, user } = store;
  const isAuthenticated = store.isAuthenticated();

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await api.post('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      // Clear all cached data from previous user
      queryClient.clear();
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success('Login successful!');
      router.push('/dashboard');
    },
    onError: (error: any) => {
      console.error('Login error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Invalid email or password');
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await api.post('/auth/signup', data);
      return response.data;
    },
    onSuccess: (data) => {
      // Clear all cached data from previous user
      queryClient.clear();
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success('Account created successfully!');
      router.push('/dashboard');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    },
  });

  const logout = () => {
    // Clear all cached data when logging out
    queryClient.clear();
    clearAuth();
    router.push('/auth/login');
    toast.success('Logged out successfully');
  };

  return {
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isAuthenticated,
    user,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  };
}

export function useUser() {
  const store = useAuthStore();
  const { user } = store;
  const isAuthenticated = store.isAuthenticated();

  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await api.get('/auth/me');
      return response.data;
    },
    enabled: isAuthenticated,
    initialData: user,
  });
}
