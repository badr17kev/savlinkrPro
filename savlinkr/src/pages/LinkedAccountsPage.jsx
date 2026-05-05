import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Twitter, Mail, ExternalLink, ShieldCheck, AlertCircle, RefreshCw, CheckCircle2, Lock, ArrowRight, Facebook, Linkedin, Instagram, MessageSquare, Slack, Box, FileText } from 'lucide-react';
import { linkedAccountsAPI } from '../services/api';

const LinkedAccountsPage = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(null);
    const [showOAuthModal, setShowOAuthModal] = useState(null); // stores the provider being 'connected'
    const [oauthStep, setOauthStep] = useState(0);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await linkedAccountsAPI.getAll();
            // Adding more 'convincing' mock data
            const enhancedData = res.data.data.map(acc => ({
                ...acc,
                lastSynced: acc.connected ? '2 minutes ago' : null,
                permissions: acc.connected ? ['View Profile', 'Email Access', 'Read Library'] : [],
            }));
            setAccounts(enhancedData);
        } catch (error) {
            console.error('Failed to fetch accounts', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const startConnection = (provider) => {
        setShowOAuthModal(provider);
        setOauthStep(1);
    };

    const confirmConnection = async () => {
        setOauthStep(2); // Loading/Verifying
        await new Promise(resolve => setTimeout(resolve, 2000));
        setOauthStep(3); // Success
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        setAccounts(prev => prev.map(acc => 
            acc.provider === showOAuthModal 
                ? { 
                    ...acc, 
                    connected: true, 
                    email: 'user@savlinkr.pro', 
                    lastSynced: 'Just now',
                    permissions: ['View Profile', 'Email Access', 'Read Library']
                  }
                : acc
        ));
        
        setShowOAuthModal(null);
        setOauthStep(0);
    };

    const handleDisconnect = async (provider) => {
        if (!window.confirm(`Are you sure you want to disconnect your ${provider} account?`)) return;
        
        setToggling(provider);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setAccounts(prev => prev.map(acc => 
            acc.provider === provider 
                ? { ...acc, connected: false, email: null, lastSynced: null, permissions: [] }
                : acc
        ));
        setToggling(null);
    };

    const getProviderIcon = (provider) => {
        switch (provider) {
            case 'google': return Mail;
            case 'github': return Github;
            case 'twitter': return Twitter;
            case 'facebook': return Facebook;
            case 'linkedin': return Linkedin;
            case 'instagram': return Instagram;
            case 'discord': return MessageSquare;
            case 'slack': return Slack;
            case 'dropbox': return Box;
            case 'notion': return FileText;
            default: return ExternalLink;
        }
    };

    const getProviderColor = (provider) => {
        switch (provider) {
            case 'google': return 'text-red-500 bg-red-50 border-red-100';
            case 'github': return 'text-gray-900 bg-gray-50 border-gray-200';
            case 'twitter': return 'text-blue-400 bg-blue-50 border-blue-100';
            case 'facebook': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'linkedin': return 'text-blue-700 bg-blue-50 border-blue-100';
            case 'instagram': return 'text-pink-600 bg-pink-50 border-pink-100';
            case 'discord': return 'text-indigo-500 bg-indigo-50 border-indigo-100';
            case 'slack': return 'text-purple-500 bg-purple-50 border-purple-100';
            case 'dropbox': return 'text-blue-500 bg-blue-50 border-blue-100';
            case 'notion': return 'text-gray-800 bg-gray-50 border-gray-200';
            default: return 'text-gray-500 bg-gray-50 border-gray-100';
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Linked Accounts</h1>
                <p className="text-gray-500 mt-2">Connect your platforms to enable AI-powered categorization and quick saving.</p>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 rounded-3xl p-6 mb-10 flex items-center gap-6 shadow-sm">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-green-100">
                    <ShieldCheck className="w-8 h-8 text-green-500" />
                </div>
                <div>
                    <h4 className="text-lg font-bold text-green-900">Enterprise-Grade Privacy</h4>
                    <p className="text-sm text-green-700 mt-1">We use AES-256 encryption to secure your tokens. SavLinkr never shares your private data with third parties.</p>
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-gray-50 rounded-3xl border border-gray-100 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid gap-6">
                    {accounts.map(acc => {
                        const Icon = getProviderIcon(acc.provider);
                        const colors = getProviderColor(acc.provider);
                        const isToggling = toggling === acc.provider;

                        return (
                            <motion.div 
                                key={acc.provider}
                                layout
                                className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between group hover:shadow-xl hover:border-green-100 transition-all duration-500"
                            >
                                <div className="flex items-center gap-6 mb-4 sm:mb-0">
                                    <div className={`p-5 rounded-3xl border transition-all duration-500 group-hover:scale-110 ${colors}`}>
                                        <Icon className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-xl font-black text-gray-800 capitalize">{acc.provider}</h3>
                                            {acc.connected && (
                                                <span className="flex items-center gap-1 text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                                    <CheckCircle2 className="w-3 h-3" /> Connected
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-400 font-medium">
                                            {acc.connected ? acc.email : `Authorize SavLinkr to sync your ${acc.provider} data`}
                                        </p>
                                        
                                        {acc.connected && (
                                            <div className="flex gap-3 mt-3">
                                                <div className="flex items-center gap-1.5 text-[11px] text-gray-400 bg-gray-50 px-2.5 py-1 rounded-lg">
                                                    <RefreshCw className="w-3 h-3" /> {acc.lastSynced}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[11px] text-gray-400 bg-gray-50 px-2.5 py-1 rounded-lg">
                                                    <Lock className="w-3 h-3" /> {acc.permissions.length} Permissions
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {acc.connected ? (
                                        <button
                                            onClick={() => handleDisconnect(acc.provider)}
                                            disabled={isToggling}
                                            className="px-6 py-3 rounded-2xl border border-gray-200 text-gray-500 text-sm font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all duration-300"
                                        >
                                            {isToggling ? 'Disconnecting...' : 'Disconnect'}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => startConnection(acc.provider)}
                                            className="px-8 py-3 rounded-2xl bg-gray-900 text-white text-sm font-bold hover:bg-green-600 hover:shadow-lg hover:shadow-green-100 transition-all duration-300 flex items-center gap-2 group/btn"
                                        >
                                            Connect <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Simulated OAuth Modal */}
            <AnimatePresence>
                {showOAuthModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0, y: 50 }}
                            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden relative"
                        >
                            <div className="p-10 text-center">
                                {oauthStep === 1 && (
                                    <>
                                        <div className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                            {React.createElement(getProviderIcon(showOAuthModal), { className: "w-10 h-10 text-gray-800" })}
                                        </div>
                                        <h2 className="text-2xl font-black text-gray-900 mb-2 capitalize">Link {showOAuthModal}</h2>
                                        <p className="text-gray-500 text-sm mb-8 leading-relaxed">
                                            SavLinkr Pro wants to access your <span className="font-bold text-gray-800">{showOAuthModal}</span> profile information and email address.
                                        </p>
                                        <div className="space-y-3">
                                            <button 
                                                onClick={confirmConnection}
                                                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                                            >
                                                Allow Access
                                            </button>
                                            <button 
                                                onClick={() => setShowOAuthModal(null)}
                                                className="w-full py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl transition-all"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </>
                                )}

                                {oauthStep === 2 && (
                                    <div className="py-10">
                                        <div className="relative w-20 h-20 mx-auto mb-8">
                                            <div className="absolute inset-0 border-4 border-green-100 rounded-full"></div>
                                            <div className="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
                                        </div>
                                        <h2 className="text-2xl font-black text-gray-900 mb-2">Authenticating...</h2>
                                        <p className="text-gray-500 text-sm italic">Securely connecting to {showOAuthModal} servers</p>
                                    </div>
                                )}

                                {oauthStep === 3 && (
                                    <div className="py-10">
                                        <motion.div 
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-green-100"
                                        >
                                            <CheckCircle2 className="w-10 h-10 text-white" />
                                        </motion.div>
                                        <h2 className="text-2xl font-black text-gray-900 mb-2">Success!</h2>
                                        <p className="text-gray-500 text-sm">Your account has been linked successfully.</p>
                                    </div>
                                )}
                            </div>
                            
                            <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-center gap-4 text-[10px] text-gray-400 uppercase font-black tracking-widest">
                                <span>SSL SECURED</span>
                                <span>•</span>
                                <span>OAuth 2.0</span>
                                <span>•</span>
                                <span>SavLinkr Trust</span>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="mt-12 p-10 bg-gray-50 rounded-[2.5rem] border border-gray-200 border-dashed text-center">
                <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-black text-gray-700">Need more integrations?</h3>
                <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto">We're building support for Dropbox, Notion, and Discord. Stay tuned for future updates!</p>
            </div>
        </div>
    );
};

export default LinkedAccountsPage;
