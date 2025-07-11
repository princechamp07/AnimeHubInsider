import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AdminPanel from "../components/AdminPanel"

export default function AdminPage() {
    const navigate = useNavigate()
    const [isAdmin, setIsAdmin] = useState<boolean>(false)

    useEffect(() => {
        // Check if admin token exists in localStorage
        const token = localStorage.getItem("admin-token")
        if (token === "secure123") {
            setIsAdmin(true)
        } else {
            navigate("/admin-login") // Redirect to login if not an admin
        }
    }, [navigate])

    if (!isAdmin) {
        return <div>Access Denied</div> // Optional message if not logged in
    }

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold mb-4">Admin Episode Manager</h1>
            <AdminPanel animeId="one-piece" />
        </div>
    )
}
