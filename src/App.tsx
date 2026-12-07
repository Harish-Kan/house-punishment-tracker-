import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { LoginPage } from './features/auth/LoginPage';
import { RequireAuth } from './features/auth/RequireAuth';
import { HouseLayout } from './features/house/HouseLayout';
import { AdminPage } from './features/house/pages/AdminPage';
import { BountyBoardPage } from './features/house/pages/BountyBoardPage';
import { HallOfShamePage } from './features/house/pages/HallOfShamePage';
import { MembersPage } from './features/house/pages/MembersPage';
import { WheelPage } from './features/house/pages/WheelPage';
import { HousesPage } from './features/houses/HousesPage';
import { JoinHousePage } from './features/houses/JoinHousePage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<HousesPage />} />
        <Route path="join/:code" element={<JoinHousePage />} />
        <Route path="house/:houseId" element={<HouseLayout />}>
          <Route index element={<WheelPage />} />
          <Route path="bounties" element={<BountyBoardPage />} />
          <Route path="punishments" element={<Navigate to=".." relative="path" replace />} />
          <Route path="shame" element={<HallOfShamePage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
