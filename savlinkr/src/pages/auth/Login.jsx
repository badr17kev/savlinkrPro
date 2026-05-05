import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const result = await login(email, password);

            if (result.success) {
                setMessage('✅ Login successful!');
                setTimeout(() => {
                    navigate('/'); // Navigates to main dashboard
                }, 1000);
            } else {
                if (result.needsVerification) {
                    setMessage('❌ Please verify your email before logging in. Check your inbox!');
                } else {
                    setMessage('❌ ' + (result.message || 'Login failed'));
                }
            }
        } catch (error) {
            setMessage('❌ Something went wrong. Please try again.');
        }

        setLoading(false);
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Left side styling - branding */}
            <div className="hidden lg:flex w-1/2 bg-green-600 flex-col justify-center items-center text-white p-12">
                <div className="max-w-md text-center">
                    <div className="inline-flex justify-center items-center w-20 h-20 rounded-full bg-white/20 mb-8">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                        </svg>
                    </div>
                    <h1 className="text-5xl font-bold mb-4 font-modern">SavLinkr</h1>
                    <p className="text-xl text-green-100 mb-8 font-modern">Save what matters. Find it instantly.</p>
                </div>
            </div>

            {/* Right side styling - auth form */}
            <div className="flex w-full lg:w-1/2 p-8 sm:p-12 md:p-20 items-center justify-center font-modern">
                <div className="w-full max-w-md space-y-8">
                    <div>
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Welcome back</h2>
                        <p className="text-sm text-gray-500">Please enter your details to sign in.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5 shadow-sm bg-white p-8 border border-gray-100 rounded-xl">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                                placeholder="Enter your email"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                                placeholder="••••••••"
                            />
                            <div className="mt-2 text-right">
                                <a href="#" className="text-sm text-green-600 hover:underline">Forgot password?</a>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
                        >
                            {loading ? 'Signing in...' : 'Login'}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-center">
                        <span className="text-sm text-gray-500">
                            Don't have an account? <span className="font-semibold text-green-600 cursor-pointer hover:underline" onClick={() => navigate('/register')}>Register</span>
                        </span>
                    </div>

                    {message && (
                        <div className={`p-4 rounded-lg text-sm ${message.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                            {message}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;