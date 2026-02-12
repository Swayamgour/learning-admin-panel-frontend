import React, { useState } from 'react';
import { FaUserPlus, FaEnvelope, FaPhone, FaLock, FaUserTag } from 'react-icons/fa';
import styles from '../style/AddAdmin.module.css';
import { useRegisterMutation } from '../Redux/api';
import toast from 'react-hot-toast';
import { FaPhoneAlt } from "react-icons/fa";

const AddAdmin = () => {
  const [formData, setFormData] = useState({
    name: '',

    email: '',
    phone: '',
    password: '',
    // confirmPassword: '',
    role: 'admin'
  });

  const [register] = useRegisterMutation()

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'First name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    // if (formData.password !== formData.confirmPassword) {
    //   newErrors.confirmPassword = 'Passwords do not match';
    // }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsLoading(true);

    let data = await register(formData)
    console.log()
    if (data?.data) {
      toast.success('User Added')

    } else {
      if (data?.error?.status === 403) {
        toast.error('SuperAdmin Can  create only ')
        setIsLoading(false)



      } else {
        toast.error('Already Exits ')
        setIsLoading(false)

      }
      
    }
    // Simulate API call

  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <FaUserPlus />
        </div>
        <div>
          <h1 className={styles.title}>Add New Admin</h1>
          <p className={styles.subtitle}>Create a new administrator account</p>
        </div>
      </div>

      <div className={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaUserTag className={styles.labelIcon} />
                First Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                placeholder="Enter first name"
              />
              {errors.name && <span className={styles.error}>{errors.name}</span>}
            </div>

            {/* <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaUserTag className={styles.labelIcon} />
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={styles.input}
                placeholder="Enter last name"
              />
            </div> */}

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaEnvelope className={styles.labelIcon} />
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                placeholder="Enter email address"
              />
              {errors.email && <span className={styles.error}>{errors.email}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaPhoneAlt className={styles.labelIcon} />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={styles.input}
                placeholder="Enter phone number"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaLock className={styles.labelIcon} />
                Password *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                placeholder="Enter password"
              />
              {errors.password && <span className={styles.error}>{errors.password}</span>}
            </div>

            {/* <div className={styles.formGroup}>
              <label className={styles.label}>
                <FaLock className={styles.labelIcon} />
                Confirm Password *
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                placeholder="Confirm password"
              />
              {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
            </div> */}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              <FaUserTag className={styles.labelIcon} />
              Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              {/* <option value="moderator">Moderator</option> */}
            </select>
          </div>

          <div className={styles.buttonGroup}>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className={styles.spinner}></span>
                  Adding Admin...
                </>
              ) : (
                <>
                  <FaUserPlus className={styles.buttonIcon} />
                  Add Admin
                </>
              )}
            </button>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => window.history.back()}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <div className={styles.infoCard}>
        <h3 className={styles.infoTitle}>📝 Admin Permissions</h3>
        <ul className={styles.infoList}>
          <li>Full access to all dashboard features</li>
          <li>Can add/edit/delete users</li>
          <li>Can manage listings and content</li>
          <li>Access to analytics and reports</li>
          <li>Can manage settings (except billing)</li>
        </ul>
      </div>
    </div>
  );
};

export default AddAdmin;