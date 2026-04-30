import { useEffect, useState } from 'react';

export default function Loader({ text = 'Loading...' }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHidden(true), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`loader-overlay ${hidden ? 'hidden' : ''}`}>
      <div className="loader-ring" />
      <div className="loader-text">{text}</div>
    </div>
  );
}
