import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

/**
 * Route guard for admin-only pages.
 *
 * Redirects unauthenticated visitors to the login page and authenticated
 * non-admins to the lobby. While the profile is still hydrating from
 * `GET /auth/me` (token present but no user yet) it renders nothing instead of
 * redirecting, so an admin refreshing the page is not bounced by mistake. This
 * is a UX guard only: the backend re-validates every request and subscription.
 * @param {object} props - The props.
 * @param {React.ReactNode} props.children - The protected page.
 * @returns {JSX.Element|null} The page, a redirect, or null while hydrating.
 */
export const AdminRoute = ({ children }) => {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return null;
  }

  if (!user.isAdmin) {
    return <Navigate to="/lobby" replace />;
  }

  return children;
};
