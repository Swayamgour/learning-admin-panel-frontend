import React, { useState } from 'react';
import {
    FaSave,
    FaTimes,
    FaPlus,
    FaTrash,
    FaCrown,
    FaRocket,
    FaGem,
    FaBolt,
    FaDollarSign,
    FaCalendarAlt,
    FaUsers,
    FaBook,
    FaClock,
    FaPercentage,
    FaCheckCircle,
    FaPlusCircle,
    FaMinusCircle,
    FaRupeeSign
} from 'react-icons/fa';
import styles from '../style/PlanManagement.module.css';

const PlanForm = ({ mode, plan, onClose, onSubmit, isLoading }) => {
    const [formData, setFormData] = useState({
        name: plan?.name || '',
        description: plan?.description || '',
        price: plan?.price || '',
        currency: plan?.currency || 'USD',
        duration: plan?.duration || 30,
        durationUnit: plan?.durationUnit || 'days',
        billingCycle: plan?.billingCycle || 'monthly',
        trialDays: plan?.trialDays || 0,
        setupFee: plan?.setupFee || 0,
        discountPercentage: plan?.discountPercentage || 0,
        discountValidUntil: plan?.discountValidUntil || '',
        maxCourses: plan?.maxCourses || '',
        maxStudents: plan?.maxStudents || '',
        maxStorage: plan?.maxStorage || '',
        features: plan?.features || [],
        isPopular: plan?.isPopular || false,
        isActive: plan?.isActive ?? true,
        includedCourses: plan?.includedCourses || []
    });

    const [errors, setErrors] = useState({});
    const [featureInput, setFeatureInput] = useState('');

    // Handle input change
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Handle feature change
    const handleFeatureChange = (index, value) => {
        const newFeatures = [...formData.features];
        newFeatures[index] = value;
        setFormData(prev => ({ ...prev, features: newFeatures }));
    };

    // Add feature
    const addFeature = () => {
        if (featureInput.trim()) {
            setFormData(prev => ({
                ...prev,
                features: [...prev.features, featureInput.trim()]
            }));
            setFeatureInput('');
        }
    };

    // Remove feature
    const removeFeature = (index) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.filter((_, i) => i !== index)
        }));
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Plan name is required';
        }

        if (!formData.price) {
            newErrors.price = 'Price is required';
        } else if (formData.price < 0) {
            newErrors.price = 'Price cannot be negative';
        }

        if (!formData.duration) {
            newErrors.duration = 'Duration is required';
        } else if (formData.duration < 1) {
            newErrors.duration = 'Duration must be at least 1';
        }

        if (formData.trialDays < 0) {
            newErrors.trialDays = 'Trial days cannot be negative';
        }

        if (formData.discountPercentage < 0 || formData.discountPercentage > 100) {
            newErrors.discountPercentage = 'Discount must be between 0 and 100';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle submit
    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.formModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        {mode === 'create' ? <FaPlusCircle /> : <FaSave />}
                        {mode === 'create' ? 'Create New Plan' : 'Edit Plan'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        {/* Basic Information */}
                        <div className={styles.formSection}>
                            <h4>Basic Information</h4>
                            
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Plan Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="e.g., Premium Monthly"
                                        className={errors.name ? styles.error : ''}
                                    />
                                    {errors.name && <span className={styles.errorMsg}>{errors.name}</span>}
                                </div>

                                
                            </div>

                            <div className={styles.formGroup}>
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe what this plan offers"
                                    rows="3"
                                />
                            </div>
                        </div>

                        {/* Pricing Section */}
                        <div className={styles.formSection}>
                            <h4>Pricing</h4>
                            
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Price *</label>
                                    <div className={styles.priceInput}>
                                        <FaRupeeSign />
                                        <input
                                            type="number"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleChange}
                                            placeholder="29.99"
                                            step="0.01"
                                            min="0"
                                        />
                                    </div>
                                    {errors.price && <span className={styles.errorMsg}>{errors.price}</span>}
                                </div>

                               
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Duration *</label>
                                    <input
                                        type="number"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        placeholder="30"
                                        min="1"
                                    />
                                    {errors.duration && <span className={styles.errorMsg}>{errors.duration}</span>}
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Duration Unit</label>
                                    <select name="durationUnit" value={formData.durationUnit} onChange={handleChange}>
                                        <option value="days">Days</option>
                                        <option value="months">Months</option>
                                        <option value="years">Years</option>
                                        <option value="lifetime">Lifetime</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Billing Cycle</label>
                                    <select name="billingCycle" value={formData.billingCycle} onChange={handleChange}>
                                        <option value="monthly">Monthly</option>
                                        <option value="quarterly">Quarterly</option>
                                        <option value="yearly">Yearly</option>
                                        <option value="lifetime">One-time</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Discount & Trial */}
                        <div className={styles.formSection}>
                            <h4>Discount & Trial</h4>
                            
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Discount %</label>
                                    <div className={styles.percentageInput}>
                                        <input
                                            type="number"
                                            name="discountPercentage"
                                            value={formData.discountPercentage}
                                            onChange={handleChange}
                                            placeholder="0"
                                            min="0"
                                            max="100"
                                        />
                                        <span>%</span>
                                    </div>
                                    {errors.discountPercentage && <span className={styles.errorMsg}>{errors.discountPercentage}</span>}
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Valid Until</label>
                                    <input
                                        type="date"
                                        name="discountValidUntil"
                                        value={formData.discountValidUntil}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Trial Days</label>
                                    <input
                                        type="number"
                                        name="trialDays"
                                        value={formData.trialDays}
                                        onChange={handleChange}
                                        placeholder="7"
                                        min="0"
                                    />
                                    {errors.trialDays && <span className={styles.errorMsg}>{errors.trialDays}</span>}
                                </div>
                            </div>
                        </div>

                        {/* Limits */}
                        <div className={styles.formSection}>
                            <h4>Limits</h4>
                            
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Max Courses</label>
                                    <input
                                        type="number"
                                        name="maxCourses"
                                        value={formData.maxCourses}
                                        onChange={handleChange}
                                        placeholder="Unlimited"
                                        min="0"
                                    />
                                    <span className={styles.hint}>Leave empty for unlimited</span>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Max Students</label>
                                    <input
                                        type="number"
                                        name="maxStudents"
                                        value={formData.maxStudents}
                                        onChange={handleChange}
                                        placeholder="Unlimited"
                                        min="0"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Max Storage (MB)</label>
                                    <input
                                        type="number"
                                        name="maxStorage"
                                        value={formData.maxStorage}
                                        onChange={handleChange}
                                        placeholder="Unlimited"
                                        min="0"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Features */}
                        <div className={styles.formSection}>
                            <h4>Features</h4>
                            
                            <div className={styles.featuresList}>
                                {formData.features.map((feature, index) => (
                                    <div key={index} className={styles.featureItem}>
                                        <FaCheckCircle className={styles.featureIcon} />
                                        <input
                                            type="text"
                                            value={feature}
                                            onChange={(e) => handleFeatureChange(index, e.target.value)}
                                            placeholder={`Feature ${index + 1}`}
                                        />
                                        <button
                                            type="button"
                                            className={styles.removeFeatureBtn}
                                            onClick={() => removeFeature(index)}
                                        >
                                            <FaMinusCircle />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className={styles.addFeature}>
                                <input
                                    type="text"
                                    value={featureInput}
                                    onChange={(e) => setFeatureInput(e.target.value)}
                                    placeholder="Add a new feature"
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                                />
                                <button
                                    type="button"
                                    className={styles.addFeatureBtn}
                                    onClick={addFeature}
                                >
                                    <FaPlus /> Add Feature
                                </button>
                            </div>
                        </div>

                        {/* Settings */}
                        <div className={styles.formSection}>
                            <h4>Settings</h4>
                            
                            <div className={styles.checkboxGroup}>
                                <label className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        name="isPopular"
                                        checked={formData.isPopular}
                                        onChange={handleChange}
                                    />
                                    <span>Mark as Popular</span>
                                </label>

                                <label className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        name="isActive"
                                        checked={formData.isActive}
                                        onChange={handleChange}
                                    />
                                    <span>Active (available for purchase)</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelBtn} onClick={onClose}>
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className={styles.submitBtn}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Saving...' : mode === 'create' ? 'Create Plan' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PlanForm;