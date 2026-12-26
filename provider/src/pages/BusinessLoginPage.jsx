import React, { useState } from 'react';
import axios from 'axios';
import { useBusinessAuth } from '../context/BusinessAuthContext';
import { useNavigate } from 'react-router-dom';

const BusinessLoginPage = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const { loginBusiness } = useBusinessAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const res = await axios.post('http://localhost:5000/api/business/login', { phone, password });

      // res.data = { token, user }
      loginBusiness(res.data.token, res.data.user);

      navigate('/business/dashboard'); // Redirect to business dashboard
    } catch (err) {
      setMessage(err.response?.data?.message || '❌ Login failed');
    }
  };

  return (
    <div className="login-container">
      <h2>Business Login</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default BusinessLoginPage;
