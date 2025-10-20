import React, { useState } from 'react';

type UserRole = 'management' | 'manager' | 'site-officer';

interface LoginProps {
  onLoginSuccess: (role: UserRole) => void;
}

const MOCK_USERS: { [key: string]: { password: string, role: UserRole } } = {
  'MGMT01': { password: 'password', role: 'management' },
  'MAN01': { password: 'password', role: 'manager' },
  'SITE01': { password: 'password', role: 'site-officer' },
};

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeId.trim() || !password.trim()) {
      setError('Employee ID and Password cannot be empty.');
      return;
    }

    const user = MOCK_USERS[employeeId.toUpperCase()];

    if (user && user.password === password) {
      console.log(`Simulating successful login for ${user.role}:`, employeeId);
      onLoginSuccess(user.role);
    } else {
      setError('Invalid Employee ID or Password.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">MEIL HSE Safety App</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Please sign in to continue</p>
        </div>
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label htmlFor="employeeId" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
              Employee ID
            </label>
            <input
              id="employeeId"
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="shadow-sm appearance-none border rounded w-full py-3 px-4 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., MGMT01, MAN01, SITE01"
              aria-required="true"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="shadow-sm appearance-none border rounded w-full py-3 px-4 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Hint: 'password'"
              aria-required="true"
            />
          </div>
          {error && (
            <p className="bg-red-100 text-red-700 text-sm p-3 rounded mb-4" role="alert">{error}</p>
          )}
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded w-full focus:outline-none focus:shadow-outline transition-colors duration-300"
            >
              Sign In
            </button>
          </div>
        </form>
         <div className="text-center mt-8 p-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300">Emergency Contact</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Project Site Safety Officer: +91-891-732-9037</p>
        </div>
      </div>
    </div>
  );
};