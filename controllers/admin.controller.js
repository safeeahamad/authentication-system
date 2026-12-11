export const getAdminDashboard = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: "Welcome to Admin Dashboard",
            admin: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};