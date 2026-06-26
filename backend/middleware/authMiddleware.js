const jwt = require('jsonwebtoken');
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log("Auth Error: No Bearer token found in headers");
            return res.status(401).json({ 
                success: false, 
                message: "No token provided. Authorization denied." 
            });
        }
        const token = authHeader.split(' ')[1];
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                console.log("JWT Verification Failed:", err.message);
                if (err.name === 'TokenExpiredError') {
                    return res.status(401).json({ 
                        success: false, 
                        message: "Your session has expired. Please login again." 
                    });
                }
                return res.status(401).json({ 
                    success: false, 
                    message: "Token is not valid" 
                });
            }
            req.user = decoded;
            next();
        });
    } catch (error) {
        console.error(" Middleware System Error:", error);
        res.status(500).json({ success: false, message: "Server Error in Middleware" });
    }
};
module.exports = authMiddleware;