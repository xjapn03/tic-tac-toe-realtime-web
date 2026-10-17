import { useContext } from 'react';
import { AuthContext } from '@/context/contexts';

/**
 * Access the authentication context (user, token and login/register/logout).
 * Lives in its own module so the component file only exports components,
 * which keeps React Fast Refresh working.
 * @returns {{user: object|null, token: string|null, login: Function, register: Function, logout: Function, updateUsername: Function, deleteAccount: Function}}
 */
export const useAuth = () => useContext(AuthContext);
