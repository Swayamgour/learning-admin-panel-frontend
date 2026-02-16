import React from 'react';
import {
    FaTimes,
    FaEdit,
    FaTrash,
    FaBan,
    FaCheck,
    FaEnvelope,
    FaPhoneAlt ,
    FaCalendarAlt,
    FaShieldAlt,
    FaKey,
    FaUserTag,
    FaCheckCircle,
    FaTimesCircle,
    FaIdCard,
    FaClock,
    FaHistory,
    FaCreditCard,
    FaBook
} from 'react-icons/fa';
import { MdVerified, MdEmail } from 'react-icons/md';
import styles from '../../style/UserManagement.module.css';

const UserDetails = ({ user, onClose, onEdit, onToggleStatus, onDelete }) => {
    const getRoleGradient = (role) => {
        switch (role?.key) {
            case 'superadmin': return 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)';
            case 'admin': return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
            case 'manager': return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
            case 'instructor': return 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)';
            case 'user': return 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)';
            default: return 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)';
        }
    };

    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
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
                        User Details
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    {/* User Header */}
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
                                <span className={`${styles.roleBadge} ${styles[`${user.role?.key}Badge`]}`}>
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

                    {/* User Information Grid */}
                    <div className={styles.detailsGrid}>
                        <div className={styles.detailsCard}>
                            <h4>Contact Information</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <FaEnvelope />
                                    <div>
                                        <span>Email</span>
                                        <strong>{user.email}</strong>
                                        {user.isEmailVerified && (
                                            <span className={styles.verifiedTag}>
                                                <MdVerified /> Verified
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaPhoneAlt />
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
                                        <span>Member Since</span>
                                        <strong>{formatDate(user.createdAt)}</strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaClock />
                                    <div>
                                        <span>Last Active</span>
                                        <strong>{user.lastActive ? formatDate(user.lastActive) : 'Never'}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailsCard}>
                            <h4>Statistics</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <FaBook />
                                    <div>
                                        <span>Enrolled Courses</span>
                                        <strong>{user.enrolledCourses?.length || 0}</strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaCreditCard />
                                    <div>
                                        <span>Active Plans</span>
                                        <strong>
                                            {user.purchasedPlans?.filter(p => p.status === 'active').length || 0}
                                        </strong>
                                    </div>
                                </div>
                                <div className={styles.detailItem}>
                                    <FaKey />
                                    <div>
                                        <span>Custom Permissions</span>
                                        <strong>{user.customPermissions?.length || 0}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Permissions Section */}
                    {(user.customPermissions?.length > 0 || user.deniedPermissions?.length > 0) && (
                        <div className={styles.permissionsSection}>
                            <h4>Permissions</h4>
                            <div className={styles.permissionsGrid}>
                                {user.customPermissions?.length > 0 && (
                                    <div className={styles.permissionGroup}>
                                        <span className={styles.permissionGroupTitle}>
                                            <FaCheckCircle color="#10b981" />
                                            Custom Permissions
                                        </span>
                                        <div className={styles.permissionList}>
                                            {user.customPermissions.map(perm => (
                                                <span key={perm._id} className={styles.permissionTag}>
                                                    {perm.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {user.deniedPermissions?.length > 0 && (
                                    <div className={styles.permissionGroup}>
                                        <span className={styles.permissionGroupTitle}>
                                            <FaTimesCircle color="#ef4444" />
                                            Denied Permissions
                                        </span>
                                        <div className={styles.permissionList}>
                                            {user.deniedPermissions.map(perm => (
                                                <span key={perm._id} className={styles.deniedPermissionTag}>
                                                    {perm.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Recent Activity */}
                    <div className={styles.activitySection}>
                        <h4>Recent Activity</h4>
                        <div className={styles.activityList}>
                            <div className={styles.activityItem}>
                                <FaHistory />
                                <div>
                                    <span>Account Created</span>
                                    <small>{formatDate(user.createdAt)}</small>
                                </div>
                            </div>
                            {user.updatedAt !== user.createdAt && (
                                <div className={styles.activityItem}>
                                    <FaEdit />
                                    <div>
                                        <span>Last Updated</span>
                                        <small>{formatDate(user.updatedAt)}</small>
                                    </div>
                                </div>
                            )}
                            {user.lastActive && (
                                <div className={styles.activityItem}>
                                    <FaClock />
                                    <div>
                                        <span>Last Login</span>
                                        <small>{formatDate(user.lastActive)}</small>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata */}
                    <div className={styles.metadataSection}>
                        <h4>Metadata</h4>
                        <div className={styles.metadataGrid}>
                            <div className={styles.metadataItem}>
                                <span>User ID</span>
                                <code>{user._id}</code>
                            </div>
                            <div className={styles.metadataItem}>
                                <span>Created By</span>
                                <span>{user.createdBy?.name || 'System'}</span>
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
                        <button className={styles.editBtn} onClick={onEdit}>
                            <FaEdit /> Edit User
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

export default UserDetails;