const {getDb} = require('../config/db');

exports.getAllUsers = async (req, res) => {
    const db = await getDb();

    const getUsers = `
    SELECT id, name, contact as phone, email, role as status
    FROM users
    WHERE role != 'ADMIN'
    `;

    try {
        const data = await db.all(getUsers);

        // Add pending requests count for each user (count of their pending trips)
        const usersWithPendingRequests = await Promise.all(data.map(async (user) => {
            const pendingTripsQuery = `
                SELECT COUNT(*) as pendingCount
                FROM trips
                WHERE user_id = ? AND status IN ('PENDING', 'PRICE_PROPOSED', 'NEGOTIATION')
            `;
            const pendingResult = await db.get(pendingTripsQuery, [user.id]);
            return {
                ...user,
                pendingRequests: pendingResult.pendingCount || 0
            };
        }));

        res.status(200).send(usersWithPendingRequests);
    }
    catch(e) {
        console.log(e);
        res.status(500).send({err_msg: "Cannot get users"});
    }
};