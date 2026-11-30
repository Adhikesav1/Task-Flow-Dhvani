import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  //logout logic so that backbutton doesnt log you in again
  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.85rem 1.5rem',
        borderBottom: '1px solid #ddd',
        background: '#fff',
      }}
    >
      <h3 style={{ margin: 0 }}>Task Manager</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span>
          <strong>{user?.name}</strong>{' '}
          <span
            style={{
              fontSize: '0.75rem',
              padding: '2px 8px',
              borderRadius: '12px',
              background: '#eef2ff',
              color: '#3730a3',
              textTransform: 'uppercase',
            }}
          >
            {user?.role || 'user'}
          </span>
        </span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;