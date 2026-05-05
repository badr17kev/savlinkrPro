import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const EmailVerification = () => {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('verifying');
    const [message, setMessage] = useState('Verifying your email...');
    const navigate = useNavigate();

    useEffect(() => {
        const verifyEmail = async () => {
            const token = searchParams.get('token');
            const email = searchParams.get('email');

            if (!token || !email) {
                setStatus('error');
                setMessage('Invalid verification link.');
                return;
            }

            try {
                const response = await fetch('http://localhost:8000/api/verify-email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        token: token,
                        email: email
                    })
                });

                const data = await response.json();

                if (data.success) {
                    setStatus('success');
                    setMessage('🎉 Email verified successfully! You can now login to your account.');
                    // Auto redirect after 3 seconds
                    setTimeout(() => {
                        navigate('/login');
                    }, 3000);
                } else {
                    setStatus('already-verified');
                    setMessage('This link has been used already. If you already verified your email, you can login directly.');
                }
            } catch (error) {
                setStatus('error');
                setMessage('Something went wrong. Please try again later.');
            }
        };

        verifyEmail();
    }, [searchParams, navigate]);

    return (
        <div className="flex min-h-screen bg-gray-50 items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
                <div className="inline-flex justify-center items-center w-16 h-16 rounded-full bg-green-50 mb-6">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Email Verification</h2>
                
                {status === 'verifying' && (
                    <div className="mt-4">
                        <div className="flex justify-center mb-4">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                        </div>
                        <p className="text-gray-600">{message}</p>
                    </div>
                )}
                
                {status === 'success' && (
                    <div className="mt-4">
                        <p className="text-green-600 font-medium text-lg mb-2">{message}</p>
                        <p className="text-sm text-gray-500">Redirecting to login page in 3 seconds...</p>
                    </div>
                )}
                
                {(status === 'error' || status === 'already-verified') && (
                    <div className="mt-4">
                        <p className="text-amber-600 font-medium mb-6">{message}</p>
                        <button 
                            onClick={() => navigate('/login')}
                            className="w-full inline-flex justify-center items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                            Go to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmailVerification;