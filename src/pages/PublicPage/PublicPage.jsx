import { useNavigate } from "react-router-dom";

function PublicPage() {
  const navigate = useNavigate();
  return (
    <div>
      <header>
        <button onClick={() => navigate("/auth/login")}>Login</button>
        <button onClick={() => navigate("/auth/register")}>Register</button>
      </header>

      <div className="hero">
        <h1>Welcome to our chat</h1>
      </div>
    </div>
  );
}
export default PublicPage;
