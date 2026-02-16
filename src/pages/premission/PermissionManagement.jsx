import React, { useState, useEffect } from 'react';
import {
    // Icons for Permissions
    FaShieldAlt,
    FaPlus,
    FaEdit,
    FaTrash,
    FaEye,
    FaSearch,
    FaFilter,
    FaTimes,
    FaCheck,
    FaLock,
    FaUnlock,
    FaKey,
    FaCog,
    FaBook,
    FaQuestionCircle,
    FaCreditCard,
    FaUsers,
    FaChartBar,
    FaUserTag,
    FaUserCog,
    FaSave,
    FaBan,
    FaClock,
    FaChevronDown,
    FaChevronUp,
    FaExclamationTriangle,
    FaInfoCircle,
    FaDownload,
    FaUpload,
    FaSync,
    FaPlusCircle
} from 'react-icons/fa';

import {
    MdAdminPanelSettings,
    MdSecurity,
    MdDashboard,
    MdAssignment,
    MdQuiz,
    MdEmail,
    MdPhone,
    MdVerified,
    MdPending,
    MdSettings,
    MdOutlinePermIdentity
} from 'react-icons/md';

import { GiTeacher, GiBookshelf, GiArchiveRegister } from "react-icons/gi";
import { IoMdMore, IoMdCopy } from "react-icons/io";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { BsGridFill, BsListUl } from "react-icons/bs";
import { RiDeleteBin6Line, RiEditLine, RiAddLine, RiEyeLine } from "react-icons/ri";
import { TbRefresh, TbSearch } from "react-icons/tb";
import { VscDebugRestart } from "react-icons/vsc";

import styles from '../../style/PermissionManagement.module.css';
import toast from 'react-hot-toast';

import {
    useCreatePermissionMutation,
    useGetAllPermissionsQuery,
    useUpdatePermissionMutation,
    useDeletePermissionMutation,
} from '../../Redux/api';

const PermissionManagement = () => {
    // ============ STATE MANAGEMENT ============
    const [selectedModule, setSelectedModule] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedPermission, setSelectedPermission] = useState(null);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [expandedModules, setExpandedModules] = useState([]);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [filterActive, setFilterActive] = useState('all'); // 'all', 'active', 'inactive'

    // ============ FORM STATE ============
    const [formData, setFormData] = useState({
        name: '',
        key: '',
        module: 'courses',
        description: '',
        isActive: true
    });

    const [editFormData, setEditFormData] = useState({
        name: '',
        key: '',
        module: '',
        description: '',
        isActive: true
    });

    // ============ API HOOKS ============
    const {
        data: permissionsData,
        isLoading,
        isError,
        refetch
    } = useGetAllPermissionsQuery();

    const [createPermission, { isLoading: isCreating }] = useCreatePermissionMutation();
    const [updatePermission, { isLoading: isUpdating }] = useUpdatePermissionMutation();
    const [deletePermission, { isLoading: isDeleting }] = useDeletePermissionMutation();

    // ============ DATA PROCESSING ============
    const permissions = permissionsData?.permissions || [];

    // Module configuration with icons and colors
    const moduleConfig = {
        courses: {
            icon: <GiBookshelf />,
            color: '#4361ee',
            lightColor: '#e7edff',
            gradient: 'linear-gradient(135deg, #4361ee 0%, #4895ef 100%)',
            label: 'Course Management',
            description: 'Permissions related to course operations'
        },
        quizzes: {
            icon: <MdQuiz />,
            color: '#f59e0b',
            lightColor: '#fff4e5',
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            label: 'Quiz Management',
            description: 'Permissions for creating and managing quizzes'
        },
        plans: {
            icon: <FaCreditCard />,
            color: '#10b981',
            lightColor: '#e4f5e9',
            gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            label: 'Plan Management',
            description: 'Permissions for subscription plans'
        },
        users: {
            icon: <FaUsers />,
            color: '#8b5cf6',
            lightColor: '#f0e7ff',
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
            label: 'User Management',
            description: 'Permissions for user operations'
        },
        roles: {
            icon: <FaUserTag />,
            color: '#ec4899',
            lightColor: '#fce7f3',
            gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
            label: 'Role Management',
            description: 'Permissions for role management'
        },
        permissions: {
            icon: <FaKey />,
            color: '#64748b',
            lightColor: '#f1f5f9',
            gradient: 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)',
            label: 'Permission Management',
            description: 'Permissions for managing permissions'
        },
        reports: {
            icon: <FaChartBar />,
            color: '#14b8a6',
            lightColor: '#e0f2f1',
            gradient: 'linear-gradient(135deg, #14b8a6 0%, #2dd4bf 100%)',
            label: 'Reports & Analytics',
            description: 'Permissions for reports'
        },
        settings: {
            icon: <FaCog />,
            color: '#6b7280',
            lightColor: '#f3f4f6',
            gradient: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
            label: 'System Settings',
            description: 'Permissions for system configuration'
        }
    };

    // Group permissions by module
    const groupedPermissions = permissions.reduce((acc, perm) => {
        if (!acc[perm.module]) {
            acc[perm.module] = [];
        }
        acc[perm.module].push(perm);
        return acc;
    }, {});

    // Get unique modules
    const modules = Object.keys(groupedPermissions).sort();

    // Filter permissions based on selected module and search
    const getFilteredPermissions = () => {
        let filtered = permissions;

        if (selectedModule !== 'all') {
            filtered = filtered.filter(p => p.module === selectedModule);
        }

        if (filterActive !== 'all') {
            filtered = filtered.filter(p =>
                filterActive === 'active' ? p.isActive : !p.isActive
            );
        }

        if (searchTerm) {
            filtered = filtered.filter(p =>
                p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.key?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.module?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered;
    };

    const filteredPermissions = getFilteredPermissions();

    // Calculate statistics
    const stats = {
        total: permissions.length,
        active: permissions.filter(p => p.isActive).length,
        inactive: permissions.filter(p => !p.isActive).length,
        modules: modules.length,
        courses: permissions.filter(p => p.module === 'courses').length,
        quizzes: permissions.filter(p => p.module === 'quizzes').length,
        plans: permissions.filter(p => p.module === 'plans').length,
        users: permissions.filter(p => p.module === 'users').length,
        roles: permissions.filter(p => p.module === 'roles').length,
        permissions: permissions.filter(p => p.module === 'permissions').length,
        reports: permissions.filter(p => p.module === 'reports').length,
        settings: permissions.filter(p => p.module === 'settings').length
    };

    // ============ FORM HANDLERS ============
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleEditInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Generate key from name
    const generateKey = (name) => {
        return name.toLowerCase().replace(/\s+/g, '_');
    };

    // ============ CREATE PERMISSION ============
    const handleCreatePermission = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.key) {
            toast.error('Name and Key are required');
            return;
        }

        try {
            const response = await createPermission({
                name: formData.name,
                key: formData.key || generateKey(formData.name),
                module: formData.module,
                description: formData.description,
                isActive: formData.isActive
            }).unwrap();

            if (response.status === 'success') {
                toast.success('Permission created successfully!');
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    key: '',
                    module: 'courses',
                    description: '',
                    isActive: true
                });
                refetch();
            }
        } catch (error) {
            toast.error(error.data?.message || 'Failed to create permission');
        }
    };

    // ============ UPDATE PERMISSION ============
    const handleEditClick = (permission) => {
        setSelectedPermission(permission);
        setEditFormData({
            name: permission.name,
            key: permission.key,
            module: permission.module,
            description: permission.description || '',
            isActive: permission.isActive
        });
        setShowEditModal(true);
        setActiveDropdown(null);
    };

    const handleUpdatePermission = async (e) => {
        e.preventDefault();

        try {
            const response = await updatePermission({
                id: selectedPermission._id,
                ...editFormData
            }).unwrap();

            if (response.status === 'success') {
                toast.success('Permission updated successfully!');
                setShowEditModal(false);
                setSelectedPermission(null);
                refetch();
            }
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update permission');
        }
    };

    // ============ DELETE PERMISSION ============
    const handleDeleteClick = (permission) => {
        setSelectedPermission(permission);
        setShowDeleteModal(true);
        setActiveDropdown(null);
    };

    const handleDeletePermission = async () => {
        try {
            const response = await deletePermission(selectedPermission._id).unwrap();

            if (response.status === 'success' || response.statusCode === 204) {
                toast.success('Permission deleted successfully!');
                setShowDeleteModal(false);
                setSelectedPermission(null);
                refetch();
            }
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete permission');
        }
    };

    // ============ TOGGLE PERMISSION STATUS ============
    const handleToggleStatus = async (permission) => {
        try {
            await updatePermission({
                id: permission._id,
                isActive: !permission.isActive
            }).unwrap();

            toast.success(`Permission ${!permission.isActive ? 'activated' : 'deactivated'} successfully!`);
            refetch();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    // ============ VIEW PERMISSION ============
    const handleViewClick = (permission) => {
        setSelectedPermission(permission);
        setShowViewModal(true);
        setActiveDropdown(null);
    };

    // ============ COPY PERMISSION KEY ============
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    // ============ TOGGLE MODULE EXPAND ============
    const toggleModule = (module) => {
        setExpandedModules(prev =>
            prev.includes(module)
                ? prev.filter(m => m !== module)
                : [...prev, module]
        );
    };

    // ============ EXPAND ALL MODULES ============
    const expandAllModules = () => {
        setExpandedModules(modules);
    };

    // ============ COLLAPSE ALL MODULES ============
    const collapseAllModules = () => {
        setExpandedModules([]);
    };

    // ============ GET MODULE STATS ============
    const getModuleStats = (module) => {
        const modulePerms = groupedPermissions[module] || [];
        return {
            total: modulePerms.length,
            active: modulePerms.filter(p => p.isActive).length,
            inactive: modulePerms.filter(p => !p.isActive).length
        };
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

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <h3>Loading Permissions...</h3>
                    <p>Please wait while we fetch the permission data</p>
                </div>
            </div>
        );
    }

    // ============ ERROR STATE ============
    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.errorContainer}>
                    <FaExclamationTriangle size={64} color="#ef4444" />
                    <h3>Failed to Load Permissions</h3>
                    <p>There was an error loading the permission data. Please try again.</p>
                    <button onClick={refetch} className={styles.retryBtn}>
                        <VscDebugRestart /> Retry
                    </button>
                </div>
            </div>
        );
    }

    // ============ MAIN RENDER ============
    return (
        <div className={styles.container}>
            {/* ============ HEADER SECTION ============ */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerIcon}>
                        <FaKey />
                    </div>
                    <div>
                        <h1>Permission Management</h1>
                        <p>Create, view, edit and manage system permissions</p>
                    </div>
                </div>
                <div className={styles.headerActions}>
                    <button
                        className={styles.viewToggleBtn}
                        onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                    >
                        {viewMode === 'grid' ? <BsListUl /> : <BsGridFill />}
                        {viewMode === 'grid' ? 'List View' : 'Grid View'}
                    </button>
                    {/* <button className={styles.refreshBtn} onClick={refetch}>
                        <TbRefresh /> Refresh
                    </button> */}
                    <button
                        className={styles.createBtn}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <FaPlus /> New Permission
                    </button>
                </div>
            </div>

            {/* ============ STATS CARDS ============ */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <FaKey />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statLabel}>Total Permissions</span>
                        <span className={styles.statValue}>{stats.total}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                        <FaCheck />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statLabel}>Active</span>
                        <span className={styles.statValue}>{stats.active}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                        <FaClock />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statLabel}>Inactive</span>
                        <span className={styles.statValue}>{stats.inactive}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)' }}>
                        <FaShieldAlt />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statLabel}>Modules</span>
                        <span className={styles.statValue}>{stats.modules}</span>
                    </div>
                </div>
            </div>

            {/* ============ FILTER BAR ============ */}
            <div className={styles.filterBar}>
                <div className={styles.searchSection}>
                    <div className={styles.searchBox}>
                        <TbSearch className={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Search permissions by name, key, description..."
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

                <div className={styles.filterSection}>
                    <div className={styles.moduleFilter}>
                        <FaFilter className={styles.filterIcon} />
                        <select
                            value={selectedModule}
                            onChange={(e) => setSelectedModule(e.target.value)}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Modules</option>
                            {modules.map(module => (
                                <option key={module} value={module}>
                                    {moduleConfig[module]?.label || module}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.statusFilter}>
                        <select
                            value={filterActive}
                            onChange={(e) => setFilterActive(e.target.value)}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    {(selectedModule !== 'all' || filterActive !== 'all' || searchTerm) && (
                        <button
                            className={styles.clearFiltersBtn}
                            onClick={() => {
                                setSelectedModule('all');
                                setFilterActive('all');
                                setSearchTerm('');
                            }}
                        >
                            <FaTimes /> Clear Filters
                        </button>
                    )}
                </div>
            </div>

            {/* ============ MODULE NAVIGATION ============ */}
            <div className={styles.moduleNav}>
                <button
                    className={`${styles.moduleNavItem} ${selectedModule === 'all' ? styles.active : ''}`}
                    onClick={() => setSelectedModule('all')}
                >
                    <FaShieldAlt />
                    All
                    <span className={styles.navBadge}>{stats.total}</span>
                </button>
                {modules.map(module => (
                    <button
                        key={module}
                        className={`${styles.moduleNavItem} ${selectedModule === module ? styles.active : ''}`}
                        onClick={() => setSelectedModule(module)}
                        style={{
                            borderColor: selectedModule === module ? moduleConfig[module]?.color : 'transparent',
                            background: selectedModule === module ? moduleConfig[module]?.lightColor : 'transparent'
                        }}
                    >
                        {moduleConfig[module]?.icon}
                        {moduleConfig[module]?.label || module}
                        <span className={styles.navBadge}>{groupedPermissions[module]?.length || 0}</span>
                    </button>
                ))}
            </div>

            {/* ============ RESULTS HEADER ============ */}
            <div className={styles.resultsHeader}>
                <div className={styles.resultsInfo}>
                    <h3>
                        {selectedModule === 'all' ? 'All Permissions' : `${moduleConfig[selectedModule]?.label} Permissions`}
                        <span className={styles.resultsBadge}>{filteredPermissions.length}</span>
                    </h3>
                    <p>Showing {filteredPermissions.length} of {permissions.length} permissions</p>
                </div>
                <div className={styles.resultsActions}>
                    <button className={styles.expandBtn} onClick={expandAllModules}>
                        <FaChevronDown /> Expand All
                    </button>
                    <button className={styles.collapseBtn} onClick={collapseAllModules}>
                        <FaChevronUp /> Collapse All
                    </button>
                </div>
            </div>

            {/* ============ PERMISSIONS DISPLAY ============ */}
            {viewMode === 'grid' ? (
                // ============ GRID VIEW ============
                <div className={styles.modulesContainer}>
                    {selectedModule === 'all' ? (
                        // All Modules View
                        modules.map(module => {
                            const modulePerms = groupedPermissions[module] || [];
                            const filteredModulePerms = modulePerms.filter(p => {
                                if (filterActive !== 'all') {
                                    return filterActive === 'active' ? p.isActive : !p.isActive;
                                }
                                return true;
                            }).filter(p =>
                                searchTerm ? (
                                    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    p.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
                                ) : true
                            );

                            if (filteredModulePerms.length === 0) return null;

                            return (
                                <div key={module} className={styles.moduleCard}>
                                    <div
                                        className={styles.moduleCardHeader}
                                        onClick={() => toggleModule(module)}
                                        style={{ borderLeftColor: moduleConfig[module]?.color }}
                                    >
                                        <div className={styles.moduleCardTitle}>
                                            <div
                                                className={styles.moduleIcon}
                                                style={{
                                                    background: moduleConfig[module]?.gradient,
                                                    color: 'white'
                                                }}
                                            >
                                                {moduleConfig[module]?.icon}
                                            </div>
                                            <div>
                                                <h3>{moduleConfig[module]?.label || module}</h3>
                                                <p>{moduleConfig[module]?.description}</p>
                                            </div>
                                        </div>
                                        <div className={styles.moduleCardStats}>
                                            <div className={styles.moduleStat}>
                                                <span>Total</span>
                                                <strong>{modulePerms.length}</strong>
                                            </div>
                                            <div className={styles.moduleStat}>
                                                <span>Active</span>
                                                <strong style={{ color: '#10b981' }}>
                                                    {modulePerms.filter(p => p.isActive).length}
                                                </strong>
                                            </div>
                                            <div className={styles.moduleStat}>
                                                <span>Inactive</span>
                                                <strong style={{ color: '#ef4444' }}>
                                                    {modulePerms.filter(p => !p.isActive).length}
                                                </strong>
                                            </div>
                                            <button className={styles.moduleToggle}>
                                                {expandedModules.includes(module) ? <FaChevronUp /> : <FaChevronDown />}
                                            </button>
                                        </div>
                                    </div>

                                    {expandedModules.includes(module) && (
                                        <div className={styles.moduleCardBody}>
                                            <div className={styles.permissionsGrid}>
                                                {filteredModulePerms.map(permission => (
                                                    <div
                                                        key={permission._id}
                                                        className={`${styles.permissionCard} ${!permission.isActive ? styles.inactive : ''}`}
                                                    >
                                                        <div className={styles.permissionCardHeader}>
                                                            <div className={styles.permissionIcon}>
                                                                <FaKey />
                                                            </div>
                                                            <div className={styles.permissionInfo}>
                                                                <h4>{permission.name}</h4>
                                                                <code onClick={() => copyToClipboard(permission.key)}>
                                                                    {permission.key}
                                                                    <IoMdCopy />
                                                                </code>
                                                            </div>
                                                            <div className={styles.permissionMenu}>
                                                                <button
                                                                    className={styles.menuBtn}
                                                                    onClick={() => setActiveDropdown(activeDropdown === permission._id ? null : permission._id)}
                                                                >
                                                                    <HiOutlineDotsVertical />
                                                                </button>
                                                                {activeDropdown === permission._id && (
                                                                    <div className={styles.dropdownMenu}>
                                                                        <button onClick={() => handleViewClick(permission)}>
                                                                            <FaEye /> View
                                                                        </button>
                                                                        <button onClick={() => handleEditClick(permission)}>
                                                                            <FaEdit /> Edit
                                                                        </button>
                                                                        <button onClick={() => handleToggleStatus(permission)}>
                                                                            {permission.isActive ? <FaBan /> : <FaCheck />}
                                                                            {permission.isActive ? 'Deactivate' : 'Activate'}
                                                                        </button>
                                                                        <button
                                                                            className={styles.deleteOption}
                                                                            onClick={() => handleDeleteClick(permission)}
                                                                        >
                                                                            <FaTrash /> Delete
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <p className={styles.permissionDescription}>
                                                            {permission.description || 'No description provided'}
                                                        </p>
                                                        <div className={styles.permissionFooter}>
                                                            <span className={styles.permissionModule}>
                                                                {moduleConfig[permission.module]?.icon}
                                                                {moduleConfig[permission.module]?.label || permission.module}
                                                            </span>
                                                            <span
                                                                className={styles.permissionStatus}
                                                                style={{
                                                                    backgroundColor: permission.isActive ? '#e0f2e1' : '#fee2e2',
                                                                    color: permission.isActive ? '#10b981' : '#ef4444'
                                                                }}
                                                            >
                                                                {permission.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        // Single Module View
                        <div className={styles.singleModuleContainer}>
                            <div className={styles.permissionsGrid}>
                                {filteredPermissions.map(permission => (
                                    <div
                                        key={permission._id}
                                        className={`${styles.permissionCard} ${!permission.isActive ? styles.inactive : ''}`}
                                    >
                                        <div className={styles.permissionCardHeader}>
                                            <div className={styles.permissionIcon}>
                                                <FaKey />
                                            </div>
                                            <div className={styles.permissionInfo}>
                                                <h4>{permission.name}</h4>
                                                <code onClick={() => copyToClipboard(permission.key)}>
                                                    {permission.key}
                                                    <IoMdCopy />
                                                </code>
                                            </div>
                                            <div className={styles.permissionMenu}>
                                                <button
                                                    className={styles.menuBtn}
                                                    onClick={() => setActiveDropdown(activeDropdown === permission._id ? null : permission._id)}
                                                >
                                                    <HiOutlineDotsVertical />
                                                </button>
                                                {activeDropdown === permission._id && (
                                                    <div className={styles.dropdownMenu}>
                                                        <button onClick={() => handleViewClick(permission)}>
                                                            <FaEye /> View
                                                        </button>
                                                        <button onClick={() => handleEditClick(permission)}>
                                                            <FaEdit /> Edit
                                                        </button>
                                                        <button onClick={() => handleToggleStatus(permission)}>
                                                            {permission.isActive ? <FaBan /> : <FaCheck />}
                                                            {permission.isActive ? 'Deactivate' : 'Activate'}
                                                        </button>
                                                        <button
                                                            className={styles.deleteOption}
                                                            onClick={() => handleDeleteClick(permission)}
                                                        >
                                                            <FaTrash /> Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <p className={styles.permissionDescription}>
                                            {permission.description || 'No description provided'}
                                        </p>
                                        <div className={styles.permissionFooter}>
                                            <span className={styles.permissionModule}>
                                                {moduleConfig[permission.module]?.icon}
                                                {moduleConfig[permission.module]?.label || permission.module}
                                            </span>
                                            <span
                                                className={styles.permissionStatus}
                                                style={{
                                                    backgroundColor: permission.isActive ? '#e0f2e1' : '#fee2e2',
                                                    color: permission.isActive ? '#10b981' : '#ef4444'
                                                }}
                                            >
                                                {permission.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                // ============ LIST VIEW ============
                <div className={styles.listViewContainer}>
                    <table className={styles.permissionsTable}>
                        <thead>
                            <tr>
                                <th>Permission Name</th>
                                <th>Key</th>
                                <th>Module</th>
                                <th>Description</th>
                                <th>Created</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPermissions.map(permission => (
                                <tr key={permission._id} className={!permission.isActive ? styles.inactiveRow : ''}>
                                    <td>
                                        <div className={styles.tablePermissionName}>
                                            <div className={styles.tableIcon}>
                                                <FaKey />
                                            </div>
                                            <strong>{permission.name}</strong>
                                        </div>
                                    </td>
                                    <td>
                                        <code
                                            className={styles.tableKey}
                                            onClick={() => copyToClipboard(permission.key)}
                                        >
                                            {permission.key}
                                            <IoMdCopy />
                                        </code>
                                    </td>
                                    <td>
                                        <span
                                            className={styles.tableModule}
                                            style={{
                                                background: moduleConfig[permission.module]?.lightColor,
                                                color: moduleConfig[permission.module]?.color
                                            }}
                                        >
                                            {moduleConfig[permission.module]?.icon}
                                            {moduleConfig[permission.module]?.label || permission.module}
                                        </span>
                                    </td>
                                    <td className={styles.tableDescription}>
                                        {permission.description || '-'}
                                    </td>
                                    <td>
                                        <div className={styles.tableDate}>
                                            <FaClock />
                                            {formatDate(permission.createdAt)}
                                        </div>
                                    </td>
                                    <td>
                                        <span
                                            className={styles.tableStatus}
                                            style={{
                                                backgroundColor: permission.isActive ? '#e0f2e1' : '#fee2e2',
                                                color: permission.isActive ? '#10b981' : '#ef4444'
                                            }}
                                        >
                                            {permission.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.tableActions}>
                                            <button
                                                className={styles.tableActionBtn}
                                                onClick={() => handleViewClick(permission)}
                                                title="View"
                                            >
                                                <FaEye />
                                            </button>
                                            <button
                                                className={styles.tableActionBtn}
                                                onClick={() => handleEditClick(permission)}
                                                title="Edit"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                className={styles.tableActionBtn}
                                                onClick={() => handleToggleStatus(permission)}
                                                title={permission.isActive ? 'Deactivate' : 'Activate'}
                                            >
                                                {permission.isActive ? <FaBan /> : <FaCheck />}
                                            </button>
                                            <button
                                                className={styles.tableActionBtn}
                                                onClick={() => handleDeleteClick(permission)}
                                                title="Delete"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ============ CREATE PERMISSION MODAL ============ */}
            {showCreateModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h3>
                                <FaPlusCircle />
                                Create New Permission
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowCreateModal(false)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleCreatePermission}>
                            <div className={styles.modalBody}>
                                <div className={styles.formGroup}>
                                    <label>Permission Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={(e) => {
                                            handleInputChange(e);
                                            if (!formData.key) {
                                                setFormData(prev => ({
                                                    ...prev,
                                                    key: generateKey(e.target.value)
                                                }));
                                            }
                                        }}
                                        placeholder="e.g., Create Course"
                                        required
                                    />
                                    <span className={styles.hint}>
                                        Display name for the permission
                                    </span>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Permission Key *</label>
                                    <div className={styles.keyInputWrapper}>
                                        <input
                                            type="text"
                                            name="key"
                                            value={formData.key}
                                            onChange={handleInputChange}
                                            placeholder="e.g., create_course"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className={styles.generateKeyBtn}
                                            onClick={() => setFormData(prev => ({
                                                ...prev,
                                                key: generateKey(prev.name)
                                            }))}
                                        >
                                            <VscDebugRestart /> Generate
                                        </button>
                                    </div>
                                    <span className={styles.hint}>
                                        Unique identifier (lowercase, underscores)
                                    </span>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Module *</label>
                                    <select
                                        name="module"
                                        value={formData.module}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {modules.map(module => (
                                            <option key={module} value={module}>
                                                {moduleConfig[module]?.label || module}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Describe what this permission allows"
                                        rows="3"
                                    />
                                </div>

                                <div className={styles.formCheckbox}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleInputChange}
                                        />
                                        Active (permission can be assigned)
                                    </label>
                                </div>
                            </div>

                            <div className={styles.modalFooter}>
                                <button
                                    type="button"
                                    className={styles.cancelBtn}
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={styles.submitBtn}
                                    disabled={isCreating}
                                >
                                    {isCreating ? 'Creating...' : 'Create Permission'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ============ EDIT PERMISSION MODAL ============ */}
            {showEditModal && selectedPermission && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h3>
                                <FaEdit />
                                Edit Permission
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowEditModal(false)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleUpdatePermission}>
                            <div className={styles.modalBody}>
                                <div className={styles.formGroup}>
                                    <label>Permission Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={editFormData.name}
                                        onChange={handleEditInputChange}
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Permission Key</label>
                                    <input
                                        type="text"
                                        name="key"
                                        value={editFormData.key}
                                        disabled
                                        className={styles.disabledInput}
                                    />
                                    <span className={styles.hint}>
                                        Key cannot be changed after creation
                                    </span>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Module</label>
                                    <select
                                        name="module"
                                        value={editFormData.module}
                                        onChange={handleEditInputChange}
                                    >
                                        {modules.map(module => (
                                            <option key={module} value={module}>
                                                {moduleConfig[module]?.label || module}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={editFormData.description}
                                        onChange={handleEditInputChange}
                                        rows="3"
                                    />
                                </div>

                                <div className={styles.formCheckbox}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={editFormData.isActive}
                                            onChange={handleEditInputChange}
                                        />
                                        Active
                                    </label>
                                </div>
                            </div>

                            <div className={styles.modalFooter}>
                                <button
                                    type="button"
                                    className={styles.cancelBtn}
                                    onClick={() => setShowEditModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={styles.submitBtn}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Updating...' : 'Update Permission'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ============ VIEW PERMISSION MODAL ============ */}
            {showViewModal && selectedPermission && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.viewModal}`}>
                        <div className={styles.modalHeader}>
                            <h3>
                                <FaEye />
                                Permission Details
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowViewModal(false)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.viewHeader}>
                                <div
                                    className={styles.viewIcon}
                                    style={{ background: moduleConfig[selectedPermission.module]?.gradient }}
                                >
                                    <FaKey />
                                </div>
                                <div className={styles.viewTitle}>
                                    <h2>{selectedPermission.name}</h2>
                                    <code onClick={() => copyToClipboard(selectedPermission.key)}>
                                        {selectedPermission.key}
                                        <IoMdCopy />
                                    </code>
                                </div>
                                <span
                                    className={styles.viewStatus}
                                    style={{
                                        backgroundColor: selectedPermission.isActive ? '#e0f2e1' : '#fee2e2',
                                        color: selectedPermission.isActive ? '#10b981' : '#ef4444'
                                    }}
                                >
                                    {selectedPermission.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <div className={styles.viewGrid}>
                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>Module</span>
                                    <div className={styles.viewValue}>
                                        <span
                                            className={styles.viewModule}
                                            style={{
                                                background: moduleConfig[selectedPermission.module]?.lightColor,
                                                color: moduleConfig[selectedPermission.module]?.color
                                            }}
                                        >
                                            {moduleConfig[selectedPermission.module]?.icon}
                                            {moduleConfig[selectedPermission.module]?.label || selectedPermission.module}
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>Description</span>
                                    <div className={styles.viewValue}>
                                        {selectedPermission.description || 'No description provided'}
                                    </div>
                                </div>

                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>Created At</span>
                                    <div className={styles.viewValue}>
                                        <FaClock />
                                        {formatDate(selectedPermission.createdAt)}
                                    </div>
                                </div>

                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>Last Updated</span>
                                    <div className={styles.viewValue}>
                                        <FaClock />
                                        {formatDate(selectedPermission.updatedAt)}
                                    </div>
                                </div>

                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>ID</span>
                                    <div className={styles.viewValue}>
                                        <code>{selectedPermission._id}</code>
                                        <button
                                            className={styles.copyBtn}
                                            onClick={() => copyToClipboard(selectedPermission._id)}
                                        >
                                            <IoMdCopy />
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.viewItem}>
                                    <span className={styles.viewLabel}>Version</span>
                                    <div className={styles.viewValue}>
                                        {selectedPermission.__v || 0}
                                    </div>
                                </div>
                            </div>

                            <div className={styles.viewActions}>
                                <button
                                    className={styles.editActionBtn}
                                    onClick={() => {
                                        setShowViewModal(false);
                                        handleEditClick(selectedPermission);
                                    }}
                                >
                                    <FaEdit /> Edit Permission
                                </button>
                                <button
                                    className={styles.toggleActionBtn}
                                    onClick={() => {
                                        handleToggleStatus(selectedPermission);
                                        setShowViewModal(false);
                                    }}
                                >
                                    {selectedPermission.isActive ? <FaBan /> : <FaCheck />}
                                    {selectedPermission.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button
                                    className={styles.deleteActionBtn}
                                    onClick={() => {
                                        setShowViewModal(false);
                                        handleDeleteClick(selectedPermission);
                                    }}
                                >
                                    <FaTrash /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ============ DELETE CONFIRMATION MODAL ============ */}
            {showDeleteModal && selectedPermission && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.deleteModal}`}>
                        <div className={styles.modalHeader}>
                            <h3 style={{ color: '#ef4444' }}>
                                <FaExclamationTriangle />
                                Delete Permission
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.deleteWarning}>
                                <FaExclamationTriangle size={64} color="#ef4444" />
                                <h4>Are you sure?</h4>
                                <p>
                                    You are about to delete the permission{' '}
                                    <strong>"{selectedPermission.name}"</strong>
                                </p>
                                <p className={styles.deleteConsequences}>
                                    This action cannot be undone. This will permanently delete the permission
                                    and remove it from all roles and users.
                                </p>
                                <div className={styles.deleteInfo}>
                                    <div className={styles.deleteInfoItem}>
                                        <span>Key:</span>
                                        <code>{selectedPermission.key}</code>
                                    </div>
                                    <div className={styles.deleteInfoItem}>
                                        <span>Module:</span>
                                        <span>{moduleConfig[selectedPermission.module]?.label || selectedPermission.module}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.modalFooter}>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className={styles.deleteConfirmBtn}
                                onClick={handleDeletePermission}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Deleting...' : 'Yes, Delete Permission'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PermissionManagement;