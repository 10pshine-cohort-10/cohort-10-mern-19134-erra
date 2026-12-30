import { useAuth } from "../context/AuthContext";

function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <span className="app-name">Notes App</span>
      <div className="header-right">
        <span>{user.name}</span>
        <button type="button" className="small-button" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Header;
