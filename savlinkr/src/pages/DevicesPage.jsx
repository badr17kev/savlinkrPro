import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Tablet, LogOut, Shield, Trash2, Clock } from 'lucide-react';
import { devicesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const DevicesPage = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deviceToDelete, setDeviceToDelete] = useState(null);
    const [isRevokingAll, setIsRevokingAll] = useState(false);
    const { logout } = useAuth();

    const fetchDevices = async () => {
        try {
            setLoading(true);
            const response = await devicesAPI.getAll();
            // Data is wrapped in .data.data by Laravel + Axios
            setDevices(response.data.data || []);
            setError(null);
        } catch (err) {
            setError('Failed to load devices. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, []);

    const handleRevoke = (device) => {
        if (device.is_current) {
            setDeviceToDelete({ ...device, isCurrent: true });
        } else {
            setDeviceToDelete(device);
        }
        setIsRevokingAll(false);
        setShowDeleteModal(true);
    };

    const handleRevokeAllOthers = () => {
        setIsRevokingAll(true);
        setDeviceToDelete(null);
        setShowDeleteModal(true);
    };

    const confirmRevoke = async () => {
        try {
            setLoading(true);
            if (isRevokingAll) {
                await devicesAPI.revokeAllOthers();
                setDevices(prev => prev.filter(d => d.is_current));
            } else if (deviceToDelete) {
                if (deviceToDelete.isCurrent) {
                    await logout();
                } else {
                    await devicesAPI.revoke(deviceToDelete.id);
                    setDevices(prev => prev.filter(d => d.id !== deviceToDelete.id));
                }
            }
            setShowDeleteModal(false);
        } catch (err) {
            setError('Action failed. Please try again.');
        } finally {
            setLoading(false);
            setDeviceToDelete(null);
            setIsRevokingAll(false);
        }
    };

    const getDeviceIcon = (userAgent) => {
        const ua = userAgent?.toLowerCase() || '';
        if (ua.includes('mobi') || ua.includes('iphone') || ua.includes('android')) return Smartphone;
        if (ua.includes('tablet') || ua.includes('ipad')) return Tablet;
        return Monitor;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Active now';
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    const parseUserAgent = (ua) => {
        if (!ua || ua === 'auth_token') return 'Legacy Session';
        if (ua.includes('Firefox')) return 'Firefox Browser';
        if (ua.includes('Chrome')) return 'Chrome Browser';
        if (ua.includes('Safari')) return 'Safari Browser';
        if (ua.includes('Edge')) return 'Edge Browser';
        return ua.split('/')[0] || 'Unknown Device';
    };

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Devices</h1>
                    <p className="text-gray-500 mt-2">Manage your active sessions and logged-in devices.</p>
                </div>
                {devices.length > 1 && (
                    <button 
                        onClick={handleRevokeAllOthers}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-semibold text-sm"
                    >
                        <Trash2 className="w-4 h-4" />
                        Revoke all others
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 animate-pulse h-48" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {devices.map(device => {
                        const Icon = getDeviceIcon(device.name);
                        return (
                            <div key={device.id} className={`bg-white p-6 rounded-3xl border transition-all duration-300 shadow-sm hover:shadow-md ${device.is_current ? 'border-green-200 ring-2 ring-green-50' : 'border-gray-100'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-2xl ${device.is_current ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    {device.is_current ? (
                                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase tracking-wider">Current</span>
                                    ) : (
                                        <button 
                                            onClick={() => handleRevoke(device)}
                                            disabled={loading}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                            title="Revoke access"
                                        >
                                            <LogOut className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 truncate" title={device.name}>
                                    {parseUserAgent(device.name)}
                                </h3>
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Clock className="w-4 h-4" />
                                        <span className="truncate">Last active: {formatDate(device.last_used_at)}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <div className="w-4 h-4 rounded-full border-2 border-current" />
                                        <span>Created: {new Date(device.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && devices.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <Smartphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700">No active devices found</h2>
                    <p className="text-gray-500 mt-2">Log in on another device to see it here.</p>
                </div>
            )}

            <DeleteConfirmModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeviceToDelete(null);
                    setIsRevokingAll(false);
                }}
                onConfirm={confirmRevoke}
                title={isRevokingAll ? 'all other sessions' : (deviceToDelete?.name ? parseUserAgent(deviceToDelete.name) : 'this session')}
                loading={loading}
            />
        </div>
    );
};

export default DevicesPage;
