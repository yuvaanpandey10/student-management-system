export const getAdminProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin profile retrieved successfully.",
    data: {
      admin: req.admin,
    },
  });
};
