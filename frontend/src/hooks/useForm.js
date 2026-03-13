import { useState } from 'react';

export const useForm = (initialFormData = {}) => {
  const [formData, setFormData] = useState(initialFormData);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleReset = () => {
    setFormData(initialFormData);
  };
  return { formData, handleChange, handleReset };
};
