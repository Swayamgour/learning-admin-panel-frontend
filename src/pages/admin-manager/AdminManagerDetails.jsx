import React from 'react';
import {
    FaTimes,
    FaEdit,
    FaTrash,
    FaBan,
    FaCheck,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaShieldAlt,
    FaKey,
    FaUserTag,
    FaUserCog,
    FaIdCard,
    FaClock,
    FaCheckCircle,
    FaTimesCircle
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount, MdVerified } from 'react-icons/md';
import styles from '../../style/AdminManagerManagement.module.css';

const AdminManagerDetails = ({ user, onClose, onEditPermissions, onToggleStatus, onDelete }) => {
    const getRoleGradient = (role) => {
        switch (role?.key) {
            case 'admin': return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
            case 'manager': return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
            default: return 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)';
        }
    };

    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            default: return <FaUserTag />;
        }
    };

    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AM';
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPhone = (phone) => {
        if (!phone) return 'N/A';
        return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.detailsModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        <FaIdCard />
                        {user.role?.key === 'admin' ? 'Administrator' : 'Manager'} Details
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    {/* Header */}
                    <div className={styles.detailsHeader}>
                        <div 
                            className={styles.detailsAvatar}
                            style={{ background: getRoleGradient(user.role) }}
                        >
                            {getInitials(user.name)}
                        </div>
                        <div className={styles.detailsTitle}>
                            <h2>{user.name}</h2>
                            <div className={styles.detailsBadges}>
                                <span className={`${styles.roleBadge} ${user.role?.key === 'admin' ? styles.adminBadge : styles.managerBadge}`}>
                                    {getRoleIcon(user.role)}
                                    {user.role?.name || user.role?.key}
                                </span>
                                <span 
                                    className={styles.statusBadge}
                                    style={{
                                        backgroundColor: user.isActive ? '#e0f2e1' : '#fee2e2',
                                        color: user.isActive ? '#10b981' : '#ef4444'
                                    }}
                                >
                                    {user.isActive ? 'Active' : 'Inactive'}
                                </span>
                                {user.isEmailVerified && (
                                    <span className={styles.verifiedBadge}>
                                        <MdVerified /> Verified
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Details Grid */}
                    <div className={styles.detailsGrid}>
                        <div className={styles.detailsCard}>
                            <h4>Contact Information</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <FaEnvelope />
                                    <div>
                                        <span>Email</span>
                                        <strong>{user.email}</strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaPhone />
                                    <div>
                                        <span>Phone</span>
                                        <strong>{formatPhone(user.phone)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailsCard}>
                            <h4>Account Information</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <FaUserTag />
                                    <div>
                                        <span>Role</span>
                                        <strong>{user.role?.name || user.role?.key}</strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaCalendarAlt />
                                    <div>
                                        <span>Created</span>
                                        <strong>{formatDate(user.createdAt)}</strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaUserCog />
                                    <div>
                                        <span>Created By</span>
                                        <strong>{user.createdBy?.name || 'Super Admin'}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        
                    </div>

                    {/* Custom Permissions List */}
                    {user.customPermissions?.length > 0 && (
                        <div className={styles.permissionsSection}>
                            <h4>
                                <FaCheckCircle color="#10b981" />
                                Custom Permissions
                            </h4>
                            <div className={styles.permissionTags}>
                                {user.customPermissions.map(perm => (
                                    <span key={perm._id} className={styles.permissionTag}>
                                        {perm.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Denied Permissions List */}
                    {user.deniedPermissions?.length > 0 && (
                        <div className={styles.permissionsSection}>
                            <h4>
                                <FaTimesCircle color="#ef4444" />
                                Denied Permissions
                            </h4>
                            <div className={styles.permissionTags}>
                                {user.deniedPermissions.map(perm => (
                                    <span key={perm._id} className={styles.deniedPermissionTag}>
                                        {perm.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Metadata */}
                    <div className={styles.metadataSection}>
                        <h4>Metadata</h4>
                        <div className={styles.metadataGrid}>
                            <div className={styles.metadataItem}>
                                <span>User ID</span>
                                <code>{user._id}</code>
                            </div>
                            <div className={styles.metadataItem}>
                                <span>Last Updated</span>
                                <span>{formatDate(user.updatedAt)}</span>
                            </div>
                            <div className={styles.metadataItem}>
                                <span>Version</span>
                                <span>{user.__v || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Close
                    </button>
                    <div className={styles.detailsActions}>
                        <button className={styles.editBtn} onClick={onEditPermissions}>
                            <FaKey /> Manage Permissions
                        </button>
                        <button 
                            className={user.isActive ? styles.warningBtn : styles.successBtn}
                            onClick={onToggleStatus}
                        >
                            {user.isActive ? <FaBan /> : <FaCheck />}
                            {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className={styles.deleteBtn} onClick={onDelete}>
                            <FaTrash /> Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminManagerDetails;