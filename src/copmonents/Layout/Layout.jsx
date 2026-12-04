import { Outlet } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';

export default function Layout() {
  return (
    <div className="fc-site">
      <a className="fc-skip" href="#main-content">Skip to content</a>
      <Navbar />
      <main className="fc-main" id="main-content"><Outlet /></main>
      <Footer />
    </div>
  );
}
