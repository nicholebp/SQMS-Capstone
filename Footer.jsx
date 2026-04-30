export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} Smart Queue Management System. All rights reserved.</p>
      <p style={{ marginTop: 4, fontSize: '0.8rem', opacity: 0.6 }}>
        Developed for Ayuntamiento – De La Salle University – Dasmariñas
      </p>
    </footer>
  );
}
