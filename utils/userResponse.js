const userResponse = ( user ) => {
    return {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        isVerified: user.isVerified,
        profilePicture: {
            imageId: user.profilePicture?.imageId || null,
            imageUrl: user.profilePicture?.imageUrl || null
        },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    }
}

module.exports = userResponse