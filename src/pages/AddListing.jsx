import React, { useState, useEffect } from 'react';
import {
    FaPlusCircle,
    FaUsers,
    FaUserTie,
    FaEye,
    FaEdit,
    FaTrash,
    FaFilter,
    FaSearch,
    FaSyncAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaEnvelope,
    FaPhoneAlt ,
    FaCalendarAlt,
    FaShieldAlt,
    FaKey,
    FaUserCog,
    FaUserCircle,
    FaIdCard,
    FaBuilding,
    FaMapMarkerAlt,
    FaGlobe,
    FaStar,
    FaClock,
    FaBan,
    FaLock,
    FaUnlock,
    FaUserCheck,
    FaUserClock
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount, MdEmail, MdPhone, MdVerified, MdPending } from "react-icons/md";
import { BsThreeDotsVertical, BsGridFill, BsListUl } from "react-icons/bs";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { IoMdMore } from "react-icons/io";
import styles from '../style/AddListing.module.css';
import {
    useGetAllAdminsManagersQuery,
    useAssignUserPermissionsMutation,
    useGetAllPermissionsQuery
} from '../Redux/api';
import toast from 'react-hot-toast';

const AddListing = () => {
    // ============ STATE MANAGEMENT ============
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showPermissionsModal, setShowPermissionsModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [deniedPermissions, setDeniedPermissions] = useState([]);
    const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedCard, setExpandedCard] = useState(null);
    const [activeDropdown, setActiveDropdown] = useState(null);

    // ============ API HOOKS ============
    const {
        data: usersData,
        isLoading,
        isError,
        refetch
    } = useGetAllAdminsManagersQuery();


    // const { data: permissiion } = useGetAllPermissionsQuery()

    // console.log(permissiion)

    const { data: permissionsData } = useGetAllPermissionsQuery();
    const [assignPermissions, { isLoading: isAssigning }] = useAssignUserPermissionsMutation();

    // ============ DATA PROCESSING ============
    const users = usersData?.data?.users || [];
    const permissions = permissionsData?.permissions || [];

    // Group permissions by module
    const groupedPermissions = permissions.reduce((acc, perm) => {
        if (!acc[perm.module]) {
            acc[perm.module] = [];
        }
        acc[perm.module].push(perm);
        return acc;
    }, {});

    // ============ FILTERING & SORTING LOGIC ============
    const getFilteredAndSortedUsers = () => {
        // let filtered = users;
        let filtered = [...(users || [])];


        // console.log(users)

        // Filter by role tab
        if (activeTab === 'admin') {
            filtered = filtered?.filter(user => user.role?.key === 'admin');
        } else if (activeTab === 'manager') {
            filtered = filtered?.filter(user => user.role?.key === 'manager');
        }

        // Additional filters
        if (filterRole !== 'all') {
            filtered = filtered?.filter(user => user.role?.key === filterRole);
        }

        if (filterStatus !== 'all') {
            filtered = filtered?.filter(user =>
                filterStatus === 'active' ? user.isActive !== false : user.isActive === false
            );
        }

        // Search filter
        if (searchTerm) {
            filtered = filtered?.filter(user =>
                user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.role?.name?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Sorting
        filtered?.sort((a, b) => {
            let valA, valB;

            switch (sortBy) {
                case 'name':
                    valA = a.name?.toLowerCase() || '';
                    valB = b.name?.toLowerCase() || '';
                    break;
                case 'email':
                    valA = a.email?.toLowerCase() || '';
                    valB = b.email?.toLowerCase() || '';
                    break;
                case 'role':
                    valA = a.role?.key || '';
                    valB = b.role?.key || '';
                    break;
                case 'date':
                    valA = new Date(a.createdAt) || 0;
                    valB = new Date(b.createdAt) || 0;
                    break;
                case 'permissions':
                    valA = a.customPermissions?.length || 0;
                    valB = b.customPermissions?.length || 0;
                    break;
                default:
                    valA = a.name?.toLowerCase() || '';
                    valB = b.name?.toLowerCase() || '';
            }

            if (sortOrder === 'asc') {
                return valA > valB ? 1 : -1;
            } else {
                return valA < valB ? 1 : -1;
            }
        });

        return filtered;
    };

    const filteredUsers = getFilteredAndSortedUsers();

    // ============ STATISTICS ============
    const stats = {
        total: users.length,
        admin: users.filter(u => u.role?.key === 'admin').length,
        manager: users.filter(u => u.role?.key === 'manager').length,
        active: users.filter(u => u.isActive !== false).length,
        inactive: users.filter(u => u.isActive === false).length,
        newThisMonth: users.filter(u => {
            const date = new Date(u.createdAt);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        }).length
    };

    // ============ PERMISSION HANDLERS ============
    const handleEditPermissions = (user) => {
        setSelectedUser(user);
        setSelectedPermissions(user.customPermissions?.map(p => p._id) || []);
        setDeniedPermissions(user.deniedPermissions?.map(p => p._id) || []);
        setShowPermissionsModal(true);
        setActiveDropdown(null);
    };

    const handlePermissionToggle = (permissionId) => {
        setSelectedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(id => id !== permissionId);
            } else {
                return [...prev, permissionId];
            }
        });

        if (deniedPermissions.includes(permissionId)) {
            setDeniedPermissions(prev => prev.filter(id => id !== permissionId));
        }
    };

    const handleDeniedToggle = (permissionId) => {
        setDeniedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(id => id !== permissionId);
            } else {
                return [...prev, permissionId];
            }
        });

        if (selectedPermissions.includes(permissionId)) {
            setSelectedPermissions(prev => prev.filter(id => id !== permissionId));
        }
    };

    const handleSavePermissions = async () => {
        try {
            await assignPermissions({
                id: selectedUser._id,
                customPermissions: selectedPermissions,
                deniedPermissions: deniedPermissions
            }).unwrap();

            toast.success('Permissions updated successfully!');
            setShowPermissionsModal(false);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update permissions');
        }
    };

    // ============ DELETE HANDLER ============
    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setShowDeleteModal(true);
        setActiveDropdown(null);
    };

    const handleConfirmDelete = async () => {
        try {
            // await deleteUser(userToDelete._id).unwrap();
            toast.success(`${userToDelete.name} has been deleted successfully!`);
            setShowDeleteModal(false);
            setUserToDelete(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete user');
        }
    };

    // ============ TOGGLE STATUS ============
    const handleToggleStatus = (user) => {
        toast.success(`${user.name} status updated!`);
        // Implement actual status toggle API
    };

    // ============ GET ROLE ICON ============
    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'admin':
                return <MdAdminPanelSettings />;
            case 'manager':
                return <MdSupervisorAccount />;
            default:
                return <FaUserCircle />;
        }
    };

    // ============ GET ROLE COLOR ============
    const getRoleColor = (role) => {
        switch (role?.key) {
            case 'admin':
                return '#10b981';
            case 'manager':
                return '#f59e0b';
            default:
                return '#64748b';
        }
    };

    // ============ GET ROLE GRADIENT ============
    const getRoleGradient = (role) => {
        switch (role?.key) {
            case 'admin':
                return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
            case 'manager':
                return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
            default:
                return 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)';
        }
    };

    // ============ GET INITIALS ============
    const getInitials = (name) => {
        return name?.charAt(0).toUpperCase() || 'U';
    };

    // ============ FORMAT DATE ============
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <MdAdminPanelSettings />
                    </div>
                    <div>
                        <h1>Admin & Manager Management</h1>
                        <p>View and manage all administrator accounts</p>
                    </div>
                </div>
                <div className={styles.loadingState}>
                    <div className={styles.spinner}></div>
                    <p>Loading users...</p>
                </div>
            </div>
        );
    }

    // ============ ERROR STATE ============
    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <MdAdminPanelSettings />
                    </div>
                    <div>
                        <h1>Admin & Manager Management</h1>
                        <p>View and manage all administrator accounts</p>
                    </div>
                </div>
                <div className={styles.errorState}>
                    <FaTimesCircle size={48} color="#ef4444" />
                    <h3>Failed to load users</h3>
                    <p>Please try again later</p>
                    <button onClick={refetch} className={styles.retryBtn}>
                        <FaSyncAlt /> Retry
                    </button>
                </div>
            </div>
        );
    }

    // ============ MAIN RENDER ============
    return (
        <div className={styles.container}>
            {/* ============ HEADER ============ */}
            <div className={styles.header}>

                <div>
                    <h1>Admin & Manager Management</h1>
                    <p>View and manage all administrator accounts</p>
                </div>

            </div>

            {/* ============ STATS CARDS ============ */}


            {/* ============ FILTER BAR ============ */}


            {/* ============ RESULTS COUNT ============ */}
            <div className={styles.resultsCount}>
                <span>Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> accounts</span>
                {searchTerm && (
                    <button className={styles.clearSearchBtn} onClick={() => setSearchTerm('')}>
                        Clear Search
                    </button>
                )}
            </div>

            {/* ============ CARD GRID VIEW ============ */}
            {viewMode === 'card' ? (
                <div className={styles.cardGrid}>
                    {filteredUsers.length === 0 ? (
                        <div className={styles.emptyState}>
                            <FaUsers size={64} color="#94a3b8" />
                            <h3>No accounts found</h3>
                            <p>Try adjusting your search or filters</p>
                        </div>
                    ) : (
                        filteredUsers.map(user => (
                            <div
                                key={user._id}
                                className={`${styles.userCard} ${expandedCard === user._id ? styles.expanded : ''}`}
                            >
                                {/* Card Header */}
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardHeaderLeft}>
                                        <div
                                            className={styles.cardAvatar}
                                            style={{ background: getRoleGradient(user.role) }}
                                        >
                                            {getInitials(user.name)}
                                        </div>
                                        <div className={styles.cardTitle}>
                                            <h3>{user.name}</h3>
                                            <span className={styles.cardRole}>
                                                {getRoleIcon(user.role)}
                                                {user.role?.name || user.role?.key}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={styles.cardHeaderRight}>
                                        <span
                                            className={styles.cardStatus}
                                            style={{
                                                backgroundColor: user.isActive === false ? '#fee2e2' : '#e0f2e1',
                                                color: user.isActive === false ? '#dc2626' : '#10b981'
                                            }}
                                        >
                                            {user.isActive === false ? 'Inactive' : 'Active'}
                                        </span>
                                        <div className={styles.cardMenu}>
                                            {/* <button
                                                className={styles.menuBtn}
                                                onClick={() => setActiveDropdown(activeDropdown === user._id ? null : user._id)}
                                            >
                                                <IoMdMore />
                                            </button> */}
                                            {activeDropdown === user._id && (
                                                <div className={styles.dropdownMenu}>
                                                    <button onClick={() => window.open(`/admin/users/${user._id}`, '_blank')}>
                                                        <FaEye /> View Details
                                                    </button>
                                                    <button onClick={() => handleEditPermissions(user)}>
                                                        <FaKey /> Edit Permissions
                                                    </button>
                                                    <button onClick={() => handleToggleStatus(user)}>
                                                        {user.isActive === false ? <FaUnlock /> : <FaLock />}
                                                        {user.isActive === false ? 'Activate' : 'Deactivate'}
                                                    </button>
                                                    <button className={styles.deleteOption} onClick={() => handleDeleteClick(user)}>
                                                        <FaTrash /> Delete User
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className={styles.cardBody}>
                                    <div className={styles.cardInfoGrid}>
                                        <div className={styles.cardInfoItem}>
                                            <MdEmail />
                                            <div>
                                                <span>Email</span>
                                                <strong>{user.email}</strong>
                                            </div>
                                        </div>
                                        <div className={styles.cardInfoItem}>
                                            <MdPhone />
                                            <div>
                                                <span>Phone</span>
                                                <strong>{user.phone || 'N/A'}</strong>
                                            </div>
                                        </div>
                                        <div className={styles.cardInfoItem}>
                                            <FaUserCog />
                                            <div>
                                                <span>Created By</span>
                                                <strong>{user.createdBy?.name || 'Super Admin'}</strong>
                                            </div>
                                        </div>
                                        <div className={styles.cardInfoItem}>
                                            <FaCalendarAlt />
                                            <div>
                                                <span>Joined</span>
                                                <strong>{formatDate(user.createdAt)}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Permissions Section */}
                                    <div className={styles.cardPermissions}>
                                        <div className={styles.permissionsHeader}>
                                            <FaKey />
                                            <span>Permissions</span>
                                        </div>
                                        <div className={styles.permissionsBadges}>
                                            <span className={styles.customBadge}>
                                                {user.customPermissions?.length || 0} Custom
                                            </span>
                                            {user.deniedPermissions?.length > 0 && (
                                                <span className={styles.deniedBadge}>
                                                    <FaTimesCircle />
                                                    {user.deniedPermissions.length} Denied
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Expandable Section */}
                                    {expandedCard === user._id && (
                                        <div className={styles.cardExpandable}>
                                            <div className={styles.divider}></div>
                                            <div className={styles.additionalInfo}>
                                                <h4>Additional Information</h4>
                                                <div className={styles.infoRows}>
                                                    <div className={styles.infoRow}>
                                                        <span>User ID:</span>
                                                        <code>{user._id}</code>
                                                    </div>
                                                    <div className={styles.infoRow}>
                                                        <span>Last Updated:</span>
                                                        <span>{formatDate(user.updatedAt)}</span>
                                                    </div>
                                                    <div className={styles.infoRow}>
                                                        <span>Email Verified:</span>
                                                        <span className={styles.verified}>Yes</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Card Footer */}
                                {/* <div className={styles.cardFooter}>
                                    <button
                                        className={styles.expandBtn}
                                        onClick={() => setExpandedCard(expandedCard === user._id ? null : user._id)}
                                    >
                                        {expandedCard === user._id ? 'Show Less' : 'Show More'}
                                    </button>
                                    <div className={styles.cardActions}>
                                        <button
                                            className={styles.editBtn}
                                            onClick={() => handleEditPermissions(user)}
                                            title="Edit Permissions"
                                        >
                                            <FaKey />
                                        </button>
                                        <button
                                            className={styles.viewBtn}
                                            onClick={() => window.open(`/admin/users/${user._id}`, '_blank')}
                                            title="View Details"
                                        >
                                            <FaEye />
                                        </button>
                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDeleteClick(user)}
                                            title="Delete User"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div> */}
                            </div>
                        ))
                    )}
                </div>
            ) : (
                /* ============ TABLE VIEW (ALTERNATIVE) ============ */
                ''
            )}

            {/* ============ PERMISSIONS MODAL ============ */}
            {showPermissionsModal && selectedUser && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h3>
                                <FaKey />
                                Edit Permissions - {selectedUser.name}
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowPermissionsModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.userInfoBar}>
                                <div className={styles.userAvatarLarge}>
                                    {getInitials(selectedUser.name)}
                                </div>
                                <div>
                                    <h4>{selectedUser.name}</h4>
                                    <p>{selectedUser.email}</p>
                                    <span className={styles.roleTag}>
                                        {selectedUser.role?.name}
                                    </span>
                                </div>
                            </div>

                            <div className={styles.permissionsEditor}>
                                {Object.keys(groupedPermissions).map(module => (
                                    <div key={module} className={styles.permissionModule}>
                                        <h4>{module.toUpperCase()}</h4>
                                        <div className={styles.permissionGrid}>
                                            {groupedPermissions[module].map(perm => (
                                                <div key={perm._id} className={styles.permissionRow}>
                                                    <span className={styles.permName}>{perm.name}</span>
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
                            <button className={styles.cancelBtn} onClick={() => setShowPermissionsModal(false)}>
                                Cancel
                            </button>
                            <button className={styles.saveBtn} onClick={handleSavePermissions} disabled={isAssigning}>
                                {isAssigning ? 'Saving...' : 'Save Permissions'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============ DELETE CONFIRMATION MODAL ============ */}
            {showDeleteModal && userToDelete && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal} style={{ maxWidth: '450px' }}>
                        <div className={styles.modalHeader}>
                            <h3 style={{ color: '#ef4444' }}>
                                <FaTrash />
                                Delete User
                            </h3>
                            <button className={styles.closeBtn} onClick={() => setShowDeleteModal(false)}>
                                ×
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.deleteWarning}>
                                <FaTimesCircle size={48} color="#ef4444" />
                                <h4>Are you sure?</h4>
                                <p>
                                    You are about to delete <strong>{userToDelete.name}</strong>.
                                    This action cannot be undone.
                                </p>
                                <div className={styles.userDetails}>
                                    <p>Email: {userToDelete.email}</p>
                                    <p>Role: {userToDelete.role?.name}</p>
                                </div>
                            </div>
                        </div>

                        <div className={styles.modalFooter}>
                            <button className={styles.cancelBtn} onClick={() => setShowDeleteModal(false)}>
                                Cancel
                            </button>
                            <button className={styles.deleteConfirmBtn} onClick={handleConfirmDelete}>
                                Yes, Delete User
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddListing;