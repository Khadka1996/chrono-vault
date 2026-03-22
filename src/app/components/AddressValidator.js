'use client';

import { useState } from 'react';
import styles from './AddressValidator.module.css';

/**
 * AddressValidator Component
 * Validates address on frontend before submission
 * Features:
 * - Required field validation
 * - Format validation (postal code, phone)
 * - Coordinate validation
 * - Real-time feedback
 */
export default function AddressValidator({ onValidation = null }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    district: '',
    postalCode: '',
    country: 'Nepal',
    coordinates: null
  });

  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  const COUNTRY_POSTAL_FORMATS = {
    Nepal: /^\d{5}$/,
    India: /^\d{6}$/,
    USA: /^\d{5}(-\d{4})?$/,
    UK: /^[A-Z]{1,2}\d{1,2}\s?\d[A-Z]{2}$/i
  };

  const phoneRegex = /^[\d\s\-\+\(\)]{10,15}$/;
  const nameRegex = /^[a-zA-Z\s]{2,100}$/;

  /**
   * Validate individual fields
   */
  const validateField = (name, value) => {
    const fieldErrors = { ...errors };

    switch (name) {
      case 'fullName':
        if (!value.trim()) {
          fieldErrors.fullName = 'Full name is required';
        } else if (!nameRegex.test(value)) {
          fieldErrors.fullName = 'Name must be 2-100 characters, letters and spaces only';
        } else {
          delete fieldErrors.fullName;
        }
        break;

      case 'phone':
        if (!value.trim()) {
          fieldErrors.phone = 'Phone number is required';
        } else if (!phoneRegex.test(value)) {
          fieldErrors.phone = 'Phone must be 10-15 digits/symbols';
        } else {
          delete fieldErrors.phone;
        }
        break;

      case 'address':
        if (!value.trim()) {
          fieldErrors.address = 'Address is required';
        } else if (value.trim().length < 5) {
          fieldErrors.address = 'Address must be at least 5 characters';
        } else if (value.trim().length > 200) {
          fieldErrors.address = 'Address must not exceed 200 characters';
        } else {
          delete fieldErrors.address;
        }
        break;

      case 'city':
        if (!value.trim()) {
          fieldErrors.city = 'City is required';
        } else if (value.trim().length < 2) {
          fieldErrors.city = 'City must be at least 2 characters';
        } else {
          delete fieldErrors.city;
        }
        break;

      case 'district':
        if (!value.trim()) {
          fieldErrors.district = 'District is required';
        } else {
          delete fieldErrors.district;
        }
        break;

      case 'postalCode':
        const format = COUNTRY_POSTAL_FORMATS[formData.country];
        if (value && format && !format.test(value)) {
          fieldErrors.postalCode = `Invalid postal code format for ${formData.country}`;
        } else {
          delete fieldErrors.postalCode;
        }
        break;

      default:
        break;
    }

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  /**
   * Handle field change
   */
  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    validateField(name, value);
  };

  /**
   * Handle coordinates from MapPicker
   */
  const handleCoordinatesSet = (coordinates) => {
    const newData = { ...formData, coordinates };
    setFormData(newData);
    validateAddress(newData);
  };

  /**
   * Full address validation
   */
  const validateAddress = (data) => {
    const validationErrors = {};

    if (!data.fullName.trim()) validationErrors.fullName = 'Full name required';
    if (!data.phone.trim()) validationErrors.phone = 'Phone required';
    if (!data.address.trim()) validationErrors.address = 'Address required';
    if (!data.city.trim()) validationErrors.city = 'City required';
    if (!data.district.trim()) validationErrors.district = 'District required';

    const isFormValid = Object.keys(validationErrors).length === 0 && data.coordinates;
    setIsValid(isFormValid);

    if (onValidation) {
      onValidation({
        isValid: isFormValid,
        data,
        errors: validationErrors
      });
    }

    return isFormValid;
  };

  return (
    <div className={styles.validatorContainer}>
      <div className={styles.formSection}>
        <h3>Address Details</h3>

        {/* Full Name */}
        <div className={styles.formGroup}>
          <label htmlFor="fullName">Full Name *</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={handleFieldChange}
            className={errors.fullName ? styles.inputError : ''}
            placeholder="Enter full name"
            maxLength="100"
          />
          {errors.fullName && <span className={styles.error}>{errors.fullName}</span>}
        </div>

        {/* Phone */}
        <div className={styles.formGroup}>
          <label htmlFor="phone">Phone Number *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleFieldChange}
            className={errors.phone ? styles.inputError : ''}
            placeholder="Enter phone number"
          />
          {errors.phone && <span className={styles.error}>{errors.phone}</span>}
        </div>

        {/* Address */}
        <div className={styles.formGroup}>
          <label htmlFor="address">Address *</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleFieldChange}
            className={errors.address ? styles.inputError : ''}
            placeholder="Enter street address"
            rows="3"
            maxLength="200"
          />
          {errors.address && <span className={styles.error}>{errors.address}</span>}
          <span className={styles.charCount}>{formData.address.length}/200</span>
        </div>

        {/* City & District */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="city">City *</label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.city}
              onChange={handleFieldChange}
              className={errors.city ? styles.inputError : ''}
              placeholder="Enter city"
            />
            {errors.city && <span className={styles.error}>{errors.city}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="district">District *</label>
            <input
              id="district"
              name="district"
              type="text"
              value={formData.district}
              onChange={handleFieldChange}
              className={errors.district ? styles.inputError : ''}
              placeholder="Enter district"
            />
            {errors.district && <span className={styles.error}>{errors.district}</span>}
          </div>
        </div>

        {/* Country & Postal Code */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="country">Country</label>
            <select
              id="country"
              name="country"
              value={formData.country}
              onChange={handleFieldChange}
            >
              <option value="Nepal">Nepal</option>
              <option value="India">India</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="postalCode">Postal Code</label>
            <input
              id="postalCode"
              name="postalCode"
              type="text"
              value={formData.postalCode}
              onChange={handleFieldChange}
              className={errors.postalCode ? styles.inputError : ''}
              placeholder="Postal code"
            />
            {errors.postalCode && <span className={styles.error}>{errors.postalCode}</span>}
          </div>
        </div>
      </div>

      {/* Validation Status */}
      <div className={isValid ? styles.validationSuccess : styles.validationWarning}>
        {isValid ? (
          <>
            <span className={styles.icon}>✓</span>
            <span>Address validation passed</span>
          </>
        ) : (
          <>
            <span className={styles.icon}>!</span>
            <span>Complete address details and set location on map</span>
          </>
        )}
      </div>
    </div>
  );
}
