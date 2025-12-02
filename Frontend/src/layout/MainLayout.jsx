import { Outlet, NavLink } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

export default function MainLayout() {
  return (
    <div className="app-shell">
      <Header />

      <div className="app-body">
        <aside className="sidebar">
          <nav>
            <NavLink to="/">Dashboard</NavLink>
            {/* Sau này sẽ thêm:
                <NavLink to="/enroll">Enroll Course</NavLink>
                <NavLink to="/enroll-history">Enroll History</NavLink>
                <NavLink to="/profile">My Profile</NavLink>
                <NavLink to="/change-password">Change Password</NavLink>
            */}
          </nav>
        </aside>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
}
