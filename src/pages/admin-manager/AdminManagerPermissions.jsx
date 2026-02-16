import React, { useState, useEffect } from 'react';
import {
    FaTimes,
    FaSave,
    FaKey,
    FaCheckCircle,
    FaTimesCircle,
    FaSearch,
    FaChevronDown,
    FaChevronUp,
    FaShieldAlt
} from 'react-icons/fa';
import styles from '../../style/AdminManagerManagement.module.css';
import { useGetAllPermissionsQuery, useGetUserPermissionsQuery } from '../../Redux/api';
import { toast } from 'react-hot-toast';

const AdminManagerPermissions = ({ user, onClose, onAssign, isLoading }) => {
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [deniedPermissions, setDeniedPermissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedModules, setExpandedModules] = useState(['courses', 'users', 'permissions']);

    // Fetch permissions
    const { data: permissionsData } = useGetAllPermissionsQuery();
    const { data: userPermissionsData } = useGetUserPermissionsQuery(user._id);

    const permissions = permissionsData?.permissions || [];
    const userPermissions = userPermissionsData?.data;

    // Initialize permissions from user data
    useEffect(() => {
        if (userPermissions) {
            setSelectedPermissions(userPermissions.customPermissions?.map(p => p._id) || []);
            setDeniedPermissions(userPermissions.deniedPermissions?.map(p => p._id) || []);
        }
    }, [userPermissions]);

    // Group permissions by module
    const groupedPermissions = permissions.reduce((acc, perm) => {
        if (!acc[perm.module]) {
            acc[perm.module] = [];
        }
        acc[perm.module].push(perm);
        return acc;
    }, {});

    // Module configuration
    const moduleConfig = {
        courses: { icon: '📚', label: 'Course Management', color: '#4361ee' },
        quizzes: { icon: '📝', label: 'Quiz Management', color: '#f59e0b' },
        plans: { icon: '💰', label: 'Plan Management', color: '#10b981' },
        users: { icon: '👥', label: 'User Management', color: '#8b5cf6' },
        roles: { icon: '👑', label: 'Role Management', color: '#ec4899' },
        permissions: { icon: '🔐', label: 'Permission Management', color: '#64748b' },
        reports: { icon: '📊', label: 'Reports & Analytics', color: '#14b8a6' },
        settings: { icon: '⚙️', label: 'System Settings', color: '#6b7280' }
    };

    // Handle permission toggle
    const handlePermissionToggle = (permissionId) => {
        setSelectedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(id => id !== permissionId);
            } else {
                return [...prev, permissionId];
            }
        });
        setDeniedPermissions(prev => prev.filter(id => id !== permissionId));
    };

    // Handle denied toggle
    const handleDeniedToggle = (permissionId) => {
        setDeniedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(id => id !== permissionId);
            } else {
                return [...prev, permissionId];
            }
        });
        setSelectedPermissions(prev => prev.filter(id => id !== permissionId));
    };

    // Select all permissions in module
    const handleSelectAllInModule = (modulePermissions, isDenied = false) => {
        const permIds = modulePermissions.map(p => p._id);
        
        if (isDenied) {
            setDeniedPermissions(prev => [...new Set([...prev, ...permIds])]);
            setSelectedPermissions(prev => prev.filter(id => !permIds.includes(id)));
        } else {
            setSelectedPermissions(prev => [...new Set([...prev, ...permIds])]);
            setDeniedPermissions(prev => prev.filter(id => !permIds.includes(id)));
        }
    };

    // Toggle module expand
    const toggleModule = (module) => {
        setExpandedModules(prev =>
            prev.includes(module)
                ? prev.filter(m => m !== module)
                : [...prev, module]
        );
    };

    // Handle save
    const handleSave = () => {
        onAssign(user._id, selectedPermissions, deniedPermissions);
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.permissionsModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        <FaKey />
                        Manage Permissions - {user.name}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    {/* User Info */}
                    <div className={styles.userInfoBar}>
                        
                        <div>
                            <h4>{user.name}</h4>
                            <p>{user.email}</p>
                            <span className={`${styles.roleTag} ${user.role?.key === 'admin' ? styles.adminBadge : styles.managerBadge}`}>
                                {user.role?.name || user.role?.key}
                            </span>
                        </div>
                    </div>

                    {/* Search */}
                    <div className={styles.permissionSearch}>
                        <FaSearch />
                        <input
                            type="text"
                            placeholder="Search permissions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Permissions Container */}
                    <div className={styles.permissionsContainer}>
                        {Object.keys(groupedPermissions).map(module => {
                            const modulePerms = groupedPermissions[module];
                            const filteredPerms = modulePerms.filter(perm =>
                                perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                perm.key.toLowerCase().includes(searchTerm.toLowerCase())
                            );

                            if (filteredPerms.length === 0) return null;

                            return (
                                <div key={module} className={styles.permissionModule}>
                                    <div 
                                        className={styles.moduleHeader}
                                        onClick={() => toggleModule(module)}
                                    >
                                        <div className={styles.moduleTitle}>
                                            <span 
                                                className={styles.moduleIcon}
                                                style={{ backgroundColor: moduleConfig[module]?.color + '20', color: moduleConfig[module]?.color }}
                                            >
                                                {moduleConfig[module]?.icon}
                                            </span>
                                            <h4>{moduleConfig[module]?.label || module}</h4>
                                            <span className={styles.permissionCount}>
                                                {modulePerms.length}
                                            </span>
                                        </div>
                                        <div className={styles.moduleActions}>
                                            <button
                                                type="button"
                                                className={styles.selectAllBtn}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelectAllInModule(modulePerms, false);
                                                }}
                                            >
                                                Allow All
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.denyAllBtn}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelectAllInModule(modulePerms, true);
                                                }}
                                            >
                                                Deny All
                                            </button>
                                            <button className={styles.moduleToggle}>
                                                {expandedModules.includes(module) ? <FaChevronUp /> : <FaChevronDown />}
                                            </button>
                                        </div>
                                    </div>

                                    {expandedModules.includes(module) && (
                                        <div className={styles.permissionList}>
                                            {filteredPerms.map(perm => (
                                                <div key={perm._id} className={styles.permissionItem}>
                                                    <div className={styles.permissionInfo}>
                                                        <strong>{perm.name}</strong>
                                                        <code>{perm.key}</code>
                                                        <p>{perm.description}</p>
                                                    </div>
                                                    <div className={styles.permissionToggles}>
                                                        <label 
                                                            className={`${styles.allowLabel} ${selectedPermissions.includes(perm._id) ? styles.active : ''}`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedPermissions.includes(perm._id)}
                                                                onChange={() => handlePermissionToggle(perm._id)}
                                                            />
                                                            <FaCheckCircle />
                                                            Allow
                                                        </label>
                                                        <label 
                                                            className={`${styles.denyLabel} ${deniedPermissions.includes(perm._id) ? styles.active : ''}`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={deniedPermissions.includes(perm._id)}
                                                                onChange={() => handleDeniedToggle(perm._id)}
                                                            />
                                                            <FaTimesCircle />
                                                            Deny
                                                        </label>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Summary */}
                    <div className={styles.permissionSummary}>
                        <div className={styles.summaryItem}>
                            <FaCheckCircle color="#10b981" />
                            <span>Custom Permissions:</span>
                            <strong>{selectedPermissions.length}</strong>
                        </div>
                        <div className={styles.summaryItem}>
                            <FaTimesCircle color="#ef4444" />
                            <span>Denied Permissions:</span>
                            <strong>{deniedPermissions.length}</strong>
                        </div>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Cancel
                    </button>
                    <button 
                        className={styles.saveBtn}
                        onClick={handleSave}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Saving...' : 'Save Permissions'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminManagerPermissions;