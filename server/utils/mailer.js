
const { Resend } = require("resend");

const resend = new Resend(process.env.MEDISHARE_RESEND);

const sendOtpEmail = async (email, otp, purpose = "verification") => {
    const subject =
        purpose === "reset"
            ? "MediShare Password Reset OTP"
            : "MediShare Email Verification OTP";

    const { data, error } = await resend.emails.send({
        from: "MediShare <onboarding@resend.dev>",
        to: email,
        subject: subject,

        text: `Your MediShare OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,

        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #073F3D;">MediShare</h2>
                <h3>${subject}</h3>
                <p>Your One-Time Password (OTP) is:</p>
                <h1 style="color: #073F3D; letter-spacing: 5px;">
                    ${otp}
                </h1>
                <p>This OTP is valid for <b>5 minutes</b>.</p>
                <p>Do not share this OTP with anyone.</p>
                <p>Thank you for using MediShare!</p>
            </div>
        `
    });

    if (error) {
        console.error("Resend email error:", error);
        throw new Error(error.message);
    }

    return data;
};

module.exports = sendOtpEmail;