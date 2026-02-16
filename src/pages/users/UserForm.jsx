import React, { useState } from 'react';
import {
    FaSave,
    FaTimes,
    FaUser,
    FaEnvelope,
    FaPhoneAlt,
    FaLock,
    FaUserTag,
    FaCamera,
    FaCheckCircle
} from 'react-icons/fa';
import styles from '../../style/UserManagement.module.css';

// import { FaPhoneAlt } from "react-icons/fa";

const UserForm = ({ mode, user, onClose, onSubmit, isLoading }) => {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        password: '',
        passwordConfirm: '',
        role: user?.role?.key || 'user',
        isActive: user?.isActive ?? true,
        profileImage: user?.profileImage || ''
    });

    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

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

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (mode === 'create') {
            if (!formData.password) {
                newErrors.password = 'Password is required';
            } else if (formData.password.length < 6) {
                newErrors.password = 'Password must be at least 6 characters';
            }

            if (formData.password !== formData.passwordConfirm) {
                newErrors.passwordConfirm = 'Passwords do not match';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            const submitData = { ...formData };
            if (mode === 'edit') {
                delete submitData.password;
                delete submitData.passwordConfirm;
            }
            onSubmit(submitData);
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} ${styles.formModal}`}>
                <div className={styles.modalHeader}>
                    <h3>
                        {mode === 'create' ? <FaUser /> : <FaSave />}
                        {mode === 'create' ? 'Add New User' : 'Edit User'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        {/* Profile Image */}
                        <div className={styles.profileImageSection}>
                            <div className={styles.profileImageWrapper}>
                                <div className={styles.profileImagePreview}>
                                    {formData.profileImage ? (
                                        <img src={formData.profileImage} alt="Profile" />
                                    ) : (
                                        <div className={styles.profileImagePlaceholder}>
                                            {formData.name?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                    )}
                                </div>
                                <button type="button" className={styles.uploadImageBtn}>
                                    <FaCamera />
                                </button>
                            </div>
                        </div>

                        {/* Basic Information */}
                        <div className={styles.formSection}>
                            <h4>Basic Information</h4>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Full Name *</label>
                                    <div className={styles.inputIcon}>
                                        <FaUser />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter full name"
                                            className={errors.name ? styles.error : ''}
                                        />
                                    </div>
                                    {errors.name && <span className={styles.errorMsg}>{errors.name}</span>}
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Email Address *</label>
                                    <div className={styles.inputIcon}>
                                        <FaEnvelope />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="Enter email address"
                                            className={errors.email ? styles.error : ''}
                                        />
                                    </div>
                                    {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Phone Number</label>
                                    <div className={styles.inputIcon}>
                                        <FaPhoneAlt />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, ""); // remove non-numeric
                                                if (value.length <= 10) {
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        phone: value
                                                    }));
                                                }
                                            }}
                                            placeholder="Enter 10 digit phone number"
                                            maxLength={10}
                                            pattern="[0-9]{10}"
                                            inputMode="numeric"
                                        /> 
                                    </div>

                                    {/* Optional validation message */}
                                    {formData.phone && formData.phone.length !== 10 && (
                                        <span style={{ color: "red", fontSize: "12px" }}>
                                            Phone number must be exactly 10 digits
                                        </span>
                                    )}
                                </div>

                            </div>
                        </div>

                        {/* Password Section (Create mode only) */}
                        {mode === 'create' && (
                            <div className={styles.formSection}>
                                <h4>Password</h4>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>Password *</label>
                                        <div className={styles.passwordInput}>
                                            <FaLock />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="Enter password"
                                                className={errors.password ? styles.error : ''}
                                            />
                                            <button
                                                type="button"
                                                className={styles.passwordToggle}
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </div>
                                        {errors.password && <span className={styles.errorMsg}>{errors.password}</span>}
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label>Confirm Password *</label>
                                        <div className={styles.passwordInput}>
                                            <FaLock />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="passwordConfirm"
                                                value={formData.passwordConfirm}
                                                onChange={handleChange}
                                                placeholder="Confirm password"
                                                className={errors.passwordConfirm ? styles.error : ''}
                                            />
                                        </div>
                                        {errors.passwordConfirm && <span className={styles.errorMsg}>{errors.passwordConfirm}</span>}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Role & Status (Edit mode only) */}
                        {mode === 'edit' && (
                            <div className={styles.formSection}>
                                <h4>Role & Status</h4>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>User Role</label>
                                        <div className={styles.inputIcon}>
                                            <FaUserTag />
                                            <select name="role" value={formData.role} onChange={handleChange}>
                                                <option value="user">User</option>
                                                <option value="instructor">Instructor</option>
                                                <option value="manager">Manager</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label>Status</label>
                                        <div className={styles.checkboxGroup}>
                                            <label className={styles.checkbox}>
                                                <input
                                                    type="checkbox"
                                                    name="isActive"
                                                    checked={formData.isActive}
                                                    onChange={handleChange}
                                                />
                                                <span>Active</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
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
                            {isLoading ? 'Saving...' : mode === 'create' ? 'Create User' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserForm;