import React, { useState, useEffect } from 'react';
import {
    FaPlus,
    FaSearch,
    FaFilter,
    FaTimes,
    FaEdit,
    FaTrash,
    FaEye,
    FaCopy,
    FaToggleOn,
    FaToggleOff,
    FaStar,
    FaChartLine,
    FaRupeeSign,
    FaCalendarAlt,
    FaUsers,
    FaBook,
    FaCheckCircle,
    FaTimesCircle,
    FaExclamationTriangle,
    FaSync,
    FaChevronDown,
    FaChevronUp,
    FaSortAmountDown,
    FaSortAmountUp,
    FaDownload,
    FaUpload,
    FaCog,
    FaTh,
    FaList,
    FaFileExport,
    FaFileImport,
    FaChartBar,
    FaHistory,
    FaTag,
    FaClock,
    FaShieldAlt,
    FaRocket,
    FaGem,
    FaCrown,
    FaBolt
} from 'react-icons/fa';
import { MdDashboard, MdPeople, MdAttachMoney, MdSecurity } from 'react-icons/md';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { BsGridFill, BsListUl } from 'react-icons/bs';
import { TbRefresh } from 'react-icons/tb';
import { RiDeleteBin6Line, RiEditLine, RiAddLine, RiEyeLine } from 'react-icons/ri';
import { toast } from 'react-hot-toast';
import styles from '../style/PlanManagement.module.css';

import {
    useCreatePlanMutation,
    useGetAllPlansQuery,
    useUpdatePlanMutation,
    useDeletePlanMutation,
    useGetPlanQuery
} from '../Redux/api';
import PlanForm from './PlanForm';
import PlanDetails from './PlanDetails';

const PlanManagement = () => {
    // ============ STATE MANAGEMENT ============
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showCompareModal, setShowCompareModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [comparePlans, setComparePlans] = useState([]);
    const [activeDropdown, setActiveDropdown] = useState(null);
    
    // ============ FILTERS & PAGINATION ============
    const [filters, setFilters] = useState({
        isActive: 'true',
        isPopular: '',
        minPrice: '',
        maxPrice: '',
        duration: '',
        billingCycle: '',
        hasTrial: '',
        search: '',
        sort: '-createdAt',
        page: 1,
        limit: 12
    });

    const [showFilters, setShowFilters] = useState(false);
    const [selectedPlans, setSelectedPlans] = useState([]);
    const [bulkAction, setBulkAction] = useState('');

    // ============ API HOOKS ============
    const { 
        data: plansData, 
        isLoading, 
        isError, 
        error, 
        refetch 
    } = useGetAllPlansQuery(filters);

    const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
    const [updatePlan, { isLoading: isUpdating }] = useUpdatePlanMutation();
    const [deletePlan, { isLoading: isDeleting }] = useDeletePlanMutation();

    // ============ DATA PROCESSING ============
    const plans = plansData?.data?.plans || [];
    const pagination = {
        total: plansData?.total || 0,
        page: plansData?.page || 1,
        pages: plansData?.pages || 0
    };
    const stats = plansData?.data?.stats || {};

    // ============ PLAN ICON MAPPING ============
    const getPlanIcon = (plan) => {
        if (plan.isPopular) return <FaRocket />;
        if (plan.name?.toLowerCase().includes('premium')) return <FaCrown />;
        if (plan.name?.toLowerCase().includes('pro')) return <FaBolt />;
        if (plan.name?.toLowerCase().includes('basic')) return <FaGem />;
        return <FaTag />;
    };

    // ============ PLAN COLOR MAPPING ============
    const getPlanColor = (plan) => {
        if (plan.isPopular) return {
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            light: '#fff4e5',
            color: '#f59e0b'
        };
        if (plan.name?.toLowerCase().includes('premium')) return {
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
            light: '#f0e7ff',
            color: '#8b5cf6'
        };
        if (plan.name?.toLowerCase().includes('pro')) return {
            gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
            light: '#e7edff',
            color: '#3b82f6'
        };
        return {
            gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            light: '#e4f5e9',
            color: '#10b981'
        };
    };

    // ============ FORMAT CURRENCY ============
    const formatCurrency = (amount, currency = 'INR') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    // ============ FORMAT DURATION ============
    const formatDuration = (duration, unit) => {
        if (unit === 'lifetime') return 'Lifetime';
        return `${duration} ${duration === 1 ? unit.slice(0, -1) : unit}`;
    };

    // ============ HANDLE FILTER CHANGE ============
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
    };

    // ============ HANDLE SEARCH ============
    const handleSearch = (e) => {
        setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }));
    };

    // ============ HANDLE PAGE CHANGE ============
    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    // ============ HANDLE CREATE PLAN ============
    const handleCreatePlan = async (planData) => {
        try {
            const response = await createPlan(planData).unwrap();
            toast.success('Plan created successfully!');
            setShowCreateModal(false);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to create plan');
        }
    };

    // ============ HANDLE UPDATE PLAN ============
    const handleUpdatePlan = async (id, planData) => {
        try {
            const response = await updatePlan({ id, ...planData }).unwrap();
            toast.success('Plan updated successfully!');
            setShowEditModal(false);
            setSelectedPlan(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update plan');
        }
    };

    // ============ HANDLE DELETE PLAN ============
    const handleDeleteClick = (plan) => {
        setSelectedPlan(plan);
        setShowDeleteModal(true);
        setActiveDropdown(null);
    };

    const handleDeletePlan = async () => {
        try {
            await deletePlan(selectedPlan._id).unwrap();
            toast.success('Plan deleted successfully!');
            setShowDeleteModal(false);
            setSelectedPlan(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete plan');
        }
    };

    // ============ HANDLE TOGGLE STATUS ============
    const handleToggleStatus = async (plan) => {
        try {
            await updatePlan({
                id: plan._id,
                isActive: !plan.isActive
            }).unwrap();
            toast.success(`Plan ${!plan.isActive ? 'activated' : 'deactivated'} successfully!`);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to toggle plan status');
        }
    };

    // ============ HANDLE DUPLICATE PLAN ============
    const handleDuplicatePlan = async (plan) => {
        try {
            const { _id, ...planData } = plan;
            await createPlan({
                ...planData,
                name: `${plan.name} (Copy)`,
                isActive: false
            }).unwrap();
            toast.success('Plan duplicated successfully!');
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to duplicate plan');
        }
    };

    // ============ HANDLE BULK ACTION ============
    const handleBulkAction = async () => {
        if (selectedPlans.length === 0) {
            toast.error('Please select at least one plan');
            return;
        }

        try {
            if (bulkAction === 'activate') {
                await Promise.all(selectedPlans.map(id => 
                    updatePlan({ id, isActive: true }).unwrap()
                ));
                toast.success(`${selectedPlans.length} plans activated`);
            } else if (bulkAction === 'deactivate') {
                await Promise.all(selectedPlans.map(id => 
                    updatePlan({ id, isActive: false }).unwrap()
                ));
                toast.success(`${selectedPlans.length} plans deactivated`);
            } else if (bulkAction === 'delete') {
                if (window.confirm(`Delete ${selectedPlans.length} plans?`)) {
                    await Promise.all(selectedPlans.map(id => 
                        deletePlan(id).unwrap()
                    ));
                    toast.success(`${selectedPlans.length} plans deleted`);
                }
            }
            setSelectedPlans([]);
            setBulkAction('');
            refetch();
        } catch (error) {
            toast.error('Bulk action failed');
        }
    };

    // ============ TOGGLE PLAN SELECTION ============
    const togglePlanSelection = (planId) => {
        setSelectedPlans(prev =>
            prev.includes(planId)
                ? prev.filter(id => id !== planId)
                : [...prev, planId]
        );
    };

    // ============ SELECT ALL PLANS ============
    const selectAllPlans = () => {
        if (selectedPlans.length === plans.length) {
            setSelectedPlans([]);
        } else {
            setSelectedPlans(plans.map(p => p._id));
        }
    };

    // ============ EXPORT PLANS ============
    const exportPlans = (format = 'csv') => {
        if (format === 'csv') {
            const headers = ['Name', 'Price', 'Duration', 'Status', 'Subscribers', 'Features'];
            const rows = plans.map(p => [
                p.name,
                p.price,
                `${p.duration} ${p.durationUnit}`,
                p.isActive ? 'Active' : 'Inactive',
                p.totalSubscribers || 0,
                p.features?.join('; ') || ''
            ]);
            
            const csv = [headers, ...rows]
                .map(row => row.join(','))
                .join('\n');
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `plans-export-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            toast.success('Plans exported successfully!');
        }
    };

    // ============ RENDER STATS CARDS ============
    const renderStatsCards = () => (
        <div className={styles.statsGrid}>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <FaTag />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Total Plans</span>
                    <span className={styles.statValue}>{stats.totalPlans || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                    <FaUsers />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Subscribers</span>
                    <span className={styles.statValue}>{stats.totalSubscribers || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                    <FaRupeeSign />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Avg. Price</span>
                    <span className={styles.statValue}>
                        {formatCurrency(stats.avgPrice || 0, 'INR')}
                    </span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}>
                    <FaChartLine />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Revenue</span>
                    <span className={styles.statValue}>
                        {formatCurrency(stats.totalRevenue || 0, 'INR')}
                    </span>
                </div>
            </div>
        </div>
    );

    // ============ RENDER FILTER BAR ============
    const renderFilterBar = () => (
        <div className={styles.filterBar}>
            <div className={styles.searchSection}>
                <div className={styles.searchBox}>
                    <FaSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search plans by name, features..."
                        value={filters.search}
                        onChange={handleSearch}
                        className={styles.searchInput}
                    />
                    {filters.search && (
                        <button 
                            className={styles.clearSearch}
                            onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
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
                    {(filters.isPopular || filters.minPrice || filters.billingCycle) && (
                        <span className={styles.filterBadge}>•</span>
                    )}
                </button>

                <div className={styles.viewToggle}>
                    <button 
                        className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.active : ''}`}
                        onClick={() => setViewMode('grid')}
                    >
                        <BsGridFill />
                    </button>
                    <button 
                        className={`${styles.viewBtn} ${viewMode === 'list' ? styles.active : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        <BsListUl />
                    </button>
                </div>

                {/* <button className={styles.refreshBtn} onClick={refetch}>
                    <TbRefresh />
                </button> */}

                {/* <button 
                    className={styles.exportBtn}
                    onClick={() => exportPlans('csv')}
                >
                    <FaDownload /> Export
                </button> */}

                {/* <button 
                    className={styles.createBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    <FaPlus /> New Plan
                </button> */}
            </div>
        </div>
    );

    // ============ RENDER ADVANCED FILTERS ============
    const renderAdvancedFilters = () => (
        <div className={styles.advancedFilters}>
            <div className={styles.filterRow}>
                <div className={styles.filterGroup}>
                    <label>Status</label>
                    <select 
                        name="isActive" 
                        value={filters.isActive} 
                        onChange={handleFilterChange}
                    >
                        <option value="true">Active Only</option>
                        <option value="false">Inactive Only</option>
                        <option value="">All Plans</option>
                    </select>
                </div>

                <div className={styles.filterGroup}>
                    <label>Popular</label>
                    <select 
                        name="isPopular" 
                        value={filters.isPopular} 
                        onChange={handleFilterChange}
                    >
                        <option value="">All</option>
                        <option value="true">Popular Only</option>
                        <option value="false">Non-Popular</option>
                    </select>
                </div>

                <div className={styles.filterGroup}>
                    <label>Billing Cycle</label>
                    <select 
                        name="billingCycle" 
                        value={filters.billingCycle} 
                        onChange={handleFilterChange}
                    >
                        <option value="">All</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                        <option value="lifetime">Lifetime</option>
                    </select>
                </div>

                <div className={styles.filterGroup}>
                    <label>Free Trial</label>
                    <select 
                        name="hasTrial" 
                        value={filters.hasTrial} 
                        onChange={handleFilterChange}
                    >
                        <option value="">All</option>
                        <option value="true">Has Trial</option>
                        <option value="false">No Trial</option>
                    </select>
                </div>
            </div>

            <div className={styles.filterRow}>
                <div className={styles.filterGroup}>
                    <label>Min Price</label>
                    <input
                        type="number"
                        name="minPrice"
                        value={filters.minPrice}
                        onChange={handleFilterChange}
                        placeholder="₹0"
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label>Max Price</label>
                    <input
                        type="number"
                        name="maxPrice"
                        value={filters.maxPrice}
                        onChange={handleFilterChange}
                        placeholder="₹1000"
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label>Duration (days)</label>
                    <input
                        type="number"
                        name="duration"
                        value={filters.duration}
                        onChange={handleFilterChange}
                        placeholder="30"
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label>Sort By</label>
                    <select 
                        name="sort" 
                        value={filters.sort} 
                        onChange={handleFilterChange}
                    >
                        <option value="-createdAt">Newest First</option>
                        <option value="createdAt">Oldest First</option>
                        <option value="-price">Price: High to Low</option>
                        <option value="price">Price: Low to High</option>
                        <option value="-totalSubscribers">Most Popular</option>
                        <option value="name">Name A-Z</option>
                        <option value="-name">Name Z-A</option>
                    </select>
                </div>
            </div>

            <div className={styles.filterActions}>
                <button 
                    className={styles.clearFilters}
                    onClick={() => setFilters({
                        isActive: 'true',
                        isPopular: '',
                        minPrice: '',
                        maxPrice: '',
                        duration: '',
                        billingCycle: '',
                        hasTrial: '',
                        search: '',
                        sort: '-createdAt',
                        page: 1,
                        limit: 12
                    })}
                >
                    Clear All Filters
                </button>
            </div>
        </div>
    );

    // ============ RENDER BULK ACTIONS ============
    const renderBulkActions = () => (
        <div className={styles.bulkActions}>
            <div className={styles.bulkSelection}>
                <label className={styles.checkbox}>
                    <input
                        type="checkbox"
                        checked={selectedPlans.length === plans.length && plans.length > 0}
                        onChange={selectAllPlans}
                    />
                    <span>Select All ({selectedPlans.length} selected)</span>
                </label>
            </div>

            {selectedPlans.length > 0 && (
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

    // ============ RENDER GRID VIEW ============
    const renderGridView = () => (
        <div className={styles.plansGrid}>
            {plans.map(plan => {
                const colors = getPlanColor(plan);
                const isSelected = selectedPlans.includes(plan._id);
                
                return (
                    <div 
                        key={plan._id} 
                        className={`${styles.planCard} ${!plan.isActive ? styles.inactive : ''} ${isSelected ? styles.selected : ''}`}
                    >
                        <div className={styles.cardHeader} style={{ background: colors.gradient }}>
                            <div className={styles.cardHeaderTop}>
                                <span className={styles.planIcon}>
                                    {getPlanIcon(plan)}
                                </span>
                                <div className={styles.cardActions}>
                                    <button 
                                        className={styles.menuBtn}
                                        onClick={() => setActiveDropdown(activeDropdown === plan._id ? null : plan._id)}
                                    >
                                        <HiOutlineDotsVertical />
                                    </button>
                                    {activeDropdown === plan._id && (
                                        <div className={styles.dropdownMenu}>
                                            <button onClick={() => {
                                                setSelectedPlan(plan);
                                                setShowDetailsModal(true);
                                                setActiveDropdown(null);
                                            }}>
                                                <FaEye /> View Details
                                            </button>
                                            <button onClick={() => {
                                                setSelectedPlan(plan);
                                                setShowEditModal(true);
                                                setActiveDropdown(null);
                                            }}>
                                                <FaEdit /> Edit Plan
                                            </button>
                                            <button onClick={() => handleDuplicatePlan(plan)}>
                                                <FaCopy /> Duplicate
                                            </button>
                                            <button onClick={() => handleToggleStatus(plan)}>
                                                {plan.isActive ? <FaToggleOff /> : <FaToggleOn />}
                                                {plan.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button 
                                                className={styles.deleteOption}
                                                onClick={() => handleDeleteClick(plan)}
                                            >
                                                <FaTrash /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className={styles.cardTitle}>
                                <h3>{plan.name}</h3>
                                {plan.isPopular && <span className={styles.popularBadge}>🔥 Popular</span>}
                            </div>
                            
                            <div className={styles.cardPrice}>
                                <span className={styles.price}>
                                    {formatCurrency(plan.price, 'INR')}
                                </span>
                                <span className={styles.duration}>
                                    /{plan.durationUnit === 'lifetime' ? 'lifetime' : 
                                      plan.durationUnit === 'days' ? 'day' : 
                                      plan.durationUnit === 'months' ? 'mo' : 'yr'}
                                </span>
                            </div>
                            
                            {plan.trialDays > 0 && (
                                <div className={styles.trialBadge}>
                                    <FaClock /> {plan.trialDays} days free trial
                                </div>
                            )}
                        </div>

                        <div className={styles.cardBody}>
                            <div className={styles.cardStats}>
                                <div className={styles.stat}>
                                    <FaUsers />
                                    <span>{plan.totalSubscribers || 0} subscribers</span>
                                </div>
                                <div className={styles.stat}>
                                    <FaBook />
                                    <span>{plan.includedCourses?.length || 0} courses</span>
                                </div>
                            </div>

                            <div className={styles.featuresList}>
                                <h4>Features</h4>
                                <ul>
                                    {plan.features?.slice(0, 5).map((feature, i) => (
                                        <li key={i}>
                                            <FaCheckCircle className={styles.checkIcon} />
                                            {feature}
                                        </li>
                                    ))}
                                    {plan.features?.length > 5 && (
                                        <li className={styles.moreFeatures}>
                                            +{plan.features.length - 5} more features
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </div>

                        <div className={styles.cardFooter}>
                            <div className={styles.statusBadge}>
                                <span 
                                    className={styles.statusDot}
                                    style={{ backgroundColor: plan.isActive ? '#10b981' : '#ef4444' }}
                                />
                                {plan.isActive ? 'Active' : 'Inactive'}
                            </div>
                            <div className={styles.cardFooterActions}>
                                <button 
                                    className={styles.editBtn}
                                    onClick={() => {
                                        setSelectedPlan(plan);
                                        setShowEditModal(true);
                                    }}
                                >
                                    <FaEdit /> Edit
                                </button>
                                <button 
                                    className={styles.viewBtn}
                                    onClick={() => {
                                        setSelectedPlan(plan);
                                        setShowDetailsModal(true);
                                    }}
                                >
                                    <FaEye /> View
                                </button>
                                <label className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => togglePlanSelection(plan._id)}
                                    />
                                </label>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    // ============ RENDER LIST VIEW ============
    const renderListView = () => (
        <div className={styles.tableContainer}>
            <table className={styles.plansTable}>
                <thead>
                    <tr>
                        <th style={{ width: '40px' }}>
                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={selectedPlans.length === plans.length && plans.length > 0}
                                    onChange={selectAllPlans}
                                />
                            </label>
                        </th>
                        <th>Plan Name</th>
                        <th>Price</th>
                        <th>Duration</th>
                        <th>Subscribers</th>
                        <th>Courses</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {plans.map(plan => {
                        const isSelected = selectedPlans.includes(plan._id);
                        const colors = getPlanColor(plan);
                        
                        return (
                            <tr key={plan._id} className={!plan.isActive ? styles.inactiveRow : ''}>
                                <td>
                                    <label className={styles.checkbox}>
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => togglePlanSelection(plan._id)}
                                        />
                                    </label>
                                </td>
                                <td>
                                    <div className={styles.planInfo}>
                                        <div 
                                            className={styles.planIconSmall}
                                            style={{ background: colors.gradient }}
                                        >
                                            {getPlanIcon(plan)}
                                        </div>
                                        <div>
                                            <strong>{plan.name}</strong>
                                            {plan.isPopular && (
                                                <span className={styles.popularTag}>Popular</span>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className={styles.tablePrice}>
                                        {formatCurrency(plan.price, 'INR')}
                                    </span>
                                    {plan.discountPercentage > 0 && (
                                        <span className={styles.discountBadge}>
                                            -{plan.discountPercentage}%
                                        </span>
                                    )}
                                </td>
                                <td>{formatDuration(plan.duration, plan.durationUnit)}</td>
                                <td>{plan.totalSubscribers || 0}</td>
                                <td>{plan.includedCourses?.length || 0}</td>
                                <td>
                                    <span 
                                        className={styles.tableStatus}
                                        style={{
                                            backgroundColor: plan.isActive ? '#e0f2e1' : '#fee2e2',
                                            color: plan.isActive ? '#10b981' : '#ef4444'
                                        }}
                                    >
                                        {plan.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    {new Date(plan.createdAt).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </td>
                                <td>
                                    <div className={styles.tableActions}>
                                        <button 
                                            className={styles.actionBtn}
                                            onClick={() => {
                                                setSelectedPlan(plan);
                                                setShowDetailsModal(true);
                                            }}
                                            title="View Details"
                                        >
                                            <FaEye />
                                        </button>
                                        <button 
                                            className={styles.actionBtn}
                                            onClick={() => {
                                                setSelectedPlan(plan);
                                                setShowEditModal(true);
                                            }}
                                            title="Edit Plan"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button 
                                            className={styles.actionBtn}
                                            onClick={() => handleDuplicatePlan(plan)}
                                            title="Duplicate Plan"
                                        >
                                            <FaCopy />
                                        </button>
                                        <button 
                                            className={styles.actionBtn}
                                            onClick={() => handleToggleStatus(plan)}
                                            title={plan.isActive ? 'Deactivate' : 'Activate'}
                                        >
                                            {plan.isActive ? <FaToggleOff /> : <FaToggleOn />}
                                        </button>
                                        <button 
                                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                            onClick={() => handleDeleteClick(plan)}
                                            title="Delete Plan"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );

    // ============ RENDER PAGINATION ============
    const renderPagination = () => (
        <div className={styles.pagination}>
            <div className={styles.paginationInfo}>
                Showing {((pagination.page - 1) * filters.limit) + 1} to{' '}
                {Math.min(pagination.page * filters.limit, pagination.total)} of {pagination.total} plans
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
                    <option value="12">12 per page</option>
                    <option value="24">24 per page</option>
                    <option value="48">48 per page</option>
                    <option value="96">96 per page</option>
                </select>
            </div>
        </div>
    );

    // ============ RENDER EMPTY STATE ============
    const renderEmptyState = () => (
        <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
                <FaTag />
            </div>
            <h3>No plans found</h3>
            <p>Get started by creating your first subscription plan.</p>
            <button 
                className={styles.createFirstBtn}
                onClick={() => setShowCreateModal(true)}
            >
                <FaPlus /> Create Your First Plan
            </button>
        </div>
    );

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <h3>Loading Plans...</h3>
                    <p>Please wait while we fetch your subscription plans</p>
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
                    <h3>Failed to Load Plans</h3>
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
                        <FaTag />
                    </div>
                    <div>
                        <h1>Plan Management</h1>
                        <p>Create and manage subscription plans for your courses</p>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            {renderStatsCards()}

            {/* Filter Bar */}
            {/* {renderFilterBar()} */}

            {/* Advanced Filters */}
            {showFilters && renderAdvancedFilters()}

            {/* Bulk Actions */}
            {/* {renderBulkActions()} */}

            {/* Plans Grid/List */}
            {plans.length === 0 ? (
                renderEmptyState()
            ) : (
                <>
                    {viewMode === 'grid' ? renderGridView() : renderListView()}
                    {/* {renderPagination()} */}
                </>
            )}

            {/* Create Plan Modal */}
            {showCreateModal && (
                <PlanForm
                    mode="create"
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={handleCreatePlan}
                    isLoading={isCreating}
                />
            )}

            {/* Edit Plan Modal */}
            {showEditModal && selectedPlan && (
                <PlanForm
                    mode="edit"
                    plan={selectedPlan}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedPlan(null);
                    }}
                    onSubmit={(data) => handleUpdatePlan(selectedPlan._id, data)}
                    isLoading={isUpdating}
                />
            )}

            {/* Plan Details Modal */}
            {showDetailsModal && selectedPlan && (
                <PlanDetails
                    plan={selectedPlan}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedPlan(null);
                    }}
                    onEdit={() => {
                        setShowDetailsModal(false);
                        setShowEditModal(true);
                    }}
                />
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedPlan && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.deleteModal}`}>
                        <div className={styles.modalHeader}>
                            <h3 style={{ color: '#ef4444' }}>
                                <FaExclamationTriangle />
                                Delete Plan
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
                                <FaExclamationTriangle size={48} color="#ef4444" />
                                <h4>Are you absolutely sure?</h4>
                                <p>
                                    You are about to delete <strong>{selectedPlan.name}</strong>
                                </p>
                                <div className={styles.deleteInfo}>
                                    <div className={styles.deleteInfoItem}>
                                        <span>Price:</span>
                                        <strong>{formatCurrency(selectedPlan.price, 'INR')}</strong>
                                    </div>
                                    <div className={styles.deleteInfoItem}>
                                        <span>Subscribers:</span>
                                        <strong>{selectedPlan.totalSubscribers || 0}</strong>
                                    </div>
                                    <div className={styles.deleteInfoItem}>
                                        <span>Status:</span>
                                        <span style={{ color: selectedPlan.isActive ? '#10b981' : '#ef4444' }}>
                                            {selectedPlan.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                                <p className={styles.deleteConsequences}>
                                    This action cannot be undone. This will permanently delete the plan
                                    and remove it from our servers.
                                </p>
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
                                onClick={handleDeletePlan}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Deleting...' : 'Yes, Delete Plan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlanManagement;