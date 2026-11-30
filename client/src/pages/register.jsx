import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import CaptchaBox from '../component/captchaBox';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
    if (!email.includes('@')) errors.email = 'Enter a valid email address.';
    if (!PASSWORD_REGEX.test(password)) {
      errors.password = 'Min 8 chars with uppercase, lowercase, number, and special character.';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!captchaAnswer.trim()) errors.captchaAnswer = 'Captcha is required.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        captchaId,
        captchaAnswer: captchaAnswer.trim(),
      });
      navigate('/verify-email', { state: { email: email.trim() } });
    } catch (err) {
      console.error('Register error:', err);
      setError(err.response?.data?.message || 'Registration failed');
      setCaptchaAnswer('');
      setCaptchaRefresh((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '3rem auto', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Register</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} noValidate>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {fieldErrors.name && <small style={{ color: 'red' }}>{fieldErrors.name}</small>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {fieldErrors.email && <small style={{ color: 'red' }}>{fieldErrors.email}</small>}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {fieldErrors.password && <small style={{ color: 'red' }}>{fieldErrors.password}</small>}

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        {fieldErrors.confirmPassword && <small style={{ color: 'red' }}>{fieldErrors.confirmPassword}</small>}

        <CaptchaBox onCaptchaLoad={setCaptchaId} refreshTrigger={captchaRefresh} />
        <input
          type="text"
          placeholder="Enter Captcha"
          value={captchaAnswer}
          onChange={(e) => setCaptchaAnswer(e.target.value)}
        />
        {fieldErrors.captchaAnswer && <small style={{ color: 'red' }}>{fieldErrors.captchaAnswer}</small>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Registering...' : 'Register'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;