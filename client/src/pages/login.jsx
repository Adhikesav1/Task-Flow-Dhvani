import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/authContext';
import CaptchaBox from '../component/captchaBox';

const Login = () => {
  //router navigate
  const navigate = useNavigate();
  //setting usecontext auth
  const { user, loading, setAuthData } = useAuth();

  const [step, setStep] = useState(1); // 1 = credentials, 2 = OTP
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [otp, setOtp] = useState('');

  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  //if logged in return to dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/auth/login', {
        email,
        password,
        captchaId,
        captchaAnswer,
      });
      setInfo(data.message || 'OTP sent. Check your server terminal.');
      //setting step to otp verify
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setCaptchaAnswer('');
      setCaptchaRefresh((prev) => prev + 1); // load fresh captcha on error
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/auth/verifyLogin', { email, otp });
      setAuthData(data.accessToken, data.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '3rem auto', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>{step === 1 ? 'Login' : 'Verify Login OTP'}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {info && <p style={{ color: 'green' }}>{info}</p>}

      {step === 1 ? (
        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <CaptchaBox onCaptchaLoad={setCaptchaId} refreshTrigger={captchaRefresh} />
          <input
            type="text"
            placeholder="Enter Captcha"
            value={captchaAnswer}
            onChange={(e) => setCaptchaAnswer(e.target.value)}
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending OTP...' : 'Login'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Verify & Enter'}
          </button>
          <button type="button" onClick={() => setStep(1)}>
            Back to Login
          </button>
        </form>
      )}

      <p style={{ marginTop: '1rem' }}>
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;