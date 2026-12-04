
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOtpEmail = async (email, otp, purpose = "verification") => {
    const subject = purpose === "reset"
        ? "MediShare Password Reset OTP"
        : "MediShare Email Verification OTP";

    await transporter.sendMail({
        from: `"MediShare" <${process.env.EMAIL_USER}>`,
        to: email,
        subject,
        text: `Your MediShare OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
        html: `
            <div style="font-family: Arial; padding: 20px;">
                <h2>MediShare</h2>
                <p>Your verification code is:</p>
                <h1 style="letter-spacing: 6px;">${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
                <p>Do not share this code with anyone.</p>
            </div>
        `
    });
};
module.exports = sendOtpEmail;



module.exports = sendOtpEmail;
