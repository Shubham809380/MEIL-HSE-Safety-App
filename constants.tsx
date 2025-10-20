
import React from 'react';

interface IconProps {
  iconName: 'insights' | 'reports' | 'training' | 'observe' | 'sort-asc' | 'sort-desc' | 'sort-neutral' | 'sos' | 'phone' | 'whatsapp' | 'message' | 'sync-pending' | 'sun' | 'moon' | 'microphone' | 'stop';
  className?: string;
  title?: string;
}

const icons: { [key in IconProps['iconName']]: React.ReactElement } = {
  insights: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  reports: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  training: (
     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  observe: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  'sort-asc': (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  ),
  'sort-desc': (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),
  'sort-neutral': (
    <svg xmlns="http://www.w3.org/2000/svg" className="text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
    </svg>
  ),
  sos: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  phone: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  whatsapp: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16.75,13.96C17.04,14.1,17.22,14.28,17.36,14.49C17.51,14.71,17.54,14.98,17.5,15.26C17.41,15.78,16.76,16.24,16.2,16.48C15.63,16.72,15.03,16.76,14.41,16.6C13.63,16.4,12.6,16.09,11.41,15.15C9.91,13.91,8.91,12.31,8.69,11.96C8.47,11.61,8.24,11.26,8.24,10.91C8.24,10.56,8.39,10.24,8.58,10.05L9.1,9.53C9.25,9.38,9.33,9.2,9.33,9.04C9.33,8.88,9.25,8.71,9.1,8.56L8.51,7.98C8.36,7.83,8.19,7.75,8.03,7.75C7.87,7.75,7.7,7.83,7.55,7.98L7.01,8.52C6.7,8.83,6.53,9.19,6.5,9.58C6.47,9.97,6.59,10.4,6.86,10.87C7.13,11.34,7.63,12.21,8.59,13.24C9.88,14.6,11.28,15.47,12.7,15.82C13.22,15.96,13.79,16,14.33,15.89C14.98,15.75,15.55,15.44,15.98,14.95L16.43,14.41C16.58,14.26,16.75,14.18,16.91,14.18C17.07,14.18,17.24,14.26,17.39,14.41L18.45,15.47C18.6,15.62,18.68,15.79,18.68,15.95C18.68,16.11,18.6,16.28,18.45,16.43L17.89,16.99C17.68,17.2,17.44,17.35,17.18,17.43C16.88,17.53,16.57,17.56,16.26,17.5C15.42,17.38,14.54,17.06,13.5,16.48C12.15,15.74,10.95,14.64,10.03,13.27C9.04,11.8,8.45,10.15,8.47,8.44C8.5,7.51,8.84,6.66,9.45,5.98L10.01,5.42C10.32,5.11,10.74,4.96,11.18,4.96C11.4,4.96,11.63,5.01,11.84,5.11C12.05,5.21,12.24,5.36,12.4,5.55L12.96,6.11C13.11,6.26,13.19,6.43,13.19,6.59C13.19,6.75,13.11,6.92,12.96,7.07L12.24,7.79C12.09,7.94,11.96,8.04,11.86,8.12C11.76,8.2,11.68,8.27,11.64,8.32C11.6,8.37,11.56,8.44,11.56,8.54C11.56,8.65,11.59,8.75,11.64,8.83C11.7,8.9,11.78,8.99,11.89,9.08C12,9.17,12.13,9.25,12.28,9.32C12.44,9.39,12.6,9.43,12.78,9.43H12.8C13.06,9.43,13.29,9.35,13.47,9.16C13.65,8.97,13.88,8.6,14.04,8.32C14.2,8.04,14.41,7.85,14.75,7.85C15.09,7.85,15.42,7.93,15.69,8.09C15.96,8.25,16.27,8.47,16.59,8.74C16.91,9.01,17.15,9.26,17.26,9.45C17.37,9.64,17.43,9.82,17.43,10C17.43,10.18,17.37,10.36,17.26,10.55C17.15,10.74,16.91,11.06,16.56,11.5C16.21,11.94,15.98,12.25,15.89,12.4C15.8,12.55,15.75,12.69,15.75,12.81C15.75,12.93,15.8,13.06,15.9,13.18C16,13.3,16.15,13.43,16.35,13.55C16.55,13.67,16.73,13.73,16.75,13.96Z" />
    </svg>
  ),
  message: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  'sync-pending': (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M12 15v-6m0 0l-3 3m3-3l3 3" />
    </svg>
  ),
  sun: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  moon: (
     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  ),
  microphone: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
  ),
  stop: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 6h12v12H6z" />
    </svg>
  ),
};

export const Icon: React.FC<IconProps> = ({ iconName, className, title }) => {
    const iconElement = icons[iconName];
    if (!iconElement) return null;

    // FIX: Correctly merge classNames and resolve TypeScript error with cloneElement.
    // The props for the original icon element. Cast to any to bypass strict type checks for `className`.
    const existingProps = iconElement.props as any;

    const defaultSize = iconName.startsWith('sort-') ? 'h-4 w-4' : 'h-6 w-6';
    const hasSizeClass = className?.includes('h-') || className?.includes('w-');

    // Combine existing className, default size, and passed className prop.
    const finalClassName = [
        existingProps.className,
        !hasSizeClass ? defaultSize : undefined,
        className,
    ].filter(Boolean).join(' ');

    // Spreading existing props ensures all original attributes are preserved.
    // The cast on `iconElement.props` helps TypeScript resolve the props type to `any`,
    // which allows `className` to be passed to `cloneElement` without error.
    return React.cloneElement(iconElement, { ...existingProps, className: finalClassName, title });
};
