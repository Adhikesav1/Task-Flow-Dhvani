const {z} = require('zod');


const passwordSchema = 
z.string()
.min(8,'Password must be at least 8 characters')
.regex(/[A-Z]/,'Passwords Must contain at least one uppercase letter')
.regex(/[a-z]/,'Passwords Must contain at least one lowercase letter')
.regex(/[0-9]/,'Passwords Must contain at least one Number')
.regex(/[^A-Za-z0-9]/,'Passwords Must contain at least one special characters')

const registerSchema =
z.object({
    name: z.string().trim().min(2, 'name must be atleast 2 characters'),
    email: z.email('Invalid email address').toLowerCase().trim(),
    password: passwordSchema,
    confirmPassword: z.string(),
    captchaId: z.string().min(1, 'captchaID is required'),
    captchaAnswer: z.string().trim().min(1,'Captcha answer is required'),
})
// after equality check, comma , {} happens if is false case alone
.refine((data) => data.password === data.confirmPassword,{
    message: 'Passwords do not match',
    path:['confirmPassword'],
});

const verifyEmailSchema = z.object({
    email: z.email('Invalid email address').toLowerCase().trim(),
    otp:z.string().trim().regex(/^\d{6}$/, 'Otp must be 6 - digit number '),
});

const loginSchema = z.object({
    email: z.email('Invalid email address').toLowerCase().trim(),
    password: z.string().min(1, 'password is required'),
    captchaId: z.string().min(1, 'captcha is required'),
    captchaAnswer: z.string().min(1, 'captcha answer is required'),
});

module.exports={
    registerSchema,
    verifyEmailSchema,
    loginSchema,
}