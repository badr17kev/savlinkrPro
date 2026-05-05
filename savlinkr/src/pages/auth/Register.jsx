import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

const PasswordStrengthIndicator = ({ password, onStrengthChange }) => {
    const getPasswordStrength = (pwd) => {
        if (!pwd) return { score: 0, label: '', feedback: [] };

        let score = 0;
        const feedback = [];

        if (pwd.length >= 8) score++; else feedback.push('At least 8 characters');
        if (/[A-Z]/.test(pwd)) score++; else feedback.push('One uppercase letter');
        if (/[a-z]/.test(pwd)) score++; else feedback.push('One lowercase letter');
        if (/\d/.test(pwd)) score++; else feedback.push('One number');
        if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score++; else feedback.push('One special character');

        const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-blue-500', 'text-green-500'];
        const bgColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

        return {
            score,
            label: labels[score - 1] || 'Too short',
            color: colors[score - 1] || 'text-gray-400',
            bgColor: bgColors[score - 1] || 'bg-gray-300',
            feedback: feedback.slice(0, 3)
        };
    };

    const strength = getPasswordStrength(password);
    React.useEffect(() => {
        if (onStrengthChange) {
            onStrengthChange({ ...strength, isStrong: strength.score >= 4 });
        }
    }, [password, onStrengthChange]);
    if (!password) return null;

    return (
        <div className="mt-2 text-sm">
            <div className="flex gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((level) => (
                    <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                            strength.score >= level 
                                ? (strength.score >= 4 ? 'bg-green-500' : 'bg-yellow-400') 
                                : 'bg-gray-200'
                        }`}
                    />
                ))}
            </div>
            <div className={`text-xs font-medium ${strength.score >= 4 ? 'text-green-500' : 'text-yellow-500'}`}>
                Password strength: {strength.label}
            </div>
            {strength.feedback.length > 0 && strength.score < 4 && (
                <div className="text-[11px] text-gray-500 mt-1">
                    Missing: {strength.feedback.join(', ')}
                </div>
            )}
        </div>
    );
};

const Register = () => {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState({ isStrong: false, score: 0 });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        if (name.length < 2) {
            setMessage('❌ Name must be at least 2 characters long');
            setLoading(false);
            return;
        }

        if (!passwordStrength.isStrong) {
            setMessage('❌ Password is not strong enough.');
            setLoading(false);
            return;
        }

        try {
            const result = await register(name, email, password);

            if (result.success) {
                setMessage('✅ Account created successfully! Please verify your email.');
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else {
                if (result.errors) {
                    const firstErrorField = Object.keys(result.errors)[0];
                    const firstErrorMessage = result.errors[firstErrorField][0];
                    setMessage('❌ ' + firstErrorMessage);
                } else {
                    setMessage('❌ ' + (result.message || 'Signup failed'));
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
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Sign Up</h2>
                        <p className="text-sm text-gray-500">Create an account to save your links.</p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-5 shadow-sm bg-white p-8 border border-gray-100 rounded-xl">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                                placeholder="Full name"
                                maxLength="50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                                placeholder="Enter your email"
                                maxLength="254"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors pr-10"
                                    placeholder="••••••••"
                                    minLength="8"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            <PasswordStrengthIndicator
                                password={password}
                                onStrengthChange={setPasswordStrength}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !passwordStrength.isStrong}
                            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
                        >
                            {loading ? 'Signing Up...' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-center">
                        <span className="text-sm text-gray-500">
                            Already have an account? <span className="font-semibold text-green-600 cursor-pointer hover:underline" onClick={() => navigate('/login')}>Login</span>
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

export default Register;
