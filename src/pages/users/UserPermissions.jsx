import React, { useState } from 'react';
import {
    FaTimes,
    FaKey,
    FaSave,
    FaCheckCircle,
    FaTimesCircle,
    FaShieldAlt
} from 'react-icons/fa';
import {
    useGetUserPermissionsQuery,
    useAssignUserPermissionsMutation,
    useGetAllPermissionsQuery
} from '../../Redux/api';
import { toast } from 'react-hot-toast';
import styles from '../../style/UserManagement.module.css';

const UserPermissions = ({ user, onClose }) => {
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [deniedPermissions, setDeniedPermissions] = useState([]);

    // Fetch user permissions
    const { data: userPermissionsData } = useGetUserPermissionsQuery(user._id);
    const { data: allPermissionsData } = useGetAllPermissionsQuery();
    const [assignPermissions, { isLoading }] = useAssignUserPermissionsMutation();

    const userPermissions = userPermissionsData?.data;
    const allPermissions = allPermissionsData?.data?.permissions || [];

    // Group permissions by module
    const groupedPermissions = allPermissions.reduce((acc, perm) => {
        if (!acc[perm.module]) {
            acc[perm.module] = [];
        }
        acc[perm.module].push(perm);
        return acc;
    }, {});

    const handlePermissionToggle = (permissionId) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
        setDeniedPermissions(prev => prev.filter(id => id !== permissionId));
    };

    const handleDeniedToggle = (permissionId) => {
        setDeniedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
        setSelectedPermissions(prev => prev.filter(id => id !== permissionId));
    };

    const handleSave = async () => {
        try {
            await assignPermissions({
                id: user._id,
                customPermissions: selectedPermissions,
                deniedPermissions: deniedPermissions
            }).unwrap();
            toast.success('Permissions updated successfully!');
            onClose();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update permissions');
        }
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
                    <div className={styles.userInfoBar}>
                        <div 
                            className={styles.userAvatarLarge}
                            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                        >
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h4>{user.name}</h4>
                            <p>{user.email}</p>
                            <span className={styles.roleTag}>
                                {user.role?.name || user.role?.key}
                            </span>
                        </div>
                    </div>

                    <div className={styles.permissionsContainer}>
                        {Object.keys(groupedPermissions).map(module => (
                            <div key={module} className={styles.permissionModule}>
                                <div className={styles.moduleHeader}>
                                    <FaShieldAlt />
                                    <h4>{module.toUpperCase()}</h4>
                                </div>
                                <div className={styles.permissionGrid}>
                                    {groupedPermissions[module].map(perm => (
                                        <div key={perm._id} className={styles.permissionRow}>
                                            <span className={styles.permName}>{perm.name}</span>
                                            <span className={styles.permKey}>{perm.key}</span>
                                            <div className={styles.permActions}>
                                                <label className={`${styles.allowLabel} ${selectedPermissions.includes(perm._id) ? styles.active : ''}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPermissions.includes(perm._id)}
                                                        onChange={() => handlePermissionToggle(perm._id)}
                                                    />
                                                    <FaCheckCircle />
                                                    Allow
                                                </label>
                                                <label className={`${styles.denyLabel} ${deniedPermissions.includes(perm._id) ? styles.active : ''}`}>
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
                            </div>
                        ))}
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

export default UserPermissions;