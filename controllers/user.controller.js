export const getUserProfile = async (req, res) => {
    try {
        // Prevent browser from caching authenticated profile data.
        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",

            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role,
                createdAt: req.user.createdAt
            }
        });

    } catch (error) {
        console.error("Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};