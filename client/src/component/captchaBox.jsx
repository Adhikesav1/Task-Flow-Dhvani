import { useEffect, useState } from 'react';
import api from '../api/axios';


//it is is safe because it is returned from backend through api req
const CaptchaBox = ({ onCaptchaLoad, refreshTrigger }) => {

  ///use state is used to set an value to the const 
  const [svg, setSvg] = useState('');
  const [loading, setLoading] = useState(false);


  // to get captcha
  const fetchCaptcha = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/auth/captcha');
      console.log('Captcha API response:', data);

      const payload = typeof data.data === 'object' && data.data !== null ? data.data : data;
      const svgMarkup =
        payload.image ||
        (typeof data.data === 'string' ? data.data : '');

      // setting the value of svg image
      setSvg(svgMarkup);
      // on loading captcha load is used to set the captchaID
      onCaptchaLoad(payload.captchaID || '');
    } catch (err) {
      console.error('Failed to load captcha:', err);
    } finally {
      setLoading(false);
    }
  };

  //run the first time the component is loaded similar to ngOninit
  useEffect(() => {
    fetchCaptcha();
  }, [refreshTrigger]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
      <div
        style={{
          border: '1px solid #ccc',
          borderRadius: '6px',
          background: '#f9f9f9',
          minWidth: '150px',
          minHeight: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <button type="button" onClick={fetchCaptcha} disabled={loading}>
        {loading ? '...' : 'Refresh'}
      </button>
    </div>
  );
};

export default CaptchaBox;