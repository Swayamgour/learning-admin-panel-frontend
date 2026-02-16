import React, { useState, useEffect } from 'react';
import {
    FaTimes,
    FaSave,
    FaUser,
    FaEnvelope,
    FaPhoneAlt,
    FaLock,
    FaUserTag,
    FaShieldAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaKey,
    FaPlus,
    FaMinusCircle,
    FaCrown,
    FaSearch
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount } from 'react-icons/md';
import { TbRefresh } from 'react-icons/tb';
import styles from '../../style/AdminManagerManagement.module.css';
import { useGetAllPermissionsQuery } from '../../Redux/api';
import { toast } from 'react-hot-toast';

const CreateAdminManager = ({ onClose, onSubmit, isLoading }) => {
    const [activeTab, setActiveTab] = useState('basic'); // 'basic', 'permissions'
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        passwordConfirm: '',
        roleKey: 'admin',
        customPermissions: [],
        deniedPermissions: []
    });

    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [deniedPermissions, setDeniedPermissions] = useState([]);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedModules, setExpandedModules] = useState(['courses', 'users', 'permissions']);

    // Fetch all permissions
    const { data: permissionsData } = useGetAllPermissionsQuery();
    console.log(permissionsData?.permissions)
    const permissions = permissionsData?.permissions || [];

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

    // Filter permissions based on search
    const filteredModules = Object.keys(groupedPermissions).filter(module =>
        groupedPermissions[module].some(perm =>
            perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            perm.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
            perm.description?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    // Generate password
    const generatePassword = () => {
        const length = 12;
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let password = "";
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setFormData(prev => ({ ...prev, password, passwordConfirm: password }));
        toast.success('Password generated successfully!');
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (formData.password !== formData.passwordConfirm) {
            newErrors.passwordConfirm = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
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

    // Handle submit
    const handleSubmit = (e) => {
        e.preventDefault();

        if (activeTab === 'basic') {
            if (validateForm()) {
                setActiveTab('permissions');
            }
        } else {
            onSubmit({
                ...formData,
                customPermissions: selectedPermissions,
                deniedPermissions: deniedPermissions
            });
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.createModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        {formData.roleKey === 'admin' ? <MdAdminPanelSettings /> : <MdSupervisorAccount />}
                        Create New {formData.roleKey === 'admin' ? 'Administrator' : 'Manager'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                {/* Progress Steps */}
                <div className={styles.progressSteps}>
                    <div className={`${styles.step} ${activeTab === 'basic' ? styles.active : styles.completed}`}>
                        <div className={styles.stepNumber}>1</div>
                        <span>Basic Information</span>
                    </div>
                    <div className={styles.stepLine}></div>
                    <div className={`${styles.step} ${activeTab === 'permissions' ? styles.active : ''}`}>
                        <div className={styles.stepNumber}>2</div>
                        <span>Permissions</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        {/* Tab 1: Basic Information */}
                        {activeTab === 'basic' && (
                            <div className={styles.basicInfoTab}>
                                <div className={styles.formSection}>
                                    <h4>Account Information</h4>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Full Name *</label>
                                            <div className={styles.inputIcon}>
                                                <FaUser />
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    placeholder="Enter full name"
                                                    className={errors.name ? styles.error : ''}
                                                />
                                            </div>
                                            {errors.name && <span className={styles.errorMsg}>{errors.name}</span>}
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label>Email Address *</label>
                                            <div className={styles.inputIcon}>
                                                <FaEnvelope />
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="Enter email address"
                                                    className={errors.email ? styles.error : ''}
                                                />
                                            </div>
                                            {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
                                        </div>
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Phone Number</label>
                                            <div className={styles.inputIcon}>
                                                <FaPhoneAlt />
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone}
                                                    placeholder="Enter 10 digit phone number"
                                                    maxLength={10}
                                                    inputMode="numeric"
                                                    onChange={(e) => {
                                                        const value = e.target.value.replace(/\D/g, ''); // remove non-numeric

                                                        if (value.length <= 10) {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                phone: value
                                                            }));
                                                        }
                                                    }}
                                                />
                                            </div>

                                            {/* Validation Message */}
                                            {formData.phone && formData.phone.length !== 10 && (
                                                <span style={{ color: 'red', fontSize: '12px' }}>
                                                    Phone number must be exactly 10 digits
                                                </span>
                                            )}

                                        </div>

                                        <div className={styles.formGroup}>
                                            <label>Role *</label>
                                            <div className={styles.inputIcon}>
                                                <FaUserTag />
                                                <select
                                                    name="roleKey"
                                                    value={formData.roleKey}
                                                    onChange={handleChange}
                                                >
                                                    <option value="admin">Administrator</option>
                                                    <option value="manager">Manager</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label>Password *</label>
                                            <div className={styles.passwordInput}>
                                                <FaLock />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    placeholder="Enter password"
                                                    className={errors.password ? styles.error : ''}
                                                />
                                                <button
                                                    type="button"
                                                    className={styles.passwordToggle}
                                                    onClick={() => setShowPassword(!showPassword)}
                                                >
                                                    {showPassword ? 'Hide' : 'Show'}
                                                </button>
                                            </div>
                                            {errors.password && <span className={styles.errorMsg}>{errors.password}</span>}
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label>Confirm Password *</label>
                                            <div className={styles.passwordInput}>
                                                <FaLock />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    name="passwordConfirm"
                                                    value={formData.passwordConfirm}
                                                    onChange={handleChange}
                                                    placeholder="Confirm password"
                                                    className={errors.passwordConfirm ? styles.error : ''}
                                                />
                                            </div>
                                            {errors.passwordConfirm && <span className={styles.errorMsg}>{errors.passwordConfirm}</span>}
                                        </div>
                                    </div>

                                    <div className={styles.passwordGenerate}>
                                        <button
                                            type="button"
                                            className={styles.generateBtn}
                                            onClick={generatePassword}
                                        >
                                            <TbRefresh /> Generate Strong Password
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.roleInfoCard}>
                                    <div className={styles.roleInfoHeader}>
                                        <FaShieldAlt />
                                        <h4>Role Information</h4>
                                    </div>
                                    <div className={styles.roleInfoContent}>
                                        {formData.roleKey === 'admin' ? (
                                            <>
                                                <p><strong>Administrator</strong> has full access to:</p>
                                                <ul>
                                                    <li>✅ Create, edit, delete courses</li>
                                                    <li>✅ Create, edit, delete quizzes</li>
                                                    <li>✅ Create, edit, delete plans</li>
                                                    <li>✅ Manage users and managers</li>
                                                    <li>✅ View reports and analytics</li>
                                                    <li>✅ Configure system settings</li>
                                                </ul>
                                            </>
                                        ) : (
                                            <>
                                                <p><strong>Manager</strong> has access to:</p>
                                                <ul>
                                                    <li>✅ Create and edit courses</li>
                                                    <li>✅ Create and edit quizzes</li>
                                                    <li>✅ View enrolled students</li>
                                                    <li>✅ View basic reports</li>
                                                    <li>❌ Cannot delete courses</li>
                                                    <li>❌ Cannot manage users</li>
                                                    <li>❌ Cannot access system settings</li>
                                                </ul>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab 2: Permissions */}
                        {activeTab === 'permissions' && (
                            <div className={styles.permissionsTab}>
                                <div className={styles.permissionsHeader}>
                                    <div>
                                        <h4>Custom Permissions</h4>
                                        <p>Grant additional permissions beyond role defaults or explicitly deny specific permissions</p>
                                    </div>
                                    <div className={styles.permissionsActions}>
                                        <button
                                            type="button"
                                            className={styles.clearAllBtn}
                                            onClick={() => {
                                                setSelectedPermissions([]);
                                                setDeniedPermissions([]);
                                            }}
                                        >
                                            Clear All
                                        </button>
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

                                {/* Permissions List */}
                                {console.log(groupedPermissions)}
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
                                        <span>Custom Permissions:</span>
                                        <strong style={{ color: '#10b981' }}>{selectedPermissions.length}</strong>
                                    </div>
                                    <div className={styles.summaryItem}>
                                        <span>Denied Permissions:</span>
                                        <strong style={{ color: '#ef4444' }}>{deniedPermissions.length}</strong>
                                    </div>
                                    <div className={styles.summaryItem}>
                                        <span>Total:</span>
                                        <strong>{permissions.length}</strong>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelBtn} onClick={onClose}>
                            Cancel
                        </button>
                        {activeTab === 'permissions' && (
                            <button
                                type="button"
                                className={styles.backBtn}
                                onClick={() => setActiveTab('basic')}
                            >
                                Back
                            </button>
                        )}
                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating...' : activeTab === 'basic' ? 'Next: Permissions' : `Create ${formData.roleKey === 'admin' ? 'Admin' : 'Manager'}`}
                        </button>
                        {/* <FaSearch */}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateAdminManager;