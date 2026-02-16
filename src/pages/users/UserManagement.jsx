import React, { useState, useEffect } from 'react';
import {
    FaUsers,
    FaUserPlus,
    FaSearch,
    FaFilter,
    FaTimes,
    FaEdit,
    FaTrash,
    FaEye,
    FaToggleOn,
    FaToggleOff,
    FaUserCheck,
    FaUserClock,
    FaUserTimes,
    FaUserGraduate,
    FaUserTie,
    FaUserCog,
    FaChartBar,
    FaDownload,
    FaUpload,
    FaSync,
    FaChevronDown,
    FaChevronUp,
    FaSortAmountDown,
    FaSortAmountUp,
    FaTh,
    FaList,
    FaExclamationTriangle,
    FaCheckCircle,
    FaTimesCircle,
    FaEnvelope,
    FaPhoneAlt ,
    FaCalendarAlt,
    FaShieldAlt,
    FaKey,
    FaBan,
    FaCheck,
    FaPlus,
    FaFileExport,
    FaFileImport
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount, MdVerified, MdPending } from 'react-icons/md';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { BsGridFill, BsListUl } from 'react-icons/bs';
import { TbRefresh } from 'react-icons/tb';
import { toast } from 'react-hot-toast';
import styles from '../../style/UserManagement.module.css';

import {
    useGetAllUsersQuery,
    useGetUserByIdQuery,
    useUpdateUserMutation,
    useDeleteUserMutation,
    usePermanentDeleteUserMutation,
    useToggleUserStatusMutation,
    useGetUserStatsQuery,
    useSearchUsersQuery,
    useGetAllStudentsQuery,
    useGetAllAdminsManagersQuery,
    useGetUserPermissionsQuery,
    useAssignUserPermissionsMutation
} from '../../Redux/api';
import UserDeleteModal from './UserDeleteModal';
import UserPermissions from './UserPermissions';
import UserForm from './UserForm';
import UserDetails from './UserDetails';

const UserManagement = () => {
    // ============ STATE MANAGEMENT ============
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUserModal, setShowUserModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showPermanentDeleteModal, setShowPermanentDeleteModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showPermissionsModal, setShowPermissionsModal] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);

    // ============ FILTERS & PAGINATION ============
    const [filters, setFilters] = useState({
        page: 1,
        limit: 10,
        search: '',
        role: '',
        status: '',
        sort: '-createdAt'
    });

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // ============ SELECTED USERS FOR BULK ACTIONS ============
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [bulkAction, setBulkAction] = useState('');
    const [selectAll, setSelectAll] = useState(false);

    // ============ API HOOKS ============
    const {
        data: usersData,
        isLoading,
        isError,
        error,
        refetch
    } = useGetAllStudentsQuery(filters);

    const { data: statsData } = useGetAllStudentsQuery();
    const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
    const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();
    const [permanentDeleteUser, { isLoading: isPermanentDeleting }] = usePermanentDeleteUserMutation();
    const [toggleUserStatus, { isLoading: isToggling }] = useToggleUserStatusMutation();

    // ============ DEBOUNCE SEARCH ============
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    // ============ DATA PROCESSING ============
    const users = usersData?.data?.users || [];
    const pagination = {
        total: usersData?.total || 0,
        page: usersData?.page || 1,
        pages: usersData?.pages || 0
    };
    const stats = statsData?.data || {};

    // ============ ROLE ICON MAPPING ============
    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'superadmin': return <FaShieldAlt />;
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            case 'instructor': return <FaUserGraduate />;
            case 'user': return <FaUsers />;
            default: return <FaUserCog />;
        }
    };

    // ============ ROLE COLOR MAPPING ============
    const getRoleColor = (role) => {
        switch (role?.key) {
            case 'superadmin': return '#ef4444';
            case 'admin': return '#10b981';
            case 'manager': return '#f59e0b';
            case 'instructor': return '#8b5cf6';
            case 'user': return '#3b82f6';
            default: return '#64748b';
        }
    };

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

    // ============ GET ROLE BADGE CLASS ============
    const getRoleBadgeClass = (role) => {
        switch (role?.key) {
            case 'superadmin': return styles.superadminBadge;
            case 'admin': return styles.adminBadge;
            case 'manager': return styles.managerBadge;
            case 'instructor': return styles.instructorBadge;
            case 'user': return styles.userBadge;
            default: return styles.defaultBadge;
        }
    };

    // ============ GET INITIALS ============
    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    // ============ FORMAT DATE ============
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // ============ FORMAT PHONE ============
    const formatPhone = (phone) => {
        if (!phone) return 'N/A';
        return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    };

    // ============ HANDLE PAGE CHANGE ============
    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    // ============ HANDLE FILTER CHANGE ============
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
    };

    // ============ HANDLE SORT CHANGE ============
    const handleSortChange = (field) => {
        setFilters(prev => ({
            ...prev,
            sort: prev.sort === field ? `-${field}` : field,
            page: 1
        }));
    };

    // ============ CLEAR ALL FILTERS ============
    const clearFilters = () => {
        setFilters({
            page: 1,
            limit: 10,
            search: '',
            role: '',
            status: '',
            sort: '-createdAt'
        });
        setSearchTerm('');
    };

    // ============ HANDLE UPDATE USER ============
    const handleUpdateUser = async (id, userData) => {
        try {
            await updateUser({ id, ...userData }).unwrap();
            toast.success('User updated successfully!');
            setShowEditModal(false);
            setSelectedUser(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update user');
        }
    };

    // ============ HANDLE DELETE USER ============
    const handleDeleteUser = async (id) => {
        try {
            await deleteUser(id).unwrap();
            toast.success('User deactivated successfully!');
            setShowDeleteModal(false);
            setSelectedUser(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete user');
        }
    };

    // ============ HANDLE PERMANENT DELETE ============
    const handlePermanentDelete = async (id) => {
        try {
            await permanentDeleteUser(id).unwrap();
            toast.success('User permanently deleted!');
            setShowPermanentDeleteModal(false);
            setSelectedUser(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to permanently delete user');
        }
    };

    // ============ HANDLE TOGGLE STATUS ============
    const handleToggleStatus = async (id, currentStatus) => {
        try {
            await toggleUserStatus(id).unwrap();
            toast.success(`User ${currentStatus ? 'deactivated' : 'activated'} successfully!`);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to toggle user status');
        }
    };

    // ============ TOGGLE USER SELECTION ============
    const toggleUserSelection = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    // ============ SELECT ALL USERS ============
    useEffect(() => {
        if (selectAll) {
            setSelectedUsers(users.map(u => u._id));
        } else {
            setSelectedUsers([]);
        }
    }, [selectAll, users]);

    // ============ HANDLE BULK ACTION ============
    const handleBulkAction = async () => {
        if (selectedUsers.length === 0) {
            toast.error('Please select at least one user');
            return;
        }

        try {
            if (bulkAction === 'activate') {
                await Promise.all(selectedUsers.map(id => toggleUserStatus(id)));
                toast.success(`${selectedUsers.length} users activated`);
            } else if (bulkAction === 'deactivate') {
                await Promise.all(selectedUsers.map(id => toggleUserStatus(id)));
                toast.success(`${selectedUsers.length} users deactivated`);
            } else if (bulkAction === 'delete') {
                if (window.confirm(`Delete ${selectedUsers.length} users?`)) {
                    await Promise.all(selectedUsers.map(id => deleteUser(id)));
                    toast.success(`${selectedUsers.length} users deleted`);
                }
            }
            setSelectedUsers([]);
            setBulkAction('');
            refetch();
        } catch (error) {
            toast.error('Bulk action failed');
        }
    };

    // ============ EXPORT USERS ============
    const exportUsers = (format = 'csv') => {
        const headers = ['Name', 'Email', 'Role', 'Status', 'Phone', 'Joined'];
        const rows = users?.filter((e) => e?.role).map(u => [
            u.name,
            u.email,
            u.role?.name || u.role?.key,
            u.isActive ? 'Active' : 'Inactive',
            u.phone || 'N/A',
            formatDate(u.createdAt)
        ]);

        if (format === 'csv') {
            const csv = [headers, ...rows]
                .map(row => row.join(','))
                .join('\n');

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            toast.success('Users exported successfully!');
        }
    };

    // ============ RENDER STATS CARDS ============
    const renderStatsCards = () => (

        < div className={styles.statsGrid} >
            {console.log(usersData)}
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <FaUsers />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Total Users</span>
                    <span className={styles.statValue}>{usersData?.total}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                    <FaUserCheck />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Active Users</span>
                    <span className={styles.statValue}>{stats.activeUsers || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                    <FaUserClock />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>New This Month</span>
                    <span className={styles.statValue}>{stats.newThisMonth || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}>
                    <FaUserTimes />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Inactive Users</span>
                    <span className={styles.statValue}>{stats.inactiveUsers || 0}</span>
                </div>
            </div>
        </div >
    );

    // ============ RENDER FILTERS ============
    const renderFilters = () => (
        <div className={styles.filterBar}>
            <div className={styles.searchSection}>
                <div className={styles.searchBox}>
                    <FaSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search users by name, email, phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.searchInput}
                    />
                    {searchTerm && (
                        <button
                            className={styles.clearSearch}
                            onClick={() => setSearchTerm('')}
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>
            </div>

            <div className={styles.actionsSection}>
                <button
                    className={`${styles.filterBtn} ${showFilters ? styles.active : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <FaFilter /> Filters
                    {(filters.role || filters.status) && (
                        <span className={styles.filterBadge}>•</span>
                    )}
                </button>

                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.viewBtn} ${viewMode === 'table' ? styles.active : ''}`}
                        onClick={() => setViewMode('table')}
                    >
                        <BsListUl />
                    </button>
                    <button
                        className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.active : ''}`}
                        onClick={() => setViewMode('grid')}
                    >
                        <BsGridFill />
                    </button>
                </div>

                {/* <button className={styles.refreshBtn} onClick={refetch}>
                    <TbRefresh />
                </button> */}

                <button className={styles.exportBtn} onClick={() => exportUsers('csv')}>
                    <FaDownload /> Export
                </button>
            </div>

            {showFilters && (
                <div className={styles.advancedFilters}>
                    <div className={styles.filterRow}>
                        <div className={styles.filterGroup}>
                            <label>Role</label>
                            <select name="role" value={filters.role} onChange={handleFilterChange}>
                                <option value="">All Roles</option>
                                <option value="superadmin">Super Admin</option>
                                <option value="admin">Admin</option>
                                <option value="manager">Manager</option>
                                <option value="instructor">Instructor</option>
                                <option value="user">User</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Status</label>
                            <select name="status" value={filters.status} onChange={handleFilterChange}>
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Per Page</label>
                            <select name="limit" value={filters.limit} onChange={handleFilterChange}>
                                <option value="10">10 per page</option>
                                <option value="20">20 per page</option>
                                <option value="50">50 per page</option>
                                <option value="100">100 per page</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Sort By</label>
                            <select name="sort" value={filters.sort} onChange={handleFilterChange}>
                                <option value="-createdAt">Newest First</option>
                                <option value="createdAt">Oldest First</option>
                                <option value="name">Name A-Z</option>
                                <option value="-name">Name Z-A</option>
                                <option value="email">Email A-Z</option>
                                <option value="-email">Email Z-A</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.filterActions}>
                        <button className={styles.clearFiltersBtn} onClick={clearFilters}>
                            Clear All Filters
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    // ============ RENDER BULK ACTIONS ============
    const renderBulkActions = () => (
        <div className={styles.bulkActions}>
            <div className={styles.bulkSelection}>
                <label className={styles.checkbox}>
                    <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={(e) => setSelectAll(e.target.checked)}
                    />
                    <span>Select All ({selectedUsers.length} selected)</span>
                </label>
            </div>

            {selectedUsers.length > 0 && (
                <div className={styles.bulkControls}>
                    <select
                        value={bulkAction}
                        onChange={(e) => setBulkAction(e.target.value)}
                    >
                        <option value="">Bulk Actions</option>
                        <option value="activate">Activate</option>
                        <option value="deactivate">Deactivate</option>
                        <option value="delete">Delete</option>
                    </select>
                    <button
                        className={styles.applyBulkBtn}
                        onClick={handleBulkAction}
                        disabled={!bulkAction}
                    >
                        Apply
                    </button>
                </div>
            )}
        </div>
    );

    // ============ RENDER TABLE VIEW ============
    const renderTableView = () => (
        <div className={styles.tableContainer}>
            <table className={styles.usersTable}>
                <thead>
                    <tr>
                        {/* <th style={{ width: '40px' }}>
                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={selectAll}
                                    onChange={(e) => setSelectAll(e.target.checked)}
                                />
                            </label>
                        </th> */}
                        <th onClick={() => handleSortChange('name')}>
                            User
                            {filters.sort === 'name' && <FaSortAmountDown />}
                            {filters.sort === '-name' && <FaSortAmountUp />}
                        </th>
                        <th onClick={() => handleSortChange('email')}>
                            Email
                            {filters.sort === 'email' && <FaSortAmountDown />}
                            {filters.sort === '-email' && <FaSortAmountUp />}
                        </th>
                        <th>Role</th>
                        <th>Contact</th>
                        <th onClick={() => handleSortChange('createdAt')}>
                            Joined
                            {filters.sort === 'createdAt' && <FaSortAmountDown />}
                            {filters.sort === '-createdAt' && <FaSortAmountUp />}
                        </th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user._id} className={!user.isActive ? styles.inactiveRow : ''}>
                            {/* <td>
                                <label className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.includes(user._id)}
                                        onChange={() => toggleUserSelection(user._id)}
                                    />
                                </label>
                            </td> */}
                            <td>
                                <div className={styles.userInfo}>
                                    {/* <div
                                        className={styles.userAvatar}
                                        style={{ background: getRoleGradient(user.role) }}
                                    >
                                        {getInitials(user.name)}
                                    </div> */}
                                    <div>
                                        <strong>{user.name}</strong>
                                        {user.role?.key === 'superadmin' && (
                                            <span className={styles.superadminTag}>Super Admin</span>
                                        )}
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div className={styles.userEmail}>
                                    <FaEnvelope />
                                    <span>{user.email}</span>
                                    {user.isEmailVerified && (
                                        <MdVerified className={styles.verifiedIcon} />
                                    )}
                                </div>
                            </td>
                            <td>
                                <span className={`${styles.roleBadge} ${getRoleBadgeClass(user.role)}`}>
                                    {getRoleIcon(user.role)}
                                    {user.role?.name || user.role?.key}
                                </span>
                            </td>
                            <td>
                                <div className={styles.userPhone}>
                                    <FaPhoneAlt />
                                    <span>{formatPhone(user.phone)}</span>
                                </div>
                            </td>
                            <td>
                                <div className={styles.userDate}>
                                    <FaCalendarAlt />
                                    <span>{formatDate(user.createdAt)}</span>
                                </div>
                            </td>
                            <td>
                                <span
                                    className={styles.statusBadge}
                                    style={{
                                        backgroundColor: user.isActive ? '#e0f2e1' : '#fee2e2',
                                        color: user.isActive ? '#10b981' : '#ef4444'
                                    }}
                                >
                                    {user.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </td>
                            <td>
                                <div className={styles.actionButtons}>
                                    <button
                                        className={styles.viewBtn}
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowDetailsModal(true);
                                        }}
                                        title="View Details"
                                    >
                                        <FaEye />
                                    </button>
                                    <button
                                        className={styles.editBtn}
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowEditModal(true);
                                        }}
                                        title="Edit User"
                                    >
                                        <FaEdit />
                                    </button>
                                    <button
                                        className={styles.statusBtn}
                                        onClick={() => handleToggleStatus(user._id, user.isActive)}
                                        title={user.isActive ? 'Deactivate' : 'Activate'}
                                    >
                                        {user.isActive ? <FaBan /> : <FaCheck />}
                                    </button>
                                    <button
                                        className={styles.deleteBtn}
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowDeleteModal(true);
                                        }}
                                        title="Delete User"
                                    >
                                        <FaTrash />
                                    </button>
                                    {/* <div className={styles.tableMenu}>
                                        <button
                                            className={styles.menuBtn}
                                            onClick={() => setActiveDropdown(activeDropdown === user._id ? null : user._id)}
                                        >
                                            <HiOutlineDotsVertical />
                                        </button>
                                        {activeDropdown === user._id && (
                                            <div className={styles.dropdownMenu}>
                                                <button onClick={() => {
                                                    setSelectedUser(user);
                                                    setShowPermissionsModal(true);
                                                    setActiveDropdown(null);
                                                }}>
                                                    <FaKey /> Manage Permissions
                                                </button>
                                                <button
                                                    className={styles.deleteOption}
                                                    onClick={() => {
                                                        setSelectedUser(user);
                                                        setShowPermanentDeleteModal(true);
                                                        setActiveDropdown(null);
                                                    }}
                                                >
                                                    <FaTrash /> Permanent Delete
                                                </button>
                                            </div>
                                        )}
                                    </div> */}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    // ============ RENDER GRID VIEW ============
    const renderGridView = () => (
        <div className={styles.userGrid}>
            {users.map(user => (
                <div
                    key={user._id}
                    className={`${styles.userCard} ${!user.isActive ? styles.inactiveCard : ''}`}
                >
                    <div className={styles.cardHeader}>
                        <div
                            className={styles.cardAvatar}
                            style={{ background: getRoleGradient(user.role) }}
                        >
                            {getInitials(user.name)}
                        </div>
                        <div className={styles.cardTitle}>
                            <h3>{user.name}</h3>
                            <span className={`${styles.roleTag} ${getRoleBadgeClass(user.role)}`}>
                                {getRoleIcon(user.role)}
                                {user.role?.name || user.role?.key}
                            </span>
                        </div>
                        <span
                            className={styles.cardStatus}
                            style={{
                                backgroundColor: user.isActive ? '#e0f2e1' : '#fee2e2',
                                color: user.isActive ? '#10b981' : '#ef4444'
                            }}
                        >
                            {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>

                    <div className={styles.cardBody}>
                        <div className={styles.cardInfo}>
                            <div className={styles.cardInfoItem}>
                                <FaEnvelope />
                                <span>{user.email}</span>
                            </div>
                            <div className={styles.cardInfoItem}>
                                <FaPhoneAlt />
                                <span>{formatPhone(user.phone)}</span>
                            </div>
                            <div className={styles.cardInfoItem}>
                                <FaCalendarAlt />
                                <span>Joined {formatDate(user.createdAt)}</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.cardFooter}>
                        <button
                            className={styles.cardActionBtn}
                            onClick={() => {
                                setSelectedUser(user);
                                setShowDetailsModal(true);
                            }}
                        >
                            <FaEye /> View
                        </button>
                        <button
                            className={styles.cardActionBtn}
                            onClick={() => {
                                setSelectedUser(user);
                                setShowEditModal(true);
                            }}
                        >
                            <FaEdit /> Edit
                        </button>
                        <button
                            className={styles.cardActionBtn}
                            onClick={() => handleToggleStatus(user._id, user.isActive)}
                        >
                            {user.isActive ? <FaBan /> : <FaCheck />}
                            {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );

    // ============ RENDER PAGINATION ============
    const renderPagination = () => (
        <div className={styles.pagination}>
            <div className={styles.paginationInfo}>
                Showing {((pagination.page - 1) * filters.limit) + 1} to{' '}
                {Math.min(pagination.page * filters.limit, pagination.total)} of {pagination.total} users
            </div>
            <div className={styles.paginationControls}>
                <button
                    className={styles.pageBtn}
                    disabled={pagination.page === 1}
                    onClick={() => handlePageChange(pagination.page - 1)}
                >
                    Previous
                </button>
                {[...Array(Math.min(5, pagination.pages))].map((_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                        pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                        pageNum = pagination.pages - 4 + i;
                    } else {
                        pageNum = pagination.page - 2 + i;
                    }

                    return (
                        <button
                            key={pageNum}
                            className={`${styles.pageBtn} ${pagination.page === pageNum ? styles.activePage : ''}`}
                            onClick={() => handlePageChange(pageNum)}
                        >
                            {pageNum}
                        </button>
                    );
                })}
                <button
                    className={styles.pageBtn}
                    disabled={pagination.page === pagination.pages}
                    onClick={() => handlePageChange(pagination.page + 1)}
                >
                    Next
                </button>
            </div>
            <div className={styles.perPage}>
                <select
                    value={filters.limit}
                    onChange={(e) => setFilters(prev => ({ ...prev, limit: e.target.value, page: 1 }))}
                >
                    <option value="10">10 per page</option>
                    <option value="20">20 per page</option>
                    <option value="50">50 per page</option>
                    <option value="100">100 per page</option>
                </select>
            </div>
        </div>
    );

    // ============ RENDER EMPTY STATE ============
    const renderEmptyState = () => (
        <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
                <FaUsers />
            </div>
            <h3>No users found</h3>
            <p>Try adjusting your search or filter criteria</p>
            <button className={styles.clearFiltersBtn} onClick={clearFilters}>
                Clear All Filters
            </button>
        </div>
    );

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaUsers />
                    </div>
                    <div>
                        <h1>User Management</h1>
                        <p>View and manage all system users</p>
                    </div>
                </div>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <h3>Loading Users...</h3>
                    <p>Please wait while we fetch the user data</p>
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
                        <FaUsers />
                    </div>
                    <div>
                        <h1>User Management</h1>
                        <p>View and manage all system users</p>
                    </div>
                </div>
                <div className={styles.errorContainer}>
                    <FaExclamationTriangle size={64} color="#ef4444" />
                    <h3>Failed to Load Users</h3>
                    <p>{error?.data?.message || 'Something went wrong'}</p>
                    {/* <button onClick={refetch} className={styles.retryBtn}>
                        <TbRefresh /> Try Again
                    </button> */}
                </div>
            </div>
        );
    }

    // ============ MAIN RENDER ============
    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerIcon}>
                        <FaUsers />
                    </div>
                    <div>
                        <h1>User Management</h1>
                        <p>View and manage all system users</p>
                    </div>
                </div>
                {/* <div className={styles.headerActions}>
                    <button  className={styles.createBtn}>
                        <FaUserPlus /> Add New User
                    </button>
                </div> */}
            </div>

            {/* Stats Cards */}
            {renderStatsCards()}

            {/* Filters */}
            {renderFilters()}

            {/* Bulk Actions */}
            {/* {renderBulkActions()} */}

            {/* Users List */}
            {users.length === 0 ? (
                renderEmptyState()
            ) : (
                <>
                    {viewMode === 'table' ? renderTableView() : renderGridView()}
                    {renderPagination()}
                </>
            )}

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <UserForm
                    mode="edit"
                    user={selectedUser}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedUser(null);
                    }}
                    onSubmit={(data) => handleUpdateUser(selectedUser._id, data)}
                    isLoading={isUpdating}
                />
            )}

            {/* User Details Modal */}
            {showDetailsModal && selectedUser && (
                <UserDetails
                    user={selectedUser}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedUser(null);
                    }}
                    onEdit={() => {
                        setShowDetailsModal(false);
                        setShowEditModal(true);
                    }}
                    onToggleStatus={() => {
                        handleToggleStatus(selectedUser._id, selectedUser.isActive);
                        setShowDetailsModal(false);
                    }}
                    onDelete={() => {
                        setShowDetailsModal(false);
                        setShowDeleteModal(true);
                    }}
                />
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedUser && (
                <UserDeleteModal

                    user={selectedUser}
                    type="soft"
                    onClose={() => {
                        setShowDeleteModal(false);
                        setSelectedUser(null);
                    }}
                    onConfirm={() => handleDeleteUser(selectedUser._id)}
                    isLoading={isDeleting}
                />
            )}

            {/* Permanent Delete Confirmation Modal */}
            {showPermanentDeleteModal && selectedUser && (
                <UserDeleteModal
                    user={selectedUser}
                    type="permanent"
                    onClose={() => {
                        setShowPermanentDeleteModal(false);
                        setSelectedUser(null);
                    }}
                    onConfirm={() => handlePermanentDelete(selectedUser._id)}
                    isLoading={isPermanentDeleting}
                />
            )}

            {/* User Permissions Modal */}
            {showPermissionsModal && selectedUser && (
                <UserPermissions

                    user={selectedUser}
                    onClose={() => {
                        setShowPermissionsModal(false);
                        setSelectedUser(null);
                    }}
                />
            )}
        </div>
    );
};

export default UserManagement;