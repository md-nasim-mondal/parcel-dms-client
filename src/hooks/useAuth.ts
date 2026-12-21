import { useUserInfoQuery } from '@/redux/features/user/user.api';
import { logout, setUser } from '@/redux/features/auth/auth.slice';
import type { RootState } from '@/redux/store';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  
  // This will automatically run and check if user is authenticated via cookies
  const {
    data: userInfo,
    isLoading: userLoading,
    error,
    refetch,
  } = useUserInfoQuery(undefined, {
    // Skip the query if we already have user data from login
    skip: !!user,
  });

  useEffect(() => {
    if (userInfo?.success && userInfo.data && !user) {
      dispatch(setUser(userInfo.data));
    } else if (error && !userLoading) {
      if (user !== null || isLoading) {
        dispatch(logout());
      }
    }
  }, [userInfo, error, user, userLoading, isLoading, dispatch]);

  return {
    user,
    isAuthenticated: !!user,
    isLoading: userLoading && !user,
    refetchUser: refetch,
  };
};