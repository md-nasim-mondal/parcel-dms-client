import { Outlet } from "react-router";
import CommonLayout from "./components/layout/CommonLayout";
import { useAuth } from "./hooks/useAuth";

function App() {
  useAuth();

  return (
    <>
      <CommonLayout>
        <Outlet />
      </CommonLayout>
    </>
  );
}

export default App;
