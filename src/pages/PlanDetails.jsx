import React from 'react';
import {
    FaTimes,
    FaEdit,
    FaUsers,
    FaBook,
    FaClock,
    FaRupeeSign,
    FaCheckCircle,
    FaTimesCircle,
    FaCalendarAlt,
    FaUserTie,
    FaTag,
    FaRocket,
    FaPercentage,
    FaDatabase
} from 'react-icons/fa';
import styles from '../style/PlanManagement.module.css';

const PlanDetails = ({ plan, onClose, onEdit }) => {
    const formatCurrency = (amount, currency = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    const formatDuration = (duration, unit) => {
        if (unit === 'lifetime') return 'Lifetime';
        return `${duration} ${duration === 1 ? unit.slice(0, -1) : unit}`;
    };

    const getPlanColor = () => {
        if (plan.isPopular) return '#f59e0b';
        if (plan.name?.toLowerCase().includes('premium')) return '#8b5cf6';
        if (plan.name?.toLowerCase().includes('pro')) return '#3b82f6';
        return '#10b981';
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.detailsModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        <FaTag />
                        Plan Details
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    {/* Plan Header */}
                    <div className={styles.detailsHeader}>
                        <div 
                            className={styles.detailsIcon}
                            style={{ background: getPlanColor() }}
                        >
                            {plan.isPopular ? <FaRocket /> : <FaTag />}
                        </div>
                        <div className={styles.detailsTitle}>
                            <h2>{plan.name}</h2>
                            <div className={styles.detailsBadges}>
                                <span 
                                    className={styles.statusBadge}
                                    style={{
                                        backgroundColor: plan.isActive ? '#e0f2e1' : '#fee2e2',
                                        color: plan.isActive ? '#10b981' : '#ef4444'
                                    }}
                                >
                                    {plan.isActive ? 'Active' : 'Inactive'}
                                </span>
                                {plan.isPopular && (
                                    <span className={styles.popularBadge}>
                                        <FaRocket /> Popular
                                    </span>
                                )}
                                {plan.trialDays > 0 && (
                                    <span className={styles.trialBadge}>
                                        <FaClock /> {plan.trialDays} days trial
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pricing Card */}
                    <div className={styles.pricingCard}>
                        <div className={styles.priceDisplay}>
                            <span className={styles.priceAmount}>
                                {formatCurrency(plan.price, plan.currency)}
                            </span>
                            <span className={styles.priceDuration}>
                                /{plan.durationUnit === 'lifetime' ? 'lifetime' : 
                                  plan.durationUnit === 'days' ? 'day' : 
                                  plan.durationUnit === 'months' ? 'mo' : 'yr'}
                            </span>
                        </div>
                        <div className={styles.priceMeta}>
                            {plan.discountPercentage > 0 && (
                                <span className={styles.discountTag}>
                                    <FaPercentage /> {plan.discountPercentage}% OFF
                                </span>
                            )}
                            {plan.setupFee > 0 && (
                                <span className={styles.setupFeeTag}>
                                    + {formatCurrency(plan.setupFee, plan.currency)} setup fee
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Details Grid */}
                    <div className={styles.detailsGrid}>
                        <div className={styles.detailsCard}>
                            <h4>Plan Information</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <span>Duration</span>
                                    <strong>{formatDuration(plan.duration, plan.durationUnit)}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Billing Cycle</span>
                                    <strong className="capitalize">{plan.billingCycle}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Created</span>
                                    <strong>
                                        {new Date(plan.createdAt).toLocaleDateString('en-US', {
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Last Updated</span>
                                    <strong>
                                        {new Date(plan.updatedAt).toLocaleDateString('en-US', {
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailsCard}>
                            <h4>Usage Limits</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <span>Max Courses</span>
                                    <strong>{plan.maxCourses || '∞ Unlimited'}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Max Students</span>
                                    <strong>{plan.maxStudents || '∞ Unlimited'}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Max Storage</span>
                                    <strong>
                                        {plan.maxStorage 
                                            ? `${plan.maxStorage} MB` 
                                            : '∞ Unlimited'}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailsCard}>
                            <h4>Statistics</h4>
                            <div className={styles.detailsList}>
                                <div className={styles.detailItem}>
                                    <span>Total Subscribers</span>
                                    <strong>{plan.totalSubscribers || 0}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Active Subscribers</span>
                                    <strong>{plan.activeSubscribers || 0}</strong>
                                </div>
                                <div className={styles.detailItem}>
                                    <span>Monthly Revenue</span>
                                    <strong>
                                        {formatCurrency(
                                            (plan.activeSubscribers || 0) * (plan.price || 0),
                                            plan.currency
                                        )}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    {plan.description && (
                        <div className={styles.descriptionSection}>
                            <h4>Description</h4>
                            <p>{plan.description}</p>
                        </div>
                    )}

                    {/* Features */}
                    {plan.features && plan.features.length > 0 && (
                        <div className={styles.featuresSection}>
                            <h4>Features</h4>
                            <div className={styles.featuresGrid}>
                                {plan.features.map((feature, index) => (
                                    <div key={index} className={styles.featureItem}>
                                        <FaCheckCircle color="#10b981" />
                                        <span>{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Included Courses */}
                    {plan.courseDetails && plan.courseDetails.length > 0 && (
                        <div className={styles.coursesSection}>
                            <h4>Included Courses ({plan.courseDetails.length})</h4>
                            <div className={styles.coursesList}>
                                {plan.courseDetails.map(course => (
                                    <div key={course._id} className={styles.courseItem}>
                                        <FaBook />
                                        <span>{course.title}</span>
                                        <span className={styles.courseLevel}>{course.level}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Subscribers */}
                    {plan.recentUsers && plan.recentUsers.length > 0 && (
                        <div className={styles.subscribersSection}>
                            <h4>Recent Subscribers</h4>
                            <div className={styles.subscribersList}>
                                {plan.recentUsers.map(user => (
                                    <div key={user._id} className={styles.subscriberItem}>
                                        <div className={styles.subscriberAvatar}>
                                            {user.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className={styles.subscriberInfo}>
                                            <strong>{user.name}</strong>
                                            <span>{user.email}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Metadata */}
                    <div className={styles.metadataSection}>
                        <h4>Metadata</h4>
                        <div className={styles.metadataGrid}>
                            <div className={styles.metadataItem}>
                                <span>Plan ID</span>
                                <code>{plan._id}</code>
                            </div>
                            <div className={styles.metadataItem}>
                                <span>Created By</span>
                                <span>{plan.createdByRole || 'System'}</span>
                            </div>
                            <div className={styles.metadataItem}>
                                <span>Version</span>
                                <span>{plan.__v || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Close
                    </button>
                    <button className={styles.editBtn} onClick={onEdit}>
                        <FaEdit /> Edit Plan
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PlanDetails;