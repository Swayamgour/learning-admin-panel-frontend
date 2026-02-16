import React from 'react';
import {
    FaEye,
    FaKey,
    FaBan,
    FaCheck,
    FaTrash,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaUserCog,
    FaShieldAlt,
    FaCrown,
    FaUserTie
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount, MdVerified } from 'react-icons/md';
import styles from '../../style/AdminManagerManagement.module.css';

const AdminManagerCard = ({ user, onView, onPermissions, onToggleStatus, onDelete }) => {
    
    // Get role icon based on user role
    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            case 'superadmin': return <FaCrown />;
            default: return <FaUserTie />;
        }
    };

    // Get role gradient background
    const getRoleGradient = (role) => {
        switch (role?.key) {
            case 'admin': return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
            case 'manager': return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
            case 'superadmin': return 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)';
            default: return 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)';
        }
    };

    // Get role badge class
    const getRoleBadgeClass = (role) => {
        switch (role?.key) {
            case 'admin': return styles.adminBadge;
            case 'manager': return styles.managerBadge;
            case 'superadmin': return styles.superadminBadge;
            default: return styles.defaultBadge;
        }
    };

    // Get initials from name
    const getInitials = (name) => {
        if (!name) return 'AM';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Format phone number
    const formatPhone = (phone) => {
        if (!phone) return 'N/A';
        return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    };

    return (
        <div className={`${styles.adminCard} ${!user.isActive ? styles.inactiveCard : ''}`}>
            {/* Card Header with Gradient Background */}
            <div 
                className={styles.adminCardHeader} 
                style={{ background: getRoleGradient(user.role) }}
            >
                <div className={styles.adminCardHeaderTop}>
                    <div className={styles.adminCardAvatar}>
                        {getInitials(user.name)}
                    </div>
                    <div className={styles.adminCardRole}>
                        <span className={`${styles.roleBadge} ${getRoleBadgeClass(user.role)}`}>
                            {getRoleIcon(user.role)}
                            {user.role?.name || user.role?.key}
                        </span>
                    </div>
                </div>
                
                <div className={styles.adminCardTitle}>
                    <h3>{user.name}</h3>
                    <p>{user.email}</p>
                </div>

                <div className={styles.adminCardStatus}>
                    <span 
                        className={styles.statusIndicator}
                        style={{
                            backgroundColor: user.isActive ? '#10b981' : '#ef4444'
                        }}
                    />
                    <span className={styles.statusText}>
                        {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {user.isEmailVerified && (
                        <span className={styles.verifiedBadge}>
                            <MdVerified /> Verified
                        </span>
                    )}
                </div>
            </div>

            {/* Card Body with Details */}
            <div className={styles.adminCardBody}>
                <div className={styles.adminCardInfoGrid}>
                    {/* Phone */}
                    <div className={styles.adminCardInfoItem}>
                        <div className={styles.infoIcon} style={{ background: '#e7edff' }}>
                            <FaPhone style={{ color: '#3b82f6' }} />
                        </div>
                        <div className={styles.infoContent}>
                            <span className={styles.infoLabel}>Phone</span>
                            <span className={styles.infoValue}>{formatPhone(user.phone)}</span>
                        </div>
                    </div>

                    {/* Joined Date */}
                    <div className={styles.adminCardInfoItem}>
                        <div className={styles.infoIcon} style={{ background: '#fff4e5' }}>
                            <FaCalendarAlt style={{ color: '#f59e0b' }} />
                        </div>
                        <div className={styles.infoContent}>
                            <span className={styles.infoLabel}>Joined</span>
                            <span className={styles.infoValue}>{formatDate(user.createdAt)}</span>
                        </div>
                    </div>

                    {/* Created By */}
                    <div className={styles.adminCardInfoItem}>
                        <div className={styles.infoIcon} style={{ background: '#f0e7ff' }}>
                            <FaUserCog style={{ color: '#8b5cf6' }} />
                        </div>
                        <div className={styles.infoContent}>
                            <span className={styles.infoLabel}>Created By</span>
                            <span className={styles.infoValue}>{user.createdBy?.name || 'Super Admin'}</span>
                        </div>
                    </div>

                    {/* Permissions Count */}
                    <div className={styles.adminCardInfoItem}>
                        <div className={styles.infoIcon} style={{ background: '#e4f5e9' }}>
                            <FaShieldAlt style={{ color: '#10b981' }} />
                        </div>
                        <div className={styles.infoContent}>
                            <span className={styles.infoLabel}>Permissions</span>
                            <div className={styles.permissionCounts}>
                                <span className={styles.customCount}>
                                    +{user.customPermissions?.length || 0}
                                </span>
                                {user.deniedPermissions?.length > 0 && (
                                    <span className={styles.deniedCount}>
                                        -{user.deniedPermissions.length}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Custom Permissions Preview */}
                {user.customPermissions?.length > 0 && (
                    <div className={styles.customPermissionsPreview}>
                        <span className={styles.previewTitle}>Custom Permissions:</span>
                        <div className={styles.previewTags}>
                            {user.customPermissions.slice(0, 3).map(perm => (
                                <span key={perm._id} className={styles.previewTag}>
                                    {perm.name}
                                </span>
                            ))}
                            {user.customPermissions.length > 3 && (
                                <span className={styles.moreTag}>
                                    +{user.customPermissions.length - 3} more
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Denied Permissions Preview */}
                {user.deniedPermissions?.length > 0 && (
                    <div className={styles.deniedPermissionsPreview}>
                        <span className={styles.previewTitle}>Denied Permissions:</span>
                        <div className={styles.previewTags}>
                            {user.deniedPermissions.slice(0, 2).map(perm => (
                                <span key={perm._id} className={styles.deniedPreviewTag}>
                                    {perm.name}
                                </span>
                            ))}
                            {user.deniedPermissions.length > 2 && (
                                <span className={styles.moreDeniedTag}>
                                    +{user.deniedPermissions.length - 2} more
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Card Footer with Actions */}
            <div className={styles.adminCardFooter}>
                <button 
                    className={styles.cardActionBtn}
                    onClick={() => onView(user)}
                    title="View Details"
                >
                    <FaEye /> View
                </button>
                <button 
                    className={styles.cardActionBtn}
                    onClick={() => onPermissions(user)}
                    title="Manage Permissions"
                >
                    <FaKey /> Permissions
                </button>
                <button 
                    className={`${styles.cardActionBtn} ${user.isActive ? styles.warningBtn : styles.successBtn}`}
                    onClick={() => onToggleStatus(user)}
                    title={user.isActive ? 'Deactivate' : 'Activate'}
                >
                    {user.isActive ? <FaBan /> : <FaCheck />}
                    {user.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button 
                    className={`${styles.cardActionBtn} ${styles.deleteBtn}`}
                    onClick={() => onDelete(user)}
                    title="Delete User"
                >
                    <FaTrash /> Delete
                </button>
            </div>
        </div>
    );
};

export default AdminManagerCard;