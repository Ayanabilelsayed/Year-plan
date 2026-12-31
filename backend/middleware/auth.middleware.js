import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
    try {
        const [scheme, token, ...extra] = (req.headers.authorization || "").split(" ");

        if (scheme?.toLowerCase() !== "bearer" || !token || extra.length > 0) {
            return res.status(401).json({
                success: false,
                message: "A Bearer token is required"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        return next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};
