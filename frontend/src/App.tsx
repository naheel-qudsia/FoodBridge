import './App.css';

import {
  Navigate,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom';

import UserProfilePage from './features/users/pages/UserProfilePage';
import BusinessProfilePage from './features/businesses/pages/BusinessProfilePage';
import ReceivingOrganizationProfilePage from './features/receiving-organizations/pages/ReceivingOrganizationProfilePage';

function App() {
  return (
    <div className="app">
      {/* Temporary navigation for profile development */}
      <nav className="profile-navigation">
        <NavLink to="/profile">Personal Profile</NavLink>

        <NavLink to="/business/profile">Business Profile</NavLink>

        <NavLink to="/organization/profile">
          Receiving Organization Profile
        </NavLink>
      </nav>

      {/* Display only the page matching the current URL */}
      <main>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/profile" replace />}
          />

          <Route
            path="/profile"
            element={<UserProfilePage />}
          />

          <Route
            path="/business/profile"
            element={<BusinessProfilePage />}
          />

          <Route
            path="/organization/profile"
            element={<ReceivingOrganizationProfilePage />}
          />

          <Route
            path="*"
            element={<Navigate to="/profile" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;