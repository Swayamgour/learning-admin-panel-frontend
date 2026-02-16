import React from 'react';
import {
    FaTimes,
    FaExclamationTriangle,
    FaTrash,
    FaBan
} from 'react-icons/fa';
import styles from '../../style/UserManagement.module.css';

const UserDeleteModal = ({ user, type = 'soft', onClose, onConfirm, isLoading }) => {
    const isPermanent = type === 'permanent';

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.deleteModal}`}>
                <div className={styles.modalHeader}>
                    <h3 style={{ color: isPermanent ? '#ef4444' : '#f59e0b' }}>
                        {isPermanent ? <FaExclamationTriangle /> : <FaBan />}
                        {isPermanent ? 'Permanently Delete User' : 'Deactivate User'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.deleteWarning}>
                        {isPermanent ? (
                            <FaExclamationTriangle size={64} color="#ef4444" />
                        ) : (
                            <FaBan size={64} color="#f59e0b" />
                        )}
                        
                        <h4>Are you absolutely sure?</h4>
                        
                        <p>
                            {isPermanent 
                                ? 'This action cannot be undone. This will permanently delete'
                                : 'This will deactivate'
                            } the user account for <strong>{user?.name}</strong>.
                        </p>

                        <div className={styles.deleteInfo}>
                            <div className={styles.deleteInfoItem}>
                                <span>Email:</span>
                                <strong>{user?.email}</strong>
                            </div>
                            <div className={styles.deleteInfoItem}>
                                <span>Role:</span>
                                <strong>{user?.role?.name || user?.role?.key}</strong>
                            </div>
                            <div className={styles.deleteInfoItem}>
                                <span>Status:</span>
                                <span style={{ color: user?.isActive ? '#10b981' : '#ef4444' }}>
                                    {user?.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>

                        {isPermanent && (
                            <p className={styles.deleteConsequences}>
                                This will permanently delete all user data including enrollments, progress, and certificates.
                            </p>
                        )}
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Cancel
                    </button>
                    <button 
                        className={isPermanent ? styles.deleteConfirmBtn : styles.warningBtn}
                        onClick={onConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Processing...' : isPermanent ? 'Yes, Delete Permanently' : 'Yes, Deactivate User'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserDeleteModal;