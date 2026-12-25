import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Login = ({ url, onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${url}/api/user/login`, { email, password });
      // Route réservée aux admins : échoue (403) si le compte est un client
      await axios.get(`${url}/api/order/list`, { headers: { token: data.token } });
      onLogin(data.token);
    } catch (error) {
      toast.error(
        error.response?.status === 403
          ? "Ce compte n'est pas administrateur"
          : "Connexion impossible : vérifiez vos identifiants"
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 w-[320px] mx-auto mt-20 text-[16px]"
    >
      <h2 className="font-semibold">Connexion administrateur</h2>
      <input
        className="p-2 border-2 rounded-md"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className="p-2 border-2 rounded-md"
        type="password"
        placeholder="Mot de passe"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button className="p-2 bg-[#FDBB1E] text-white rounded-lg" type="submit">
        Se connecter
      </button>
    </form>
  );
};

export default Login;
