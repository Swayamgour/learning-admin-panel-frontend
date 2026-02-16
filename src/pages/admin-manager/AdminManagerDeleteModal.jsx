import React from 'react';
import {
    FaTimes,
    FaExclamationTriangle,
    FaTrash,
    FaUserTie,
    FaEnvelope,
    FaUserTag
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount } from 'react-icons/md';
import styles from '../../style/AdminManagerManagement.module.css';
import { useDeleteUserMutation, usePermanentDeleteUserMutation } from '../../Redux/api';

const AdminManagerDeleteModal = ({ user, onClose }) => {
    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            default: return <FaUserTie />;
        }
    };

    // const [deleteUser] = usePermanentDeleteUserMutation()

    const [deleteUser, { isLoading }] = usePermanentDeleteUserMutation();

    const handleDelete = async () => {
        try {
            await deleteUser(user?._id).unwrap();
            onClose();
        } catch (error) {
            console.error(error);
        }
    };


    const handelDelete = () => {
        deleteUser(user?._id)
        onClose()
    }

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.deleteModal}`}>
                <div className={styles.modalHeader}>
                    <h3 style={{ color: '#ef4444' }}>
                        <FaExclamationTriangle />
                        Delete {user.role?.key === 'admin' ? 'Administrator' : 'Manager'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.deleteWarning}>
                        <FaExclamationTriangle size={64} color="#ef4444" />
                        <h4>Are you sure?</h4>
                        <p>
                            You are about to delete <strong>{user.name}</strong>
                        </p>

                        <div className={styles.deleteInfoCard}>
                            <div className={styles.deleteInfoHeader}>
                                {getRoleIcon(user.role)}
                                <span>{user.role?.name || user.role?.key}</span>
                            </div>
                            <div className={styles.deleteInfoContent}>
                                <div className={styles.deleteInfoItem}>
                                    <FaEnvelope />
                                    <span>{user.email}</span>
                                </div>
                                <div className={styles.deleteInfoItem}>
                                    <FaUserTag />
                                    <span>Created: {new Date(user.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <p className={styles.deleteConsequences}>
                            This action cannot be undone. This will permanently delete the account
                            and remove all associated permissions.
                        </p>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className={styles.deleteConfirmBtn}
                        onClick={handleDelete}
                    >
                        {/* <FaTrash /> Yes, Delete User */}
                        <FaTrash /> {isLoading ? 'Deleting...' : 'Yes, Delete User'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminManagerDeleteModal;