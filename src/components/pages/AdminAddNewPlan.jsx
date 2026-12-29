import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AddNewPlan from "../admin/AddPlanForm";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3435";
const BASE_URL = `${API_BASE_URL}/api/admin/plans`;
const CONFIG_URL = `${API_BASE_URL}/api/admin/configurations`;

export default function AdminAddNewPlan() {
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [config, setConfig] = useState({}); // new state
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: 0,
        duration: 0,
        video_call_limit: 0,
        people_search_limit: 0,
        people_message_limit: 0,
        conversation_limit: 5,
        conversation_message_limit: 50,
        audio_call_limit: 0,
        type: "",
        billing_info: "",
        allowed_features: {
            dashboard: true,
            profile: true,
            message: true,
            basic_search: true,
            advance_search: true,
            edit_profile: true,
            my_matches: true,
            ai_suggestion: true,
            near_me: true,
            browse_members: true,
            ai_agent: true,
        },
        messaging_permissions: {
            male: true,
            female: true,
        },
    });
    const [editingId, setEditingId] = useState(null);

    const fetchPlans = async () => {
        const res = await axios.get(BASE_URL);
        setPlans(res.data);
    };
     
    const fetchConfig = async () => {
        try {
            const res = await axios.get(CONFIG_URL);
            setConfig(res.data);
        } catch (err) {
            console.error("Error fetching configuration:", err);
        }
    };


    useEffect(() => {
        fetchPlans();
        fetchConfig();
    }, []);
        
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

       try {
            console.log("formDate: ", formData)
            if (!editingId) {
                await axios.post(BASE_URL, formData);
            } else {

                await axios.put(`${BASE_URL}/${editingId}`, formData);
            }

            setFormData({
                name: "",
                description: "",
                price: 0,
                duration: 0,
                video_call_limit: 0,
                people_search_limit: 0,
                people_message_limit: 0,
                conversation_limit: 5,
                conversation_message_limit: 50,
                audio_call_limit: 0,
                type: "",
                billing_info: "",
                allowed_features: {
                    dashboard: true,
                    profile: true,
                    message: true,
                    basic_search: true,
                    advance_search: true,
                    edit_profile: true,
                    my_matches: true,
                    ai_suggestion: true,
                    near_me: true,
                    browse_members: true,
                    ai_agent: true,
                },
                messaging_permissions: {
                    male: true,
                    female: true,
                },
            });

            navigate("/admin-dashboard");
            fetchPlans();
        } catch (err) {
            console.error("Error saving plan:", err);
            toast.error(err.response?.data?.error || err.response?.data?.message || "Failed to save plan. Please check all fields.");
        }
    };

    return (
        <>
            <AddNewPlan
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                editingId={editingId}
                setEditingId={setEditingId}
                formData={formData}
                setFormData={setFormData}
                config={config} //  pass config to form
                onCancel={() => navigate("/admin/plans")}
            />
        </>
    )
}