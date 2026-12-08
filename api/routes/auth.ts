
import express, { type Request, type Response } from 'express';
import { pool } from '../src/db';
import bcrypt from 'bcrypt';

const router = express.Router();

function isValidEmail(email: string): boolean {
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return EMAIL_REGEX.test(email.trim());
}

async function hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
}

async function comparePassword(
    password: string,
    hashedPassword: string
): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}

// Registration route
router.post('/register', async (req: Request, res: Response) => {
    try {
        const {
            full_name,
            email,
            password,
            confirm_password,
            phone_number
        } = req.body;

        if (!full_name || !email || !password || !confirm_password || !phone_number) {
            return res.status(400).json({
                error: 'Please fill in all fields!'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: 'Please enter a valid email address!'
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                error: 'Passwords do not match!'
            });
        }

        const hashedPassword = await hashPassword(password);

        const { rows } = await pool.query(
            `INSERT INTO users
            (full_name, phone_number, email, password)
            VALUES ($1, $2, $3, $4)
            RETURNING user_id, full_name, email`,
            [
                full_name.trim(),
                phone_number.trim(),
                email.trim().toLowerCase(),
                hashedPassword
            ]
        );

        return res.status(201).json(rows[0]);

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            error: 'Registration failed. Please try again.'
        });
    }
});


// Login route
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Please enter your email and password.'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: 'Please enter a valid email address.'
            });
        }

        // Find the user by email
        const { rows } = await pool.query(
            `SELECT user_id, full_name, email, password
             FROM users
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                error: 'Invalid email or password.'
            });
        }

        const user = rows[0];

        // Compare entered password with the stored hashed password
        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid email or password.'
            });
        }

        // Successful login
        return res.status(200).json({
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            error: 'Login failed. Please try again.'
        });
    }
});

export default router;
