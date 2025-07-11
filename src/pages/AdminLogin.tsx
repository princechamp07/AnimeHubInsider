import { useState } from "react"
import { useNavigate } from "react-router-dom"

const AdminLogin = () => {
    const [password, setPassword] = useState("")
    const navigate = useNavigate()

    const handleLogin = () => {
        if (password === "secure123") {
            localStorage.setItem("admin-token", "secure123")
            navigate("/admin") // Redirect to admin page upon successful login
        } else {
            alert("Invalid password!")
        }
    }

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold mb-4">Admin Login</h1>
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border px-2 py-1 mb-4"
                placeholder="Enter Admin Password"
            />
            <button onClick={handleLogin} className="bg-blue-500 text-white px-4 py-2">
                Login
            </button>
        </div>
    )
}

export default AdminLogin
